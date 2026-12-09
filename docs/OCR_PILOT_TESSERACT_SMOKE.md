# OCR Pilot Tesseract Smoke Baseline

> Draft 0.2 · 2026-12-09  
> Purpose: reproducible exploratory CPU OCR output for the eight original synthetic fixtures.  
> Status: first GitHub Actions smoke run completed; no accuracy metric is claimed.

## 1. Scope and restrictions

Tesseract is a conventional OCR baseline, not the planned Android model. The run:
- Uses only the repository's eight original synthetic SVG-derived PNGs.
- Runs on GitHub Actions Ubuntu Linux CPU.
- Uses Tesseract LSTM mode (`--oem 1`), page segmentation mode 6, languages `chi_sim+eng`.
- Saves raw per-page text, input/output hashes, engine version, package versions, traineddata hashes and package copyright-file hashes.
- Does not compute CER/WER/accuracy or claim quality, speed, memory or Android results.
- Does not upload user documents or use external OCR services.

The script refuses to run unless the rendered manifest explicitly marks the dataset `NOT_GOLD_NOT_FOR_METRICS`.

## 2. License evidence

- Tesseract engine source declares Apache-2.0: https://github.com/tesseract-ocr/tesseract/blob/main/LICENSE
- Official Tesseract documentation describes the separate engine and traineddata components: https://tesseract-ocr.github.io/tessdoc/Installation
- The official `tessdata_fast` repository declares Apache-2.0 for its trained models: https://github.com/tesseract-ocr/tessdata_fast
- Official documentation says Linux distributions commonly ship the fast model set: https://tesseract-ocr.github.io/tessdoc/Data-Files.html

The CI run additionally records the installed Ubuntu package versions, exact traineddata SHA-256 values and local Debian copyright-file hashes. This is evidence for the exact smoke-test environment, not a blanket approval to redistribute those files. A future product SBOM must still include package notices and transitive dependencies.

## 3. First completed smoke run

GitHub Actions run #122 (`48324609723`) succeeded on commit `26e52a51e7997f43c0a7eaf8fea21e806ae64a7e`.

- Tesseract 5.3.4.
- Packages: engine `5.3.4-1build5`; Chinese/English traineddata `1:4.1.0-2`.
- `chi_sim.traineddata` SHA-256: `a5fcb6f0db1e1d6d8522f39db4e848f05984669172e584e8d76b6b3141e1f730`.
- `eng.traineddata` SHA-256: `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2`.
- All 8 pages produced non-empty text.
- The run recorded package copyright-file hashes and uploaded `studycore-ocr-pilot-tesseract-smoke` as a 14-day artifact.
- Qualitative failure analysis is in `OCR_PILOT_TESSERACT_FINDINGS.md`.

The output shows material errors in inequalities, subscripts/superscripts, vector labels, units, ionic charges, reaction arrows and table structure. English prose was more readable in this small smoke set. This is not a general quality conclusion or benchmark ranking.

## 4. Interpretation limits

This is only a smoke run. The eight pages are synthetic and the annotations remain pending/example-only. Therefore:
- No CER, WER, character accuracy, formula accuracy or ranking may be reported.
- Raw text may be inspected for obvious failures, but it is not a validated quality score.
- Tesseract Linux CPU output cannot establish Android feasibility.
- PP-OCRv6 tiny/small remains a separate Android candidate and requires its own model-revision pinning, inference run and real-device test.
- A genuine benchmark remains blocked on independent review, double annotation, adjudication and a legally cleared Gold Set.
