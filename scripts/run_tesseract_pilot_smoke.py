from __future__ import annotations

import hashlib
import json
import platform
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RENDERED = ROOT / "artifacts" / "ocr-pilot-rendered"
OUTPUT = ROOT / "artifacts" / "ocr-pilot-tesseract"
LANGUAGES = "chi_sim+eng"


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def command(args: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(args, check=True, capture_output=True, text=True)


def package_version(package: str) -> str:
    result = subprocess.run(
        ["dpkg-query", "-W", "-f=${Version}", package],
        capture_output=True,
        text=True,
    )
    return result.stdout.strip() if result.returncode == 0 else "not-installed"


def main() -> None:
    rendered_manifest_path = RENDERED / "derived-manifest.json"
    if not rendered_manifest_path.is_file():
        raise SystemExit("Missing rendered fixture manifest; run the rasterizer first")
    rendered = json.loads(rendered_manifest_path.read_text(encoding="utf-8"))
    if rendered.get("eligibility") != "NOT_GOLD_NOT_FOR_METRICS":
        raise SystemExit("Refusing to OCR any input not explicitly marked ineligible for Gold/metrics")

    version = command(["tesseract", "--version"]).stdout.strip()
    language_listing = command(["tesseract", "--list-langs"]).stdout
    if "chi_sim" not in language_listing or "eng" not in language_listing:
        raise SystemExit(f"Required Tesseract languages missing: {language_listing}")

    tessdata_roots = [Path("/usr/share/tesseract-ocr"), Path("/usr/share/tessdata")]
    model_files: dict[str, Path] = {}
    for language in ("chi_sim", "eng"):
        candidates = [path for root in tessdata_roots if root.exists() for path in root.rglob(f"{language}.traineddata")]
        if not candidates:
            raise SystemExit(f"Cannot locate {language}.traineddata")
        model_files[language] = candidates[0]

    packages = {
        name: package_version(name)
        for name in ("tesseract-ocr", "tesseract-ocr-chi-sim", "tesseract-ocr-eng")
    }
    license_evidence = {}
    for package in packages:
        copyright_path = Path("/usr/share/doc") / package / "copyright"
        if copyright_path.is_file():
            license_evidence[package] = {
                "path": str(copyright_path),
                "sha256": sha256(copyright_path.read_bytes()),
            }
        else:
            license_evidence[package] = {"path": None, "sha256": None}

    OUTPUT.mkdir(parents=True, exist_ok=True)
    records = []
    for sample in rendered["samples"]:
        image_path = (ROOT / sample["outputPath"]).resolve()
        if not image_path.is_relative_to(ROOT.resolve()) or not image_path.is_file():
            raise SystemExit(f"Invalid rendered image path: {sample['sampleId']}")
        result = command([
            "tesseract",
            str(image_path),
            "stdout",
            "--oem", "1",
            "--psm", "6",
            "-l", LANGUAGES,
        ])
        raw_text = result.stdout
        if not raw_text.strip():
            raise SystemExit(f"Tesseract returned empty text for {sample['sampleId']}")
        text_path = OUTPUT / f"{sample['sampleId']}.txt"
        text_path.write_text(raw_text, encoding="utf-8")
        records.append({
            "sampleId": sample["sampleId"],
            "inputPath": sample["outputPath"],
            "inputSha256": sample["outputSha256"],
            "outputPath": str(text_path.relative_to(ROOT)).replace("\\", "/"),
            "outputSha256": sha256(raw_text.encode("utf-8")),
            "characterCount": len(raw_text),
            "rawText": raw_text,
        })

    report = {
        "schemaVersion": "1.0",
        "datasetId": rendered["datasetId"],
        "status": "exploratory_smoke_only",
        "eligibility": "NOT_GOLD_NOT_FOR_METRICS",
        "engine": "Tesseract LSTM",
        "engineVersion": version,
        "languageConfig": LANGUAGES,
        "pageSegmentationMode": 6,
        "ocrEngineMode": 1,
        "pythonVersion": platform.python_version(),
        "packages": packages,
        "traineddata": {
            language: {
                "path": str(path),
                "sha256": sha256(path.read_bytes()),
            }
            for language, path in model_files.items()
        },
        "packageLicenseEvidence": license_evidence,
        "samples": records,
        "limitations": [
            "Synthetic development fixtures only; not Gold and not representative of real exam scans.",
            "No CER/WER/accuracy score is computed because annotations are pending and not independently adjudicated.",
            "This is a desktop Linux CPU smoke baseline, not Android performance or integration evidence.",
            "Tesseract output is exploratory and must be manually reviewed; mathematical layout and formulas may be misread.",
        ],
    }
    report_path = OUTPUT / "smoke-report.json"
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"PASS Tesseract smoke OCR produced non-empty output for {len(records)} synthetic pages")
    print(f"PASS Tesseract languages: {LANGUAGES}")
    print("PASS chi_sim and eng traineddata SHA-256 recorded")
    print("PASS engine/package versions and copyright-file hashes recorded")
    print("PASS no accuracy metrics computed; all outputs remain exploratory")
    print(f"PASS smoke report: {report_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
