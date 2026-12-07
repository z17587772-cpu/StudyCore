import { useEffect, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { parseMathSegments } from "../domain/math";

type MathExpressionProps = { expression: string; displayMode: boolean };

function MathExpression({ expression, displayMode }: MathExpressionProps) {
  const elementRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    try {
      katex.render(expression, element, {
        displayMode,
        output: "htmlAndMathml",
        throwOnError: false,
        trust: false,
        strict: "warn",
      });
    } catch {
      element.textContent = expression;
    }
    return () => element.replaceChildren();
  }, [expression, displayMode]);

  return <span
    ref={elementRef}
    className={displayMode ? "math-expression math-expression-display" : "math-expression math-expression-inline"}
    role="math"
    aria-label={expression}
  />;
}

export function MathText({ text }: { text: string }) {
  const segments = parseMathSegments(text);
  return <span className="rich-math-text">{segments.map((segment, index) =>
    segment.kind === "math"
      ? <MathExpression key={index} expression={segment.expression} displayMode={segment.displayMode} />
      : <span key={index}>{segment.content}</span>,
  )}</span>;
}
