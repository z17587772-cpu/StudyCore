import { describe, expect, it } from "vitest";
import { parseMathSegments } from "./math";

describe("parseMathSegments", () => {
  it("recognizes inline and display TeX without losing surrounding text", () => {
    expect(parseMathSegments("平衡条件 \\(F=ma\\)，然后：\\[F=0\\]")).toEqual([
      { kind: "text", content: "平衡条件 " },
      { kind: "math", expression: "F=ma", displayMode: false },
      { kind: "text", content: "，然后：" },
      { kind: "math", expression: "F=0", displayMode: true },
    ]);
  });

  it("supports dollar delimiters and leaves unmatched delimiters as text", () => {
    expect(parseMathSegments("$x^2$ 与 $$y=1$$")).toEqual([
      { kind: "math", expression: "x^2", displayMode: false },
      { kind: "text", content: " 与 " },
      { kind: "math", expression: "y=1", displayMode: true },
    ]);
    expect(parseMathSegments("未闭合公式 $x+1")).toEqual([
      { kind: "text", content: "未闭合公式 $x+1" },
    ]);
  });
});
