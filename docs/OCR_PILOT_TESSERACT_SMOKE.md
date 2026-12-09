# OCR Pilot Tesseract Smoke Baseline

> Draft 0.1 · 2026-12-09  
> Purpose: produce a reproducible, exploratory CPU OCR output for the eight original synthetic fixtures.  
> Status: harness added to GitHub Actions; results are not accepted until the run completes and artifacts are inspected.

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

## 3. Reproduction

The documentation workflow installs:
- `tesseract-ocr`
- `tesseract-ocr-chi-sim`
- `tesseract-ocr-eng`

Then runs `scripts/run_tesseract_pilot_smoke.py` after the canonical PNG rendering step. The generated artifact contains:
- One UTF-8 raw text file per sample.
- `smoke-report.json` with exact input hashes, OCR output hashes, engine/package versions and traineddata hashes.

## 4. Interpretation limits

This is only a smoke run. The eight pages are synthetic and the annotations remain pending/example-only. Therefore:
- No CER, WER, character accuracy, formula accuracy or ranking may be reported.
- Raw text may be inspected for obvious failures, but it is not a validated quality score.
- Tesseract Linux CPU output cannot establish Android feasibility.
- PP-OCRv6 tiny/small remains a separate Android candidate and requires its own model-revision pinning, inference run and real-device test.
- A genuine benchmark remains blocked on independent review, double annotation, adjudication and a legally cleared Gold Set.
