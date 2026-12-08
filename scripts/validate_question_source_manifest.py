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

segment_ids = [segment["segmentId"] for segment in gold_example["segments"]]
if len(segment_ids) != len(set(segment_ids)):
    raise SystemExit("Gold annotation contains duplicate segmentId values")
if len([segment["readingOrder"] for segment in gold_example["segments"]]) != len(set(segment["readingOrder"] for segment in gold_example["segments"])):
    raise SystemExit("Gold annotation contains duplicate readingOrder values")
known_segment_ids = set(segment_ids)
for question in gold_example["questions"]:
    unknown = set(question["segmentIds"]) - known_segment_ids
    if unknown:
        raise SystemExit(f"Gold annotation question references unknown segments: {sorted(unknown)}")
if gold_example["exampleOnly"] is not True or gold_example["review"]["status"] != "pending":
    raise SystemExit("Gold annotation example must be explicitly marked exampleOnly and pending")
print("PASS Gold annotation example, 3 negative schema cases and referential-integrity checks")
print("PASS source manifest JSON Schema Draft 2020-12 and 6 negative cases")
