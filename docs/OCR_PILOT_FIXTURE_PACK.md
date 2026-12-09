# M5 OCR Pilot Fixture Pack

> Status: development fixtures only · created 2026-12-09 · not an approved Gold Set.

This pack contains eight newly authored, synthetic SVG pages for testing the StudyCore OCR ingestion/annotation pipeline. It is intentionally separate from public exam papers, textbooks, commercial question banks and third-party OCR datasets.

## Inventory

| Sample | Subject | Primary coverage |
|---|---|---|
| MATH-01 | Mathematics | Negative coefficient, inequality direction, comparison sign |
| MATH-02 | Mathematics | Sequence notation, subscripts, table row association |
| PHY-01 | Physics | Vector quantities, superscripts, units, resultant-force wording |
| PHY-02 | Physics | Acceleration units, table structure, formula text |
| CHEM-01 | Chemistry | Ionic charges, subscripts, reaction arrow, redox notation |
| CHEM-02 | Chemistry | Chemical subscripts, state symbols, reaction conditions and heat marker |
| ENG-01 | English | Contraction, apostrophe, quotation marks, semicolon, numerals |
| ENG-02 | English | Multiple-choice boundaries, decimal points, table structure |

Each page has:
- An SVG source page under `pages/`.
- A schema-shaped annotation draft under `annotations/`.
- A SHA-256 source digest recorded in `manifest.json`.

## Strict status rules

All eight annotations have `exampleOnly=true` and `review.status=pending`. Their reviewer identity is explicitly unassigned. The segment boxes are draft approximations, and content/answer review is still required.

Therefore these fixtures:
- **Must not enter OCR accuracy metrics or be counted as Gold pages.**
- Must not be described as double-annotated or independently verified.
- Must not be redistributed or used commercially based solely on this repository.
- May be used to exercise schema validation, page hashing, SVG text/annotation alignment and local pipeline wiring.
- Require independent human annotation/review and a separate rights decision before any future Gold promotion.

The documentation validator checks all eight file hashes, subject balance, JSON Schema conformance, cross-field integrity, pending/example-only status and whether every annotated text segment exists in the source SVG.

## Known limitations

1. SVG is a vector source fixture, not a camera photograph or scanned-paper benchmark. OCR comparisons must record the SVG-to-raster renderer, version, DPI, color mode and output hash.
2. The current annotations cover text segments, not exhaustive character-level boxes or precise diagram geometry.
3. Synthetic content does not represent the full distribution of real high-school examination pages.
4. No OCR model has been run on this pack. No accuracy, speed, memory or device result is claimed.

## Next gates

1. Independently review the content, mathematical/physical/chemical correctness and page rendering.
2. Produce a second blind annotation per page and adjudicate all differences.
3. Decide whether the pack may be retained as a project-internal test fixture; record contributor and repository policy approval.
4. Add camera/scanner-derived samples only after source rights and privacy review.
5. Keep benchmark metrics disabled until a separately versioned Gold Set is frozen.
