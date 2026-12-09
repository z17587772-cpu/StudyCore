import { describe, expect, it } from "vitest";
import { gradeObjectiveQuestion, gradeTrueFalseOptionQuestion, OBJECTIVE_GRADING_RULE_VERSION } from "./grading";
import type { Question } from "./question";

const choice: Pick<Question, "type" | "answer" | "options"> = {
  type: "single_choice",
  answer: ["A"],
  options: [
    { id: "A", label: "A", content: "甲" },
    { id: "B", label: "B", content: "乙" },
  ],
};

describe("gradeObjectiveQuestion", () => {
  it("grades a correct single choice and returns a versioned result", () => {
    expect(gradeObjectiveQuestion(choice, ["A"])).toEqual({
      status: "graded",
      isCorrect: true,
      feedbackCode: "answer_correct",
      gradingRuleVersion: OBJECTIVE_GRADING_RULE_VERSION,
    });
  });

  it("grades a wrong but well-formed response as incorrect", () => {
    expect(gradeObjectiveQuestion(choice, ["B"])).toMatchObject({
      status: "graded", isCorrect: false, feedbackCode: "answer_incorrect",
    });
  });

  it("rejects an empty response without calling it incorrect", () => {
    expect(gradeObjectiveQuestion(choice, [])).toEqual({
      status: "invalid_response", feedbackCode: "empty_response",
    });
  });

  it("rejects multiple selections for a single-choice question", () => {
    expect(gradeObjectiveQuestion(choice, ["A", "B"])).toEqual({
      status: "invalid_response", feedbackCode: "single_choice_response_count",
    });
  });

  it("rejects duplicate submitted option IDs", () => {
    expect(gradeObjectiveQuestion(choice, ["A", "A"])).toEqual({
      status: "invalid_response", feedbackCode: "duplicate_response_id",
    });
  });

  it("rejects unknown submitted option IDs", () => {
    expect(gradeObjectiveQuestion(choice, ["C"])).toEqual({
      status: "invalid_response", feedbackCode: "unknown_response_id",
    });
  });

  it("rejects a single-choice question with multiple correct answers", () => {
    expect(gradeObjectiveQuestion({ ...choice, answer: ["A", "B"] }, ["A"])).toEqual({
      status: "invalid_question", feedbackCode: "single_choice_answer_count",
    });
  });

  it("rejects answer IDs that are not present in the options", () => {
    expect(gradeObjectiveQuestion({ ...choice, answer: ["C"] }, ["C"])).toEqual({
      status: "invalid_question", feedbackCode: "answer_option_not_found",
    });
  });

  it("rejects duplicate option IDs in the question", () => {
    const invalid = { ...choice, options: [...choice.options!, choice.options![0]] };
    expect(gradeObjectiveQuestion(invalid, ["A"])).toEqual({
      status: "invalid_question", feedbackCode: "duplicate_option_id",
    });
  });

  it("rejects duplicate correct answer IDs in the question", () => {
    expect(gradeObjectiveQuestion({ ...choice, answer: ["A", "A"] }, ["A"])).toEqual({
      status: "invalid_question", feedbackCode: "duplicate_answer_id",
    });
  });

  it("rejects whitespace-only option and answer identifiers", () => {
    const invalidOption = { ...choice, options: [
      { id: " ", label: "A", content: "甲" },
      { id: "B", label: "B", content: "乙" },
    ] };
    expect(gradeObjectiveQuestion(invalidOption, ["B"])).toEqual({
      status: "invalid_question", feedbackCode: "invalid_option_id",
    });
    expect(gradeObjectiveQuestion({ ...choice, answer: [" "] }, ["A"])).toEqual({
      status: "invalid_question", feedbackCode: "invalid_answer_id",
    });
  });

  it("grades multi-select as an order-independent exact set", () => {
    const multi = { ...choice, type: "multiple_choice" as const, answer: ["A", "B"] };
    expect(gradeObjectiveQuestion(multi, ["B", "A"])).toMatchObject({
      status: "graded", isCorrect: true,
    });
  });

  it("does not award partial credit for a missing multi-select answer", () => {
    const multi = { ...choice, type: "multiple_choice" as const, answer: ["A", "B"] };
    expect(gradeObjectiveQuestion(multi, ["A"])).toMatchObject({
      status: "graded", isCorrect: false,
    });
  });

  it("grades true/false using stable boolean tokens", () => {
    const tf = { type: "true_false" as const, answer: ["true"] };
    expect(gradeObjectiveQuestion(tf, ["true"])).toMatchObject({
      status: "graded", isCorrect: true,
    });
    expect(gradeObjectiveQuestion(tf, ["false"])).toMatchObject({
      status: "graded", isCorrect: false,
    });
  });

  it("rejects malformed true/false values", () => {
    const tf = { type: "true_false" as const, answer: ["yes"] };
    expect(gradeObjectiveQuestion(tf, ["yes"])).toEqual({
      status: "invalid_question", feedbackCode: "invalid_true_false_answer",
    });
  });

  it("returns unsupported for fill-blank and question-group without throwing", () => {
    for (const type of ["fill_blank", "question_group"] as const) {
      expect(gradeObjectiveQuestion({ type, answer: [], options: undefined }, ["A"])).toEqual({
        status: "unsupported", feedbackCode: "unsupported_question_type",
      });
    }
  });

  it("does not mutate the question or response arrays", () => {
    const answer = ["B", "A"];
    const response = ["A", "B"];
    const multi = { ...choice, type: "multiple_choice" as const, answer };
    gradeObjectiveQuestion(multi, response);
    expect(answer).toEqual(["B", "A"]);
    expect(response).toEqual(["A", "B"]);
  });
});


