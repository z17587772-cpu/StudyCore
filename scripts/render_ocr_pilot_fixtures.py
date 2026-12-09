from __future__ import annotations

import hashlib
import json
import platform
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "docs" / "ocr-pilot-fixtures" / "manifest.json"
OUTPUT = ROOT / "artifacts" / "ocr-pilot-rendered"
WIDTH = 1200
HEIGHT = 1600
PROFILE_ID = "librsvg-noto-1200x1600-v2"


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def command_output(args: list[str]) -> str:
    result = subprocess.run(args, check=True, capture_output=True, text=True)
    return result.stdout.strip() or result.stderr.strip()


def font_match(pattern: str) -> str:
    return command_output(["fc-match", "-f", "%{family}|%{style}|%{file}\n", pattern])


def render(source: Path, target: Path) -> bytes:
    subprocess.run(
        [
            "rsvg-convert",
            "--format", "png",
            "--width", str(WIDTH),
            "--height", str(HEIGHT),
            "--background-color", "white",
            "--output", str(target),
            str(source),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return target.read_bytes()


def validate_png(data: bytes, sample_id: str) -> dict:
    from io import BytesIO

    try:
        image = Image.open(BytesIO(data))
        image.load()
    except Exception as error:
        raise SystemExit(f"Invalid PNG for {sample_id}: {error}") from error
    if image.format != "PNG" or image.size != (WIDTH, HEIGHT):
        raise SystemExit(f"Unexpected PNG format/dimensions for {sample_id}: {image.format} {image.size}")
    if image.mode not in ("RGB", "RGBA"):
        raise SystemExit(f"Unexpected PNG color mode for {sample_id}: {image.mode}")
    if image.mode == "RGBA" and image.getchannel("A").getextrema() != (255, 255):
        raise SystemExit(f"PNG contains transparent pixels: {sample_id}")
    rgb = image.convert("RGB")
    if rgb.getpixel((0, 0)) != (255, 255, 255):
        raise SystemExit(f"PNG background is not opaque white: {sample_id}")
    if len(rgb.getcolors(maxcolors=WIDTH * HEIGHT) or []) < 8:
        raise SystemExit(f"PNG appears blank or has insufficient visual detail: {sample_id}")
    return {"width": WIDTH, "height": HEIGHT, "mode": image.mode, "format": image.format}


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if manifest.get("status") != "development_fixture_only" or manifest.get("eligibility") != "NOT_GOLD_NOT_FOR_METRICS":
        raise SystemExit("Refusing to render fixtures unless manifest explicitly blocks Gold/metrics eligibility")

    renderer_version = command_output(["rsvg-convert", "--version"])
    fonts = {
        "sans-serif": font_match("sans-serif"),
        "Noto Sans CJK SC": font_match("Noto Sans CJK SC"),
        "Noto Sans": font_match("Noto Sans"),
    }
    if "Noto Sans CJK" not in fonts["Noto Sans CJK SC"]:
        raise SystemExit(f"Noto Sans CJK font is not resolved: {fonts['Noto Sans CJK SC']}")
    if "Noto Sans" not in fonts["Noto Sans"]:
        raise SystemExit(f"Noto Sans font is not resolved: {fonts['Noto Sans']}")

    OUTPUT.mkdir(parents=True, exist_ok=True)
    records = []
    with tempfile.TemporaryDirectory(prefix="studycore-ocr-render-a-") as first_dir, tempfile.TemporaryDirectory(prefix="studycore-ocr-render-b-") as second_dir:
        for sample in manifest["samples"]:
            source = (ROOT / sample["pagePath"]).resolve()
            if not source.is_relative_to(ROOT.resolve()) or not source.is_file():
                raise SystemExit(f"Invalid fixture source path: {sample['sampleId']}")
            source_hash = sha256(source.read_bytes())
            if source_hash != sample["sourceFileSha256"]:
                raise SystemExit(f"Source SVG hash mismatch before render: {sample['sampleId']}")

            first_path = Path(first_dir) / f"{sample['sampleId']}.png"
            second_path = Path(second_dir) / f"{sample['sampleId']}.png"
            first_bytes = render(source, first_path)
            second_bytes = render(source, second_path)
            if first_bytes != second_bytes:
                raise SystemExit(f"Non-deterministic repeated PNG output: {sample['sampleId']}")

            properties = validate_png(first_bytes, sample["sampleId"])
            output_path = OUTPUT / f"{sample['sampleId']}.{PROFILE_ID}.png"
            output_path.write_bytes(first_bytes)
            records.append({
                "sampleId": sample["sampleId"],
                "sourcePath": sample["pagePath"],
                "sourceFileSha256": source_hash,
                "outputPath": str(output_path.relative_to(ROOT)).replace("\\", "/"),
                "outputSha256": sha256(first_bytes),
                "renderProfileId": PROFILE_ID,
                **properties,
                "repeatRenderByteIdentical": True,
            })

    derived_manifest = {
        "schemaVersion": "1.0",
        "datasetId": manifest["datasetId"],
        "status": "development_fixture_derived_artifacts_only",
        "eligibility": "NOT_GOLD_NOT_FOR_METRICS",
        "profile": {
            "id": PROFILE_ID,
            "renderer": "librsvg rsvg-convert",
            "rendererVersion": renderer_version,
            "pythonVersion": platform.python_version(),
            "platform": platform.platform(),
            "pixelSize": [WIDTH, HEIGHT],
            "colorIntent": "sRGB",
            "background": "#ffffff",
            "preprocessing": "none",
            "fonts": fonts,
        },
        "samples": records,
    }
    manifest_path = OUTPUT / "derived-manifest.json"
    manifest_path.write_text(json.dumps(derived_manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"PASS rendered {len(records)} OCR pilot PNGs at {WIDTH}x{HEIGHT}")
    print("PASS all 8 source hashes match the immutable SVG manifest")
    print("PASS repeated renders are byte-identical for every sample")
    print("PASS PNG dimensions, color mode, opaque white background and nonblank content")
    print(f"PASS Noto CJK font resolved: {fonts['Noto Sans CJK SC']}")
    print(f"PASS Noto Sans font resolved: {fonts['Noto Sans']}")
    print(f"PASS renderer: {renderer_version}")
    print(f"PASS derived manifest: {manifest_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
