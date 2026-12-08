from __future__ import annotations

import copy
import csv
import json
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
SCHEMA_PATH = ROOT / "docs" / "QUESTION_SOURCE_MANIFEST.schema.json"
EXAMPLE_PATH = ROOT / "docs" / "QUESTION_SOURCE_MANIFEST.example.json"
GOLD_SCHEMA_PATH = ROOT / "docs" / "OCR_GOLD_ANNOTATION.schema.json"
GOLD_EXAMPLE_PATH = ROOT / "docs" / "OCR_GOLD_ANNOTATION.example.json"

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