describe("gradeTrueFalseOptionQuestion", () => {
  const trueFalse = {
    type: "true_false" as const,
    options: [
      { id: "T", label: "A", content: "正确" },
      { id: "F", label: "B", content: "错误" },
    ],
    answer: ["T"],
  };

  it("maps legacy option IDs to stable true/false tokens", () => {
    expect(gradeTrueFalseOptionQuestion(trueFalse, ["T"])).toMatchObject({
      status: "graded", isCorrect: true, feedbackCode: "answer_correct",
    });
    expect(gradeTrueFalseOptionQuestion(trueFalse, ["F"])).toMatchObject({
      status: "graded", isCorrect: false, feedbackCode: "answer_incorrect",
    });
  });

  it("does not infer meaning from A/B labels or option order", () => {
    const ambiguous = { ...trueFalse, options: [
      { id: "A", label: "A", content: "选项一" },
      { id: "B", label: "B", content: "选项二" },
    ] };
    expect(gradeTrueFalseOptionQuestion(ambiguous, ["A"])).toEqual({
      status: "invalid_question", feedbackCode: "invalid_true_false_answer",
    });
  });

  it("uses explicit meaning when the option order is reversed", () => {
    const reversed = {
      ...trueFalse,
      options: [
        { id: "F", label: "A", content: "错误" },
        { id: "T", label: "B", content: "正确" },
      ],
    };
    expect(gradeTrueFalseOptionQuestion(reversed, ["T"])).toMatchObject({
      status: "graded", isCorrect: true,
    });
    expect(gradeTrueFalseOptionQuestion(reversed, ["F"])).toMatchObject({
      status: "graded", isCorrect: false,
    });
  });

  it("accepts exact boolean synonyms without trimming punctuation or guessing", () => {
    const synonyms = {
      ...trueFalse,
      options: [
        { id: "Y", label: "A", content: "是" },
        { id: "N", label: "B", content: "否" },
      ],
      answer: ["Y"],
    };
    expect(gradeTrueFalseOptionQuestion(synonyms, ["Y"])).toMatchObject({
      status: "graded", isCorrect: true,
    });
    const ambiguousPunctuation = {
      ...trueFalse,
      options: [
        { id: "T", label: "A", content: "正确。" },
        { id: "F", label: "B", content: "错误。" },
      ],
    };
    expect(gradeTrueFalseOptionQuestion(ambiguousPunctuation, ["T"])).toMatchObject({
      status: "invalid_question", feedbackCode: "invalid_true_false_answer",
    });
  });

  it("rejects malformed option sets and answer references", () => {
    expect(gradeTrueFalseOptionQuestion({ ...trueFalse, options: [trueFalse.options[0]] }, ["T"])).toEqual({
      status: "invalid_question", feedbackCode: "missing_options",
    });
    expect(gradeTrueFalseOptionQuestion({ ...trueFalse, answer: ["missing"] }, ["T"])).toEqual({
      status: "invalid_question", feedbackCode: "invalid_true_false_answer",
    });
  });

  it("rejects empty and unknown responses without grading", () => {
    expect(gradeTrueFalseOptionQuestion(trueFalse, [])).toEqual({
      status: "invalid_response", feedbackCode: "empty_response",
    });
    expect(gradeTrueFalseOptionQuestion(trueFalse, ["unknown"])).toEqual({
      status: "invalid_response", feedbackCode: "invalid_true_false_response",
    });
  });
});
