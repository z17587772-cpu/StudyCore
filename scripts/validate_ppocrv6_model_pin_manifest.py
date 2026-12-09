from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "docs" / "PP_OCRV6_MODEL_PINNING_MANIFEST.json"
EXPECTED = {
    ("detection", "tiny", "PaddlePaddle/PP-OCRv6_tiny_det_onnx"),
    ("recognition", "tiny", "PaddlePaddle/PP-OCRv6_tiny_rec_onnx"),
    ("detection", "small", "PaddlePaddle/PP-OCRv6_small_det_onnx"),
    ("recognition", "small", "PaddlePaddle/PP-OCRv6_small_rec_onnx"),
}


def main() -> None:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if data.get("status") != "candidate_revisions_pinned_weights_not_downloaded":
        raise SystemExit("Model manifest must explicitly state weights are not downloaded")
    if data.get("license") != "Apache-2.0 (as declared by each Hugging Face model card; full intended-use and redistribution review still required)":
        raise SystemExit("Unexpected license summary or missing model-card qualification")
    models = data.get("models", [])
    observed = {(m.get("role"), m.get("tier"), m.get("repoId")) for m in models}
    if observed != EXPECTED or len(models) != 4:
        raise SystemExit(f"Expected exactly four PP-OCRv6 tiny/small detection/recognition repositories; got {observed}")
    seen_revisions = set()
    for model in models:
        revision = model.get("revision", "")
        if not re.fullmatch(r"[0-9a-f]{40}", revision):
            raise SystemExit(f"Revision must be a full immutable 40-character SHA: {model.get('repoId')}")
        if revision in seen_revisions:
            raise SystemExit(f"Unexpected duplicate model revision: {revision}")
        seen_revisions.add(revision)
        if model.get("license") != "Apache-2.0" or model.get("modelFile") != "inference.onnx":
            raise SystemExit(f"Missing model license or ONNX filename: {model.get('repoId')}")
        if not model.get("modelCard", "").startswith("https://huggingface.co/PaddlePaddle/"):
            raise SystemExit(f"Missing official model card URL: {model.get('repoId')}")
        if "sha256" in model or "downloaded" in model:
            raise SystemExit(f"Manifest must not imply model binary has been downloaded: {model.get('repoId')}")
    gates = data.get("requiredBeforeDownloadOrIntegration", [])
    required_gates = {
        "Download only from the exact immutable revision above.",
        "Record SHA-256 for every ONNX and configuration/dictionary file after download.",
        "Generate a complete dependency SBOM and collect OpenCV/ONNX Runtime/Kotlin/Android NOTICE files.",
        "Do not commit model binaries into the repository; use restricted build artifacts or approved model storage.",
    }
    if not required_gates.issubset(set(gates)):
        raise SystemExit("Model pin manifest is missing mandatory download/integration gates")
    print("PASS exactly four PP-OCRv6 tiny/small detection and recognition repositories")
    print("PASS all four model revisions are full immutable 40-character SHAs")
    print("PASS Apache-2.0 is explicitly attributed to each model card")
    print("PASS manifest clearly states weights are not downloaded and binary hashes are pending")
    print("PASS required provenance, SBOM, NOTICE and storage gates are present")


if __name__ == "__main__":
    main()
