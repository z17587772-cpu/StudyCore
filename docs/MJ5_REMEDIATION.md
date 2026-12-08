# MJ-5 remediation — currency-safe math tokenization

Date: 2026-12-09

Base: PR #17 head `0337b0a264fb96bee21cc350278f80520c7ef5ba`

Branch: `feature/m2-fix-mj5-math-tokenizer`

## Finding addressed

The previous regular expression treated any text between two single dollar signs as inline TeX. For example, `It costs $5 and $10 in total.` was incorrectly split at the second currency marker, interpreting `$5 and $` as a formula.

The parser also did not distinguish escaped dollar signs from math delimiters, and required additional boundary coverage for empty and unmatched delimiters.

## Changes

- Replace the broad global regular expression with a delimiter scanner.
- Preserve support for inline `$...$` and `\\(...\\)`, plus display `$$...$$` and `\\[...\\]`.
- Ignore escaped delimiters by checking backslash parity.
- Treat a single-dollar candidate as a closing delimiter only when its surrounding boundary is plausible; a dollar followed by another digit is treated as a new currency amount, not a formula close.
- Preserve unmatched, empty, and escaped delimiters as literal text.
- Continue parsing a real formula after preceding currency text.

## Regression coverage

- Currency text `$5 and $10` remains plain text.
- Escaped currency markers remain plain text.
- A real `$x^2$` formula after currency text is still parsed.
- Empty and escaped delimiters remain literal.
- Existing inline/display delimiter and unmatched-delimiter tests remain in place.

## Follow-up hardening

A subsequent edge-case review found that an empty display delimiter sequence `$$` could be re-read with overlapping single-dollar delimiters. The scanner now consumes the empty display pair as literal text, and regression coverage also checks even backslash parity. The regular-expression boundary checks were verified in the committed source after the edit.

## Validation

Validated code head: `f7ef2724035f5df38985f6cd2186b6ea0ecf6f3f`.

- Vitest: passed.
- TypeScript / Vite production build: passed.
- Playwright E2E: passed (all workflow steps completed successfully).
- CodeQL: passed.
- CI run [48112763131](https://github.com/z17587772-cpu/StudyCore/actions/runs/48112763131): success.
- CodeQL run [48112763160](https://github.com/z17587772-cpu/StudyCore/actions/runs/48112763160): success.

An earlier CI attempt [48110430363](https://github.com/z17587772-cpu/StudyCore/actions/runs/48110430363) remained stuck at Playwright Chromium installation; the successful later run above validates the corrected code head and supersedes that incomplete attempt.

This parser change does not replace broader KaTeX rendering, accessibility, or Android real-device acceptance. The documentation-only commit that records this result will trigger its own CI/CodeQL checks.
