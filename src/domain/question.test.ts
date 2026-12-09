import { describe, expect, it } from "vitest";
import { gradeQuestion, isPracticeQuestionSupported, validateQuestion, type Question } from "./question";

const single: Question = {
  id: "demo-1", subject: "物理", chapter: "力学", title: "平衡判断",
  stem: "合力为零时物体处于什么状态？", type: "single_choice",
  options: [{ id: "A", label: "A", content: "平衡状态" }, { id: "B", label: "B", content: "一定静止" }],
  answer: ["A"], explanation: "合力为零意味着加速度为零。", difficulty: "基础",
  source: { kind: "demo", label: "原型示例" },
};

describe("practice question support", () => {
  it("supports single-choice, multiple-choice and true-false interactions", () => {
    expect(isPracticeQuestionSupported(single)).toBe(true);
    expect(isPracticeQuestionSupported({ type: "multiple_choice" })).toBe(true);
    expect(isPracticeQuestionSupported({ type: "true_false" })).toBe(true);
  });

  it("keeps question types without a matching UI out of the practice flow", () => {
    for (const type of ["fill_blank", "question_group"] as const) {
      expect(isPracticeQuestionSupported({ type })).toBe(false);
    }
  });
});

describe("gradeQuestion", () => {
  it("grades a correct single choice", () => expect(gradeQuestion(single, ["A"])).toBe(true));
  it("rejects a wrong answer", () => expect(gradeQuestion(single, ["B"])).toBe(false));
  it("does not accept duplicated answers", () => expect(gradeQuestion(single, ["A", "A"])).toBe(false));
  it("compares multi-choice answers independent of order", () => {
    const multi = { ...single, type: "multiple_choice" as const, answer: ["A", "B"] };
    expect(gradeQuestion(multi, ["B", "A"])).toBe(true);
  });
  it("refuses to silently score fill-in questions", () => {
    const fill = { ...single, type: "fill_blank" as const };
    expect(() => gradeQuestion(fill, ["A"])).toThrow();
  });
});

describe("validateQuestion", () => {
  it("accepts a valid question", () => expect(validateQuestion(single)).toEqual([]));
  it("reports missing stem and malformed single-choice answers", () => {
    const invalid = { ...single, stem: " ", answer: ["A", "B"] };
    expect(validateQuestion(invalid)).toContain("题干不能为空");
    expect(validateQuestion(invalid)).toContain("单选题只能有一个正确答案");
  });
});