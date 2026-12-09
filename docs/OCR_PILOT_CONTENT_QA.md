# OCR Pilot Fixture Content QA Notes

> Draft 0.1 · 2026-12-09  
> Scope: author-side mathematical/content consistency check for the eight synthetic development fixtures.  
> Status: self-check recorded; independent human review pending. This is not Gold approval.

## MATH-01 — Linear inequality

Given `y = -2x + 5` and `y ≥ 1`:
- `-2x + 5 ≥ 1`
- `-2x ≥ -4`
- Divide by `-2` and reverse the inequality: `x ≤ 2`.

Critical OCR risks: minus sign, `≥`, negative divisor and direction reversal. Expected conclusion: `x ≤ 2`.

## MATH-02 — Arithmetic sequence

Given `a₁ = 1` and `aₙ₊₁ = aₙ + 2`, the sequence is `1, 3, 5, 7, 9, …`; therefore `aₙ = 2n - 1` and `a₅ = 9 > 8`.

Critical OCR risks: subscript n, subscript 1/5, plus/minus, table row alignment. The page is a notation/layout fixture, not a comprehensive sequence question.

## PHY-01 — Perpendicular resultant

For perpendicular forces `F₁ = 3 N` and `F₂ = 4 N`:
- `F = √(3² + 4²) = 5 N`.
- If θ is measured from the F₁ direction, `tan θ = F₂/F₁ = 4/3`.

Critical OCR risks: subscripts, superscript ², radical, unit N and vector direction. The diagram description is text-only in this first SVG fixture; it is not a drawn force diagram.

## PHY-02 — Uniform acceleration

For an object starting from rest with `a = 2 m/s²`:
- `v = at`; at `t = 3 s`, `v = 6 m/s`.
- `s = ½at²`; at `t = 3 s`, `s = 9 m`.
- The table values `0, 2, 4, 6 m/s` at `t = 0, 1, 2, 3 s` are consistent.

Critical OCR risks: superscript ², middle dot in `m·s⁻¹`, fraction symbol and row association.

## CHEM-01 — Acidic permanganate and iron(II)

Equation:
`MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O`

Balance check:
- Mn: 1 on each side.
- Fe: 5 on each side.
- O: 4 on each side.
- H: 8 on each side.
- Charge: left `-1 + 10 + 8 = +17`; right `+2 + 15 = +17`.

Critical OCR risks: ionic superscript charges, chemical subscripts, coefficient 5, reaction arrow and oxidation-state interpretation.

## CHEM-02 — Hydrogen peroxide decomposition

Equation:
`2H₂O₂(aq) ──MnO₂, Δ──→ 2H₂O(l) + O₂(g)`

Atom check:
- H: 4 on each side.
- O: 4 on each side.
- MnO₂ is shown above the arrow as a catalyst; Δ indicates heating.
- State labels: (aq), (l), (g).

Critical OCR risks: subscripts, catalyst/condition placement, arrow direction and state labels. The SVG uses text to represent the reaction-condition line; it is not a typeset chemical equation engine output.

## ENG-01 — English punctuation and negation

The original sentences are grammatical. The fixture deliberately includes:
- `doesn't`: contraction and apostrophe;
- curly quotation marks around a question;
- a semicolon between two independent clauses;
- numerals 12 and 3;
- a second contraction in quoted text.

Critical OCR risks: apostrophe omission, curly/straight quote normalization, punctuation loss and negation token preservation.

## ENG-02 — Choice and table structure

The sentence `The results were clear, but the team repeated the test.` uses a contrast conjunction; B is the intended answer. The temperature sequence 18.5, 19.0, 19.5 is increasing by 0.5 °C.

Critical OCR risks: A–D option boundaries, comma, decimal points, degree symbol and table column association.

## Review decision

- [x] Author-side arithmetic and equation balance checked.
- [x] Intended answers and key OCR risk tokens documented.
- [ ] Independent subject-matter review.
- [ ] Second blind annotation and adjudication.
- [ ] Precise layout/bounding-box review after rendering.
- [ ] Rights/retention policy approval for any use beyond repository-local development fixtures.

No OCR model has been run; this document does not report OCR accuracy or benchmark results.
