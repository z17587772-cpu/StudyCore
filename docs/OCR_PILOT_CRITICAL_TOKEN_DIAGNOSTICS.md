# OCR Pilot Critical-Token Diagnostics

> Draft 0.1 · 2026-12-09  
> Purpose: expose STEM-symbol failures in the exploratory Tesseract smoke output.  
> Status: diagnostic-only; not Gold evaluation and not an accuracy metric.

## 1. What it checks

The file `docs/ocr-pilot-fixtures/critical-token-expectations.json` lists selected exact strings authored in each synthetic SVG. After Tesseract runs, `scripts/analyze_tesseract_critical_tokens.py`:
1. Confirms every expected token actually exists in its original SVG source.
2. Confirms the matching OCR page output exists.
3. Checks whether each expected string is preserved verbatim in raw OCR text.
4. Records present/not-preserved status per token and page.

The diagnostic report is written to `artifacts/ocr-pilot-tesseract/critical-token-diagnostics.json` and uploaded with the smoke artifact.

## 2. Critical token groups

- Mathematics: inequality signs and sequence subscripts.
- Physics: vector subscripts, square root, superscripts, angle notation and units.
- Chemistry: ionic charges, chemical subscripts, reaction arrows and state/condition markers.
- English: contractions, quotation marks, semicolon, multiple-choice labels and decimal values.

## 3. Interpretation

A missing token means only that this exact Unicode string did not appear in the raw Tesseract output. OCR may normalize, split or represent a symbol differently; therefore this is a strict preservation diagnostic, not a complete semantic comparison.

The script intentionally does not calculate CER, WER, precision, recall, accuracy percentages or a model ranking. The expected strings are author-derived from synthetic SVGs, not independently reviewed ground truth. These diagnostics must never be reported as benchmark results or used to promote the fixtures to Gold status.
