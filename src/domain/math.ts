export type MathSegment =
  | { kind: "text"; content: string }
  | { kind: "math"; expression: string; displayMode: boolean };

const mathToken = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+\$)/g;

/** Split plain question text into safe text and explicitly delimited TeX segments. */
export function parseMathSegments(source: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let cursor = 0;

  for (const match of source.matchAll(mathToken)) {
    const raw = match[0];
    const start = match.index ?? cursor;
    if (start > cursor) segments.push({ kind: "text", content: source.slice(cursor, start) });

    const displayMode = raw.startsWith("$$") || raw.startsWith("\\[");
    const delimiterLength = raw.startsWith("$$") || raw.startsWith("\\[") || raw.startsWith("\\(") ? 2 : 1;
    segments.push({
      kind: "math",
      expression: raw.slice(delimiterLength, -delimiterLength),
      displayMode,
    });
    cursor = start + raw.length;
  }

  if (cursor < source.length) segments.push({ kind: "text", content: source.slice(cursor) });
  return segments.length ? segments : [{ kind: "text", content: source }];
}
