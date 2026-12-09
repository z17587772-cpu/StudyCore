import type { Question } from "./question";

export const OBJECTIVE_GRADING_RULE_VERSION = "objective-v1" as const;

type GradedResult = {
  status: "graded";
  isCorrect: boolean;
  feedbackCode: "answer_correct" | "answer_incorrect";
  gradingRuleVersion: typeof OBJECTIVE_GRADING_RULE_VERSION;
};

type InvalidQuestionResult = {
  status: "invalid_question";
  feedbackCode:
    | "missing_answer"
    | "duplicate_answer_id"
    | "invalid_true_false_answer"
    | "missing_options"
    | "duplicate_option_id"
    | "invalid_option_id"
    | "invalid_answer_id"
    | "answer_option_not_found"
    | "single_choice_answer_count";
};

type InvalidResponseResult = {
  status: "invalid_response";
  feedbackCode:
    | "empty_response"
    | "duplicate_response_id"
    | "unknown_response_id"
    | "single_choice_response_count"
    | "invalid_true_false_response";
};

type UnsupportedResult = {
  status: "unsupported";
  feedbackCode: "unsupported_question_type";
};

export type ObjectiveGradeResult =
  | GradedResult
  | InvalidQuestionResult
  | InvalidResponseResult
  | UnsupportedResult;

type ObjectiveQuestion = Pick<Question, "type" | "answer" | "options">;

function hasDuplicates(values: readonly string[]): boolean {
  return new Set(values).size !== values.length;
}

/**
 * Deterministic, side-effect-free grading for objective questions.
 *
 * This function is intentionally not wired into the practice UI yet. It
 * establishes a separately testable M6-A scoring boundary without changing
 * the current Attempt persistence flow or local database schema.
 *
 * For true/false questions the domain representation is the stable token
 * "true" or "false"; presentation labels must be mapped before calling.
 */
export function gradeObjectiveQuestion(
  question: ObjectiveQuestion,
  response: readonly string[],
): ObjectiveGradeResult {
  if (
    question.type !== "single_choice" &&
    question.type !== "multiple_choice" &&
    question.type !== "true_false"
  ) {
    return { status: "unsupported", feedbackCode: "unsupported_question_type" };
  }

  if (!Array.isArray(question.answer) || question.answer.length === 0) {
    return { status: "invalid_question", feedbackCode: "missing_answer" };
  }
  if (question.answer.some((value) => typeof value !== "string" || value.trim().length === 0)) {
    return { status: "invalid_question", feedbackCode: "invalid_answer_id" };
  }
  if (hasDuplicates(question.answer)) {
    return { status: "invalid_question", feedbackCode: "duplicate_answer_id" };
  }

  if (question.type === "true_false") {
    if (question.answer.length !== 1 || !["true", "false"].includes(question.answer[0])) {
      return { status: "invalid_question", feedbackCode: "invalid_true_false_answer" };
    }
    if (!Array.isArray(response) || response.length === 0) {
      return { status: "invalid_response", feedbackCode: "empty_response" };
    }
    if (response.length !== 1 || !["true", "false"].includes(response[0])) {
      return { status: "invalid_response", feedbackCode: "invalid_true_false_response" };
    }
    return response[0] === question.answer[0]
      ? { status: "graded", isCorrect: true, feedbackCode: "answer_correct", gradingRuleVersion: OBJECTIVE_GRADING_RULE_VERSION }
      : { status: "graded", isCorrect: false, feedbackCode: "answer_incorrect", gradingRuleVersion: OBJECTIVE_GRADING_RULE_VERSION };
  }

  const options = question.options;
  if (!Array.isArray(options) || options.length < 2) {
    return { status: "invalid_question", feedbackCode: "missing_options" };
  }

  if (options.some((option) => !option || typeof option.id !== "string" || option.id.trim().length === 0)) {
    return { status: "invalid_question", feedbackCode: "invalid_option_id" };
  }
  const optionIds = options.map((option) => option.id);
  if (hasDuplicates(optionIds)) {
    return { status: "invalid_question", feedbackCode: "duplicate_option_id" };
  }

  const allowed = new Set(optionIds);
  if (question.answer.some((id) => !allowed.has(id))) {
    return { status: "invalid_question", feedbackCode: "answer_option_not_found" };
  }
  if (question.type === "single_choice" && question.answer.length !== 1) {
    return { status: "invalid_question", feedbackCode: "single_choice_answer_count" };
  }

  if (!Array.isArray(response) || response.length === 0) {
    return { status: "invalid_response", feedbackCode: "empty_response" };
  }
  if (response.some((id) => typeof id !== "string" || id.trim().length === 0)) {
    return { status: "invalid_response", feedbackCode: "unknown_response_id" };
  }
  if (hasDuplicates(response)) {
    return { status: "invalid_response", feedbackCode: "duplicate_response_id" };
  }
  if (response.some((id) => !allowed.has(id))) {
    return { status: "invalid_response", feedbackCode: "unknown_response_id" };
  }
  if (question.type === "single_choice" && response.length !== 1) {
    return { status: "invalid_response", feedbackCode: "single_choice_response_count" };
  }

  const expected = [...question.answer].sort();
  const actual = [...response].sort();
  const isCorrect = expected.length === actual.length &&
    expected.every((value, index) => value === actual[index]);

  return {
    status: "graded",
    isCorrect,
    feedbackCode: isCorrect ? "answer_correct" : "answer_incorrect",
    gradingRuleVersion: OBJECTIVE_GRADING_RULE_VERSION,
  };
}


