from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPECTATIONS = ROOT / "docs" / "ocr-pilot-fixtures" / "critical-token-expectations.json"
SMOKE_REPORT = ROOT / "artifacts" / "ocr-pilot-tesseract" / "smoke-report.json"
FIXTURE_MANIFEST = ROOT / "docs" / "ocr-pilot-fixtures" / "manifest.json"
OUTPUT = ROOT / "artifacts" / "ocr-pilot-tesseract" / "critical-token-diagnostics.json"


def main() -> None:
    expectations = json.loads(EXPECTATIONS.read_text(encoding="utf-8"))
    smoke = json.loads(SMOKE_REPORT.read_text(encoding="utf-8"))
    fixture_manifest = json.loads(FIXTURE_MANIFEST.read_text(encoding="utf-8"))
    if expectations.get("status") != "synthetic_fixture_diagnostic_only":
        raise SystemExit("Critical-token expectations must remain diagnostic-only")
    if smoke.get("eligibility") != "NOT_GOLD_NOT_FOR_METRICS":
        raise SystemExit("Refusing diagnostics on a dataset not explicitly marked non-Gold")

    source_by_id = {sample["sampleId"]: (ROOT / sample["pagePath"]).read_text(encoding="utf-8") for sample in fixture_manifest["samples"]}
    expected_by_id = {sample["sampleId"]: sample["expectedTokens"] for sample in expectations["samples"]}
    smoke_by_id = {sample["sampleId"]: sample for sample in smoke["samples"]}
    if set(expected_by_id) != set(smoke_by_id):
        raise SystemExit("Expected-token and OCR output sample IDs do not match")

    results = []
    missing_total = 0
    for sample_id, expected_tokens in expected_by_id.items():
        raw_text = smoke_by_id[sample_id]["rawText"]
        source_svg = source_by_id[sample_id]
        checks = []
        for token in expected_tokens:
            if not token:
                raise SystemExit(f"Empty expected token for {sample_id}")
            if token not in source_svg:
                raise SystemExit(f"Expected token is not present in original SVG: {sample_id} / {token}")
            preserved = token in raw_text
            if not preserved:
                missing_total += 1
            checks.append({
                "token": token,
                "preservedVerbatim": preserved,
                "status": "present" if preserved else "not_preserved",
            })
        results.append({
            "sampleId": sample_id,
            "checks": checks,
            "notPreservedTokens": [item["token"] for item in checks if not item["preservedVerbatim"]],
        })

    report = {
        "schemaVersion": "1.0",
        "status": "synthetic_fixture_diagnostic_only",
        "eligibility": "NOT_GOLD_NOT_FOR_METRICS",
        "engine": smoke["engine"],
        "engineVersion": smoke["engineVersion"],
        "inputRunConfig": {
            "languageConfig": smoke["languageConfig"],
            "pageSegmentationMode": smoke["pageSegmentationMode"],
            "ocrEngineMode": smoke["ocrEngineMode"],
        },
        "interpretation": "Verbatim token-presence diagnostics only. Not CER/WER, not accuracy, not a model ranking, and not Gold evaluation.",
        "samples": results,
        "missingTokenCountForDebuggingOnly": missing_total,
    }
    OUTPUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"PASS critical-token diagnostics completed for {len(results)} synthetic pages")
    print(f"PASS verbatim token preservation gaps recorded for debugging only ({missing_total} missing tokens)")
    print("PASS no CER/WER/accuracy score or model ranking generated")
    print(f"PASS diagnostic report: {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
