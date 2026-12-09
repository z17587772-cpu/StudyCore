import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";
import { demoQuestions } from "./demoQuestions";
import {
  StudyCoreDatabase,
  getLearningSummary,
  recordAttempt,
  seedQuestions,
} from "./localDatabase";

const databases: StudyCoreDatabase[] = [];
function makeDatabase() {
  const target = new StudyCoreDatabase(`StudyCore-test-${crypto.randomUUID()}`);
  databases.push(target);
  return target;
}

afterEach(async () => {
  await Promise.all(databases.splice(0).map(async target => {
    target.close();
    await target.delete();
  }));
});

describe("StudyCore local database", () => {
  it("seeds demo questions idempotently without overwriting existing rows", async () => {
    const target = makeDatabase();
    await seedQuestions(target, demoQuestions);
    await target.questions.update("phy-001", { title: "用户修改后的标题" });
    await seedQuestions(target, demoQuestions);

    expect(await target.questions.count()).toBe(demoQuestions.length);
    expect((await target.questions.get("phy-001"))?.title).toBe("用户修改后的标题");
  });

  it("stores attempts and creates an unresolved mistake after a wrong answer", async () => {
    const target = makeDatabase();
    await recordAttempt(target, "phy-001", ["A"], false, 100);
    await recordAttempt(target, "phy-001", ["C"], false, 200);

    expect(await target.attempts.count()).toBe(2);
    expect(await target.mistakes.get("phy-001")).toMatchObject({
      wrongCount: 2,
      lastWrongAt: 200,
      resolved: 0,
    });
    expect(await getLearningSummary(target)).toEqual({
      attempts: 2,
      mistakes: 1,
      correct: 0,
    });
  });

  it("keeps a mistake in review after one later correct answer", async () => {
    const target = makeDatabase();
    await recordAttempt(target, "chem-001", ["A"], false, 100);
    await recordAttempt(target, "chem-001", ["B"], true, 300);

    expect(await target.mistakes.get("chem-001")).toMatchObject({
      wrongCount: 1,
      resolved: 0,
      lastCorrectAt: 300,
    });
    expect(await getLearningSummary(target)).toEqual({
      attempts: 2,
      mistakes: 1,
      correct: 1,
    });
  });

  it("preserves every populated v1 record and keeps generated keys and the new multi-entry index after v2 upgrade", async () => {
    const name = `StudyCore-v1-migration-${crypto.randomUUID()}`;
    const legacy = new Dexie(name);
    legacy.version(1).stores({
      questions: "id, subject, chapter, type, difficulty",
      attempts: "++id, questionId, answeredAt, isCorrect",
      mistakes: "questionId, resolved, lastWrongAt",
      studyTasks: "id, subject, updatedAt",
      syncQueue: "++id, entityType, entityId, createdAt, &idempotencyKey",
    });
    await legacy.open();

    const legacyQuestion = structuredClone(demoQuestions[0]);
    const legacyAttempt = {
      questionId: "phy-001",
      selectedAnswer: ["A"],
      isCorrect: 0,
      answeredAt: 123,
    };
    const legacyMistake = {
      questionId: "phy-001",
      wrongCount: 2,
      lastWrongAt: 123,
      lastCorrectAt: 100,
      resolved: 0,
      reflection: "保留原有复盘",
    };
    const legacyTask = {
      id: "task-1",
      title: "复习力学",
      subject: "物理",
      completed: false,
      updatedAt: 123,
    };
    const legacyQueueItem = {
      entityType: "attempt" as const,
      entityId: "phy-001",
      operation: "upsert" as const,
      createdAt: 123,
      idempotencyKey: "legacy-op-1",
    };

    await legacy.table("questions").add(legacyQuestion);
    const legacyAttemptKey = await legacy.table("attempts").add(legacyAttempt);
    expect(typeof legacyAttemptKey).toBe("number");
    const legacyAttemptId = legacyAttemptKey as number;
    await legacy.table("mistakes").add(legacyMistake);
    await legacy.table("studyTasks").add(legacyTask);
    const legacyQueueKey = await legacy.table("syncQueue").add(legacyQueueItem);
    expect(typeof legacyQueueKey).toBe("number");
    const legacyQueueId = legacyQueueKey as number;
    legacy.close();

    const upgraded = new StudyCoreDatabase(name);
    databases.push(upgraded);
    await upgraded.open();

    expect(upgraded.verno).toBe(2);
    expect(await upgraded.questions.get(legacyQuestion.id)).toEqual(legacyQuestion);
    expect((await upgraded.questions.get(legacyQuestion.id))?.knowledgePointIds).toBeUndefined();
    expect(await upgraded.attempts.get(legacyAttemptId)).toEqual({
      ...legacyAttempt,
      id: legacyAttemptId,
    });
    expect(await upgraded.mistakes.get("phy-001")).toEqual(legacyMistake);
    expect(await upgraded.studyTasks.get("task-1")).toEqual(legacyTask);
    expect(await upgraded.syncQueue.get(legacyQueueId)).toEqual({
      ...legacyQueueItem,
      id: legacyQueueId,
    });
    expect(await upgraded.knowledgeNodes.count()).toBe(0);

    const nextAttemptId = await upgraded.attempts.add({
      questionId: "phy-001",
      selectedAnswer: ["B"],
      isCorrect: 1,
      answeredAt: 456,
    });
    const nextQueueId = await upgraded.syncQueue.add({
      entityType: "attempt",
      entityId: "phy-001",
      operation: "upsert",
      createdAt: 456,
      idempotencyKey: "post-upgrade-op-2",
    });
    expect(nextAttemptId).toBe(legacyAttemptId + 1);
    expect(nextQueueId).toBe(legacyQueueId + 1);

    const indexedQuestion = {
      ...demoQuestions[0],
      id: "phy-post-migration-index",
      knowledgePointIds: ["kp-after-upgrade"],
    };
    await upgraded.questions.add(indexedQuestion);
    expect(await upgraded.questions.where("knowledgePointIds").equals("kp-after-upgrade").count()).toBe(1);
    expect(await upgraded.questions.where("knowledgePointIds").equals("kp-not-linked").count()).toBe(0);
  });
});
