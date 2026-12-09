import Dexie, { type Table } from "dexie";
import type { Question } from "../domain/question";
import type { KnowledgeNodeRecord } from "../domain/knowledgeTree";

export interface AttemptRecord {
  id?: number;
  questionId: string;
  selectedAnswer: string[];
  isCorrect: 0 | 1;
  answeredAt: number;
}

export interface MistakeRecord {
  questionId: string;
  wrongCount: number;
  lastWrongAt: number;
  lastCorrectAt?: number;
  resolved: 0 | 1;
  resolvedAt?: number;
  reflection?: string;
}

export interface StudyTaskRecord {
  id: string;
  title: string;
  subject: string;
  completed: boolean;
  updatedAt: number;
}

export interface SyncQueueRecord {
  id?: number;
  entityType: "question" | "attempt" | "mistake" | "studyTask";
  entityId: string;
  operation: "upsert" | "delete";
  createdAt: number;
  idempotencyKey: string;
}

export interface LearningSummary {
  attempts: number;
  mistakes: number;
  correct: number;
}

export class StudyCoreDatabase extends Dexie {
  questions!: Table<Question, string>;
  attempts!: Table<AttemptRecord, number>;
  mistakes!: Table<MistakeRecord, string>;
  studyTasks!: Table<StudyTaskRecord, string>;
  syncQueue!: Table<SyncQueueRecord, number>;
  knowledgeNodes!: Table<KnowledgeNodeRecord, string>;

  constructor(name = "StudyCore") {
    super(name);
    // Keep v1 declared so existing installs can upgrade safely to v2.
    this.version(1).stores({
      questions: "id, subject, chapter, type, difficulty",
      attempts: "++id, questionId, answeredAt, isCorrect",
      mistakes: "questionId, resolved, lastWrongAt",
      studyTasks: "id, subject, updatedAt",
      syncQueue: "++id, entityType, entityId, createdAt, &idempotencyKey",
    });
    // v2 adds an optional multi-entry relation index and the local knowledge tree.
    // Existing questions are intentionally not rewritten: missing knowledgePointIds means unclassified.
    this.version(2).stores({
      questions: "id, subject, chapter, type, difficulty, *knowledgePointIds",
      knowledgeNodes: "id, subject, kind, parentId, sortOrder, [subject+parentId], [subject+sortOrder]",
    });
  }
}

export const database = new StudyCoreDatabase();

export interface LocalBackupSnapshot {
  questions: Question[];
  attempts: AttemptRecord[];
  mistakes: MistakeRecord[];
  studyTasks: StudyTaskRecord[];
  syncQueue: SyncQueueRecord[];
  knowledgeNodes: KnowledgeNodeRecord[];
}

/**
 * Read every local store inside one readonly IndexedDB transaction so an export
 * cannot combine rows from different committed database states.
 */
export async function readLocalBackupSnapshot(
  target: StudyCoreDatabase,
): Promise<LocalBackupSnapshot> {
  return target.transaction(
    "r",
    [
      target.questions,
      target.attempts,
      target.mistakes,
      target.studyTasks,
      target.syncQueue,
      target.knowledgeNodes,
    ],
    async () => {
      const [questions, attempts, mistakes, studyTasks, syncQueue, knowledgeNodes] = await Promise.all([
        target.questions.toArray(),
        target.attempts.toArray(),
        target.mistakes.toArray(),
        target.studyTasks.toArray(),
        target.syncQueue.toArray(),
        target.knowledgeNodes.toArray(),
      ]);
      return { questions, attempts, mistakes, studyTasks, syncQueue, knowledgeNodes };
    },
  );
}

export async function seedQuestions(
  target: StudyCoreDatabase,
  questions: Question[],
): Promise<void> {
  await target.transaction("rw", target.questions, async () => {
    for (const question of questions) {
      const existing = await target.questions.get(question.id);
      if (!existing) await target.questions.add(question);
    }
  });
}

export async function recordAttempt(
  target: StudyCoreDatabase,
  questionId: string,
  selectedAnswer: string[],
  isCorrect: boolean,
  answeredAt = Date.now(),
): Promise<void> {
  await target.transaction("rw", target.attempts, target.mistakes, async () => {
    await target.attempts.add({
      questionId,
      selectedAnswer: [...selectedAnswer],
      isCorrect: isCorrect ? 1 : 0,
      answeredAt,
    });

    const previous = await target.mistakes.get(questionId);
    if (isCorrect) {
      if (previous) {
        await target.mistakes.put({
          ...previous,
          resolved: previous.resolved,
          lastCorrectAt: answeredAt,
        });
      }
      return;
    }

    await target.mistakes.put({
      ...previous,
      questionId,
      wrongCount: (previous?.wrongCount ?? 0) + 1,
      lastWrongAt: answeredAt,
      resolved: 0,
      resolvedAt: undefined,
    });
  });
}

export async function getLearningSummary(
  target: StudyCoreDatabase,
): Promise<LearningSummary> {
  const [attempts, mistakes, correct] = await Promise.all([
    target.attempts.count(),
    target.mistakes.where("resolved").equals(0).count(),
    target.attempts.where("isCorrect").equals(1).count(),
  ]);
  return { attempts, mistakes, correct };
}


/** Clear only learning-history records; keep the question bank and study setup intact. */
export async function clearLearningRecords(target: StudyCoreDatabase): Promise<void> {
  await target.transaction("rw", target.attempts, target.mistakes, async () => {
    await target.attempts.clear();
    await target.mistakes.clear();
  });
}

/**
 * Mark a mistake as mastered only after the learner explicitly confirms it.
 * A correct attempt alone never resolves a mistake automatically.
 */
export async function setMistakeResolved(
  target: StudyCoreDatabase,
  questionId: string,
  resolved: boolean,
  resolvedAt = Date.now(),
): Promise<boolean> {
  return target.transaction("rw", target.mistakes, async () => {
    const previous = await target.mistakes.get(questionId);
    if (!previous) return false;
    await target.mistakes.put({
      ...previous,
      resolved: resolved ? 1 : 0,
      resolvedAt: resolved ? resolvedAt : undefined,
    });
    return true;
  });
}

/** Save a learner-authored reflection without requiring a cloud connection. */
export async function setMistakeReflection(
  target: StudyCoreDatabase,
  questionId: string,
  reflection: string,
): Promise<boolean> {
  return target.transaction("rw", target.mistakes, async () => {
    const previous = await target.mistakes.get(questionId);
    if (!previous) return false;
    await target.mistakes.put({ ...previous, reflection: reflection.trim() });
    return true;
  });
}

/** Returns unresolved mistakes, newest first, with their question when available. */
export async function getUnresolvedMistakes(
  target: StudyCoreDatabase,
): Promise<Array<{ mistake: MistakeRecord; question: Question | undefined }>> {
  const mistakes = await target.mistakes.where("resolved").equals(0).toArray();
  mistakes.sort((a, b) => b.lastWrongAt - a.lastWrongAt);
  return Promise.all(mistakes.map(async mistake => ({
    mistake,
    question: await target.questions.get(mistake.questionId),
  })));
}
