# OCR Pilot Tesseract Smoke Findings

> Draft 0.1 · 2026-12-09  
> Evidence: GitHub Actions run #122, job `validate-source-manifest`.  
> Status: qualitative exploratory observations only; no accuracy score or model ranking.

## 1. Run identity

- Workflow run: `48324609723` (run #122), successful.
- Commit: `26e52a51e7997f43c0a7eaf8fea21e806ae64a7e`.
- Engine: Tesseract 5.3.4.
- Packages: `tesseract-ocr 5.3.4-1build5`, `tesseract-ocr-chi-sim 1:4.1.0-2`, `tesseract-ocr-eng 1:4.1.0-2`.
- Languages: `chi_sim+eng`; LSTM mode `--oem 1`; page segmentation `--psm 6`.
- `chi_sim.traineddata` SHA-256: `a5fcb6f0db1e1d6d8522f39db4e848f05984669172e584e8d76b6b3141e1f730`.
- `eng.traineddata` SHA-256: `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2`.
- All 8 pages produced non-empty raw text; the artifact includes the per-page outputs and provenance report.

## 2. Qualitative observations

| Page | Observed recognition behavior | Risk exposed |
|---|---|---|
| MATH-01 | `≥` and `≤` were misread or lost; `-2x + 5 ≥ 1` was not preserved as an equation | Inequality direction and mathematical operators cannot be trusted from this output |
| MATH-02 | Sequence subscripts and table row structure were flattened or confused | Subscript identity and row/column association need structured review |
| PHY-01 | `F₁/F₂`, square-root and superscript notation were confused | Vector labels and formula structure are not reliably preserved |
| PHY-02 | `m/s²`, `m·s⁻¹` and the displacement formula were misread | Units, exponents and formula symbols need specialist handling |
| CHEM-01 | Ionic charges, chemical subscripts and reaction arrow were misrecognized | Chemical formula identity and oxidation-state interpretation cannot be inferred safely |
| CHEM-02 | Subscripts, catalyst placement, heat symbol and reaction arrow were not faithfully preserved | Reaction conditions and state labels need layout-aware recognition |
| ENG-01 | Main English sentences and contractions were largely readable; some punctuation/layout noise remained | General prose is more tractable than STEM notation in this smoke run |
| ENG-02 | Sentence and choices were largely readable; table row spacing was flattened | Tables and option boundaries still require structural reconstruction |

These are observations from the raw text, not a quantified error analysis. They are based on eight synthetic pages and one desktop CPU engine configuration.

## 3. Engineering implications

1. General OCR output must remain a Draft and must never automatically create a formal question.
2. Preserve the original image and region coordinates alongside recognized text.
3. Add dedicated validation for mathematical operators, superscripts/subscripts, chemical charges, reaction arrows, units, tables and answer choices.
4. Require user confirmation for every STEM formula or equation before import.
5. Compare PP-OCRv6 tiny/small against the same exact PNG bytes after model revision/license pinning; do not assume it will perform better.
6. Formula-specialist recognition should be evaluated as a separate region-level stage, not silently substituted for full-page OCR.

## 4. Explicit non-claims

- No CER/WER, exact-match rate, accuracy percentage or ranking is reported.
- No Android runtime, APK, device performance, memory, thermal or battery result is implied.
- The synthetic annotations remain pending/example-only and cannot serve as Gold truth.
- The Tesseract result does not authorize external redistribution of model data or source documents.
