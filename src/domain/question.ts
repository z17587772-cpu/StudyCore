export type Subject = "数学" | "物理" | "化学" | "英语";
export type QuestionType = "single_choice" | "multiple_choice" | "true_false" | "fill_blank" | "question_group";

export interface QuestionOption {
  id: string;
  label: string;
  content: string;
}

export interface Question {
  id: string;
  subject: Subject;
  chapter: string;
  title: string;
  stem: string;
  type: QuestionType;
  options?: QuestionOption[];
  answer: string[];
  explanation: string;
  difficulty: "基础" | "中档" | "拔高";
  source: { kind: "demo" | "user" | "exam" | "school"; label: string };
  /** Optional during migration; existing questions remain valid without a knowledge-tree link. */
  knowledgePointIds?: string[];
}

/** The current practice UI only has a single-select interaction. */
export function isPracticeQuestionSupported(question: Pick<Question, "type">): boolean {
  return question.type === "single_choice" || question.type === "multiple_choice" || question.type === "true_false";
}

export function gradeQuestion(question: Question, selected: string[]): boolean {
  if (question.type !== "single_choice" && question.type !== "multiple_choice" && question.type !== "true_false") {
    throw new Error(`Scoring is not implemented for question type: ${question.type}`);
  }
  const expected = [...question.answer].sort();
  if (selected.length !== new Set(selected).size) return false;
  const actual = [...selected].sort();
  return expected.length === actual.length && expected.every((value, index) => value === actual[index]);
}

export function validateQuestion(question: Question): string[] {
  const errors: string[] = [];
  if (!question.id.trim()) errors.push("题目必须有唯一 ID");
  if (!question.stem.trim()) errors.push("题干不能为空");
  if (!question.answer.length) errors.push("答案不能为空");
  if ((question.type === "single_choice" || question.type === "multiple_choice") && (question.options?.length ?? 0) < 2) {
    errors.push("选择题至少需要两个选项");
  }
  if (question.type === "single_choice" && question.answer.length !== 1) errors.push("单选题只能有一个正确答案");
  return errors;
}