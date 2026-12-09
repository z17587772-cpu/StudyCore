from __future__ import annotations

import copy
import csv
import hashlib
import json
import xml.etree.ElementTree as ET
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
SCHEMA_PATH = ROOT / "docs" / "QUESTION_SOURCE_MANIFEST.schema.json"
EXAMPLE_PATH = ROOT / "docs" / "QUESTION_SOURCE_MANIFEST.example.json"
GOLD_SCHEMA_PATH = ROOT / "docs" / "OCR_GOLD_ANNOTATION.schema.json"
GOLD_EXAMPLE_PATH = ROOT / "docs" / "OCR_GOLD_ANNOTATION.example.json"
PILOT_FIXTURE_MANIFEST_PATH = ROOT / "docs" / "ocr-pilot-fixtures" / "manifest.json"

SAMPLE_REGISTER_PATH = ROOT / "docs" / "OCR_BENCHMARK_SAMPLE_REGISTER_TEMPLATE.csv"
EXPECTED_SAMPLE_REGISTER_COLUMNS = [
    "sampleId", "sourceId", "sourceType", "rightsStatus",
    "permissionView", "permissionStoreLocal", "permissionTransform",
    "permissionDerive", "permissionSharePrivate", "permissionRedistributePublic",
    "permissionCommercialUse", "usageScopes", "licenseExpression", "licenseUrl",
    "rightsEvidenceRef", "rightsReviewedAt", "rightsReviewedBy", "sourceRevision",
    "sourceFileSha256", "pageNumber", "subject", "documentKind", "layoutProfile",
    "qualityProfile", "hasTextLayer", "containsMath", "containsChemistry",
    "containsPhysicsDiagram", "containsTable", "groundTruthRef", "annotatorId",
    "reviewerId", "personalDataReview", "allowStoreSample", "storeApprovalRef",
    "retentionUntil", "notes",
]

schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
example = json.loads(EXAMPLE_PATH.read_text(encoding="utf-8"))
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema, format_checker=FormatChecker())

errors = sorted(validator.iter_errors(example), key=lambda e: list(e.path))
if errors:
    for error in errors:
        print(f"INVALID example at {list(error.path)}: {error.message}")
    raise SystemExit(1)

def expect_invalid(label: str, mutate) -> None:
    candidate = copy.deepcopy(example)
    mutate(candidate)
    if validator.is_valid(candidate):
        raise SystemExit(f"Expected invalid manifest but validator accepted: {label}")
    print(f"PASS rejected invalid manifest: {label}")

expect_invalid(
    "verified_open without a license reference",
    lambda x: x.update(rightsStatus="verified_open"),
)
expect_invalid(
    "permission_granted without written permission evidence",
    lambda x: x.update(rightsStatus="permission_granted"),
)
expect_invalid(
    "personal_only with public redistribution allowed",
    lambda x: (
        x.update(rightsStatus="personal_only"),
        x["permissions"].update(redistributePublic="allowed"),
    ),
)
expect_invalid(
    "restricted source still viewable or storable",
    lambda x: (
        x.update(rightsStatus="restricted"),
        x["permissions"].update(view="allowed", storeLocal="allowed"),
    ),
)
expect_invalid(
    "null SHA-256 without a reason",
    lambda x: x["originalFile"].pop("noFileReason"),
)
expect_invalid(
    "invalid SHA-256 digest",
    lambda x: x["originalFile"].update(sha256="not-a-sha256"),
)

print("PASS valid source manifest example")
with SAMPLE_REGISTER_PATH.open(newline="", encoding="utf-8") as sample_file:
    sample_reader = csv.reader(sample_file)
    sample_columns = next(sample_reader, [])
    sample_rows = list(sample_reader)

if sample_columns != EXPECTED_SAMPLE_REGISTER_COLUMNS:
    raise SystemExit("OCR sample register header does not match the required rights/provenance fields")
if sample_rows:
    raise SystemExit("OCR sample register template must remain empty; do not add unreviewed sample records")

print("PASS OCR sample register rights/provenance header and empty-template check")

gold_schema = json.loads(GOLD_SCHEMA_PATH.read_text(encoding="utf-8"))
gold_example = json.loads(GOLD_EXAMPLE_PATH.read_text(encoding="utf-8"))
Draft202012Validator.check_schema(gold_schema)
gold_validator = Draft202012Validator(gold_schema, format_checker=FormatChecker())

gold_errors = sorted(gold_validator.iter_errors(gold_example), key=lambda e: list(e.path))
if gold_errors:
    for error in gold_errors:
        print(f"INVALID Gold annotation example at {list(error.path)}: {error.message}")
    raise SystemExit(1)

def expect_invalid_gold(label: str, mutate) -> None:
    candidate = copy.deepcopy(gold_example)
    mutate(candidate)
    if gold_validator.is_valid(candidate):
        raise SystemExit(f"Expected invalid Gold annotation but validator accepted: {label}")
    print(f"PASS rejected invalid Gold annotation: {label}")

def expect_invalid_gold_integrity(label: str, mutate) -> None:
    candidate = copy.deepcopy(gold_example)
    mutate(candidate)
    if not validate_gold_integrity(candidate):
        raise SystemExit(f"Expected invalid Gold annotation integrity but validator accepted: {label}")
    print(f"PASS rejected invalid Gold annotation integrity: {label}")

def validate_gold_integrity(candidate: dict) -> list[str]:
    issues: list[str] = []
    segments = candidate.get("segments", [])
    ids = [segment.get("segmentId") for segment in segments]
    orders = [segment.get("readingOrder") for segment in segments]
    if len(ids) != len(set(ids)):
        issues.append("duplicate segmentId values")
    if len(orders) != len(set(orders)):
        issues.append("duplicate readingOrder values")
    known_ids = set(ids)
    for segment in segments:
        bbox = segment.get("bbox", {})
        if bbox.get("x", 0) + bbox.get("width", 0) > 1:
            issues.append(f"segment {segment.get('segmentId')} bbox exceeds page width")
        if bbox.get("y", 0) + bbox.get("height", 0) > 1:
            issues.append(f"segment {segment.get('segmentId')} bbox exceeds page height")
    for question in candidate.get("questions", []):
        unknown = set(question.get("segmentIds", [])) - known_ids
        if unknown:
            issues.append(f"question {question.get('questionId')} references unknown segments: {sorted(unknown)}")
    return issues

expect_invalid_gold(
    "normalized bounding box outside page bounds",
    lambda x: x["segments"][0]["bbox"].update(x=1.2),
)
expect_invalid_gold(
    "missing independent reviewer identity",
    lambda x: x["review"].pop("reviewer"),
)
expect_invalid_gold(
    "missing original page SHA-256",
    lambda x: x.pop("sourceFileSha256"),
)

if validate_gold_integrity(gold_example):
    raise SystemExit(f"Invalid Gold annotation example integrity: {validate_gold_integrity(gold_example)}")

expect_invalid_gold_integrity(
    "bounding box extends beyond page edge even though x and width are individually valid",
    lambda x: x["segments"][0]["bbox"].update(x=0.9, width=0.2),
)
expect_invalid_gold_integrity(
    "question references an unknown segment",
    lambda x: x["questions"][0].update(segmentIds=["missing-segment"]),
)
candidate_duplicate = copy.deepcopy(gold_example)
candidate_duplicate["segments"][1]["readingOrder"] = candidate_duplicate["segments"][0]["readingOrder"]
if not validate_gold_integrity(candidate_duplicate):
    raise SystemExit("Expected duplicate readingOrder to fail integrity validation")
if gold_example["exampleOnly"] is not True or gold_example["review"]["status"] != "pending":
    raise SystemExit("Gold annotation example must be explicitly marked exampleOnly and pending")
print("PASS Gold annotation example, 5 negative cases and referential-integrity checks")
print("PASS source manifest JSON Schema Draft 2020-12 and 6 negative cases")

# Validate original OCR pilot fixtures separately from the empty production sample-register template.
fixture_manifest = json.loads(PILOT_FIXTURE_MANIFEST_PATH.read_text(encoding="utf-8"))
if fixture_manifest.get("status") != "development_fixture_only":
    raise SystemExit("OCR pilot fixtures must remain explicitly marked development_fixture_only")
if fixture_manifest.get("eligibility") != "NOT_GOLD_NOT_FOR_METRICS":
    raise SystemExit("OCR pilot fixtures must never be treated as approved Gold or benchmark samples")

pilot_samples = fixture_manifest.get("samples", [])
if len(pilot_samples) != 8:
    raise SystemExit(f"Expected exactly 8 original pilot fixtures, found {len(pilot_samples)}")
sample_ids = [sample.get("sampleId") for sample in pilot_samples]
if len(sample_ids) != len(set(sample_ids)):
    raise SystemExit("Duplicate sampleId in OCR pilot fixture manifest")
subject_counts: dict[str, int] = {}
for sample in pilot_samples:
    subject = sample.get("subject")
    subject_counts[subject] = subject_counts.get(subject, 0) + 1
if subject_counts != {"数学": 2, "物理": 2, "化学": 2, "英语": 2}:
    raise SystemExit(f"Unexpected pilot subject distribution: {subject_counts}")

for sample in pilot_samples:
    page_path = (ROOT / sample["pagePath"]).resolve()
    annotation_path = (ROOT / sample["annotationPath"]).resolve()
    if not page_path.is_relative_to(ROOT.resolve()) or not annotation_path.is_relative_to(ROOT.resolve()):
        raise SystemExit(f"Pilot fixture path escapes repository root: {sample['sampleId']}")
    if not page_path.is_file() or not annotation_path.is_file():
        raise SystemExit(f"Missing pilot page or annotation: {sample['sampleId']}")
    actual_hash = hashlib.sha256(page_path.read_bytes()).hexdigest()
    if actual_hash != sample.get("sourceFileSha256"):
        raise SystemExit(f"Source SHA-256 mismatch: {sample['sampleId']}")
    annotation = json.loads(annotation_path.read_text(encoding="utf-8"))
    errors = sorted(gold_validator.iter_errors(annotation), key=lambda e: list(e.path))
    if errors:
        details = "; ".join(f"{list(error.path)}: {error.message}" for error in errors)
        raise SystemExit(f"Invalid pilot annotation {sample['sampleId']}: {details}")
    if annotation.get("sampleId") != sample["sampleId"] or annotation.get("sourceFileSha256") != actual_hash:
        raise SystemExit(f"Pilot annotation identity/hash mismatch: {sample['sampleId']}")
    if annotation.get("exampleOnly") is not True or annotation.get("review", {}).get("status") != "pending":
        raise SystemExit(f"Pilot annotation must remain exampleOnly and pending: {sample['sampleId']}")
    if annotation.get("privacyReview") == "pending":
        raise SystemExit(f"Pilot fixture privacy state must be explicitly resolved: {sample['sampleId']}")
    integrity_issues = validate_gold_integrity(annotation)
    if integrity_issues:
        raise SystemExit(f"Pilot annotation integrity failure {sample['sampleId']}: {integrity_issues}")
    svg_root = ET.parse(page_path).getroot()
    visible_text = {node.text or "" for node in svg_root.iter("{http://www.w3.org/2000/svg}text")}
    for segment in annotation.get("segments", []):
        if segment.get("text") and segment["text"] not in visible_text:
            raise SystemExit(f"Annotation text not present in source SVG: {sample['sampleId']} / {segment['segmentId']}")

print("PASS 8 original OCR pilot fixtures: subject balance, source hashes, annotation schema, pending status and visible-text alignment")

