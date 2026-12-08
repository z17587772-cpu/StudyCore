export type MathSegment =
  | { kind: "text"; content: string }
  | { kind: "math"; expression: string; displayMode: boolean };

function isEscaped(source: string, index: number): boolean {
  let backslashes = 0;
  for (let cursor = index - 1; cursor >= 0 && source[cursor] === "\\"; cursor -= 1) {
    backslashes += 1;
  }
  return backslashes % 2 === 1;
}

function findUnescapedDelimiter(source: string, delimiter: string, from: number): number {
  let index = source.indexOf(delimiter, from);
  while (index !== -1) {
    if (!isEscaped(source, index)) return index;
    index = source.indexOf(delimiter, index + delimiter.length);
  }
  return -1;
}

/**
 * A single-dollar closing delimiter must look like a delimiter, not the
 * beginning of another currency amount (for example "$5 and $10").
 */
function findInlineDollarClose(source: string, from: number): number {
  for (let index = from; index < source.length; index += 1) {
    if (source[index] !== "$" || isEscaped(source, index)) continue;
    if (source[index - 1] === "$" || source[index + 1] === "$") return -1;
    if (index > from && /\\s/.test(source[index - 1])) return -1;
    if (source[index + 1] && /\\d/.test(source[index + 1])) return -1;
    return index;
  }
  return -1;
}

/** Split plain question text into text and explicitly delimited TeX segments. */
export function parseMathSegments(source: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let cursor = 0;
  let index = 0;

  while (index < source.length) {
    if (isEscaped(source, index)) {
      index += 1;
      continue;
    }

    let opening = "";
    let closing = "";
    let displayMode = false;
    let closingIndex = -1;

    if (source.startsWith("$$", index)) {
      opening = "$$";
      closing = "$$";
      displayMode = true;
      closingIndex = findUnescapedDelimiter(source, closing, index + opening.length);
    } else if (source.startsWith("\\[", index)) {
      opening = "\\[";
      closing = "\\]";
      displayMode = true;
      closingIndex = findUnescapedDelimiter(source, closing, index + opening.length);
    } else if (source.startsWith("\\(", index)) {
      opening = "\\(";
      closing = "\\)";
      closingIndex = findUnescapedDelimiter(source, closing, index + opening.length);
    } else if (source[index] === "$" && source[index + 1] && !/\\s/.test(source[index + 1])) {
      opening = "$";
      closing = "$";
      closingIndex = findInlineDollarClose(source, index + opening.length);
    }

    if (closingIndex !== -1) {
      const expression = source.slice(index + opening.length, closingIndex);
      if (expression.trim()) {
        if (index > cursor) segments.push({ kind: "text", content: source.slice(cursor, index) });
        segments.push({ kind: "math", expression, displayMode });
        index = closingIndex + closing.length;
        cursor = index;
        continue;
      }
      // Do not re-read the second '$' of an empty "$$$$" pair as a new
      // single-dollar opener. Keep the complete empty display token literal.
      if (opening === "$$" && closingIndex === index + opening.length) {
        index += opening.length + closing.length;
        continue;
      }
    }

    index += 1;
  }

  if (cursor < source.length) segments.push({ kind: "text", content: source.slice(cursor) });
  return segments.length ? segments : [{ kind: "text", content: source }];
}
