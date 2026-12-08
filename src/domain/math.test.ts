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

  it("does not parse currency amounts or escaped dollar signs as TeX", () => {
    const currency = "It costs $5 and $10 in total.";
    expect(parseMathSegments(currency)).toEqual([{ kind: "text", content: currency }]);

    const escapedCurrency = "价格 " + String.fromCharCode(92) + "$5，另一项 " + String.fromCharCode(92) + "$10";
    expect(parseMathSegments(escapedCurrency)).toEqual([{ kind: "text", content: escapedCurrency }]);
  });

  it("continues parsing a real formula after currency text", () => {
    expect(parseMathSegments("It costs $5 and $10; solve $x^2$.")).toEqual([
      { kind: "text", content: "It costs $5 and $10; solve " },
      { kind: "math", expression: "x^2", displayMode: false },
      { kind: "text", content: "." },
    ]);
  });

  it("keeps empty and escaped delimiters as literal text", () => {
    const escaped = "escaped " + String.fromCharCode(92) + "$x" + String.fromCharCode(92) + "$";
    expect(parseMathSegments(escaped)).toEqual([{ kind: "text", content: escaped }]);
    expect(parseMathSegments("empty $$ $$")).toEqual([{ kind: "text", content: "empty $$ $$" }]);
    expect(parseMathSegments("$$$$")).toEqual([{ kind: "text", content: "$$$$" }]);
  });

  it("uses backslash parity when deciding whether a dollar delimiter is escaped", () => {
    const source = String.raw`\\$x$`;
    expect(parseMathSegments(source)).toEqual([
      { kind: "text", content: "\\\\" },
      { kind: "math", expression: "x", displayMode: false },
    ]);
  });
});