type TrueFalseOptionQuestion = Pick<Question, "type" | "answer" | "options">;

function normalizeTrueFalseToken(value: string): "true" | "false" | null {
  const normalized = value.trim().toLocaleLowerCase();
  if (["true", "正确", "对", "是"].includes(normalized)) return "true";
  if (["false", "错误", "错", "否"].includes(normalized)) return "false";
  return null;
}

/**
 * Adapts the existing option-ID question format to the stable true/false
 * tokens used by the objective grading core. Ambiguous labels/content fail
 * closed rather than guessing from option order or A/B labels.
 */
export function gradeTrueFalseOptionQuestion(
  question: TrueFalseOptionQuestion,
  response: readonly string[],
): ObjectiveGradeResult {
  if (question.type !== "true_false") {
    return { status: "unsupported", feedbackCode: "unsupported_question_type" };
  }
  if (!Array.isArray(question.options) || question.options.length !== 2) {
    return { status: "invalid_question", feedbackCode: "missing_options" };
  }
  if (question.options.some(option => !option || typeof option.id !== "string" || option.id.trim().length === 0)) {
    return { status: "invalid_question", feedbackCode: "invalid_option_id" };
  }
  const ids = question.options.map(option => option.id);
  if (hasDuplicates(ids)) {
    return { status: "invalid_question", feedbackCode: "duplicate_option_id" };
  }
  if (question.options.some(option => typeof option.content !== "string")) {
    return { status: "invalid_question", feedbackCode: "invalid_true_false_answer" };
  }
  const mapped = question.options.map(option => normalizeTrueFalseToken(option.content));
  if (mapped.some(token => token === null) || new Set(mapped).size !== 2) {
    return { status: "invalid_question", feedbackCode: "invalid_true_false_answer" };
  }
  if (!Array.isArray(question.answer) || question.answer.length !== 1 || !ids.includes(question.answer[0])) {
    return { status: "invalid_question", feedbackCode: "invalid_true_false_answer" };
  }
  if (!Array.isArray(response)) {
    return { status: "invalid_response", feedbackCode: "invalid_true_false_response" };
  }
  if (response.length === 0) {
    return { status: "invalid_response", feedbackCode: "empty_response" };
  }
  if (response.length !== 1 || !ids.includes(response[0])) {
    return { status: "invalid_response", feedbackCode: "invalid_true_false_response" };
  }

  const tokenById = new Map(ids.map((id, index) => [id, mapped[index] as "true" | "false"]));
  return gradeObjectiveQuestion(
    { type: "true_false", answer: [tokenById.get(question.answer[0])!] },
    [tokenById.get(response[0])!],
  );
}
