# OCR Pilot SVG-to-Raster Rendering Protocol

> Draft 0.2 · 2026-12-09  
> Scope: deterministic input preparation for the eight original SVG development fixtures.  
> Status: CairoSVG rendering is now implemented in CI; the first successful run is required before treating PNG derivatives as available.

## 1. Why this protocol exists

The eight pilot pages are SVG source assets. Most OCR candidates consume raster images, and different renderers, fonts, DPI settings or preprocessing can change the input. A model comparison is invalid if candidates receive different rasterizations.

The immutable SVG is the source of truth. A PNG is a derived test artifact and must always retain its parent SVG hash.

## 2. Canonical raster profile (proposed)

| Field | Required value |
|---|---|
| Source | Exact SVG referenced by the fixture manifest |
| Output format | PNG |
| Pixel dimensions | 1200 × 1600 |
| Color | sRGB, 8-bit/channel |
| Background | Opaque white |
| Alpha | Flattened; no transparent pixels |
| Scaling | One fixed renderer profile; no per-model resize |
| Rotation | 0°; do not auto-rotate |
| Denoise/sharpen | Disabled |
| Contrast/threshold | Disabled |
| Crop/padding | None; preserve full page border |
| Text/font fallback | Record exact renderer and available font families |
| Output naming | sampleId.profileId.png |

The 1200 × 1600 output is a controlled synthetic-fixture profile, not a claim about typical scanned exam resolution. Do not add DPI metadata unless the renderer actually writes it; record pixel dimensions as the primary invariant.

## 3. Renderer implementation and environment

The repository now contains `scripts/render_ocr_pilot_fixtures.py` and pins `cairosvg==2.7.1` and `Pillow==10.4.0` in `requirements-docs.txt`. The GitHub Actions job uses `ubuntu-24.04`, installs `fontconfig` and `fonts-noto-cjk`, records CairoSVG/Cairo/Python versions and resolved font files, and renders each page twice in separate temporary directories. The script requires byte-identical repeated output, validates dimensions/color mode/opaque white background/nonblank content, and emits a derived SHA-256 manifest. PNGs and manifest are uploaded as a 14-day CI artifact; they are not committed as Gold data.

The OS font package is installed from the Ubuntu 24.04 repository rather than pinned to an immutable package version. The derived manifest records the resolved font file path, but a future fully hermetic benchmark should pin the font package/container digest too.

## 4. Renderer selection gate

Before creating PNGs, select one renderer and pin:
- Project/tool name and immutable version or package revision.
- Runtime version and operating system/container image.
- Font packages and font resolution output.
- Exact command/configuration and environment variables.
- Output color profile and image metadata behavior.

The renderer must:
1. Render all eight SVG files without modifying the source.
2. Produce exactly 1200 × 1600 pixels.
3. Produce identical output bytes when run twice in the same pinned environment.
4. Preserve visible text and mathematical/chemical glyphs without clipping.
5. Produce no transparent pixels and no unintended page crop.

If any glyph is missing or substituted, pause the benchmark and fix the fixture or font environment; do not silently accept the renderer output.

## 5. Derived-artifact manifest

For every PNG, record:
- sampleId, source SVG path and SHA-256.
- Renderer name/version, runtime/container version and font list.
- Render profile ID and exact command/config.
- PNG path, pixel dimensions, color mode and SHA-256.
- Creation timestamp and parent source hash.
- Any warnings or manual intervention.

Never overwrite a prior render. A renderer or font change creates a new profile ID and new derived PNG paths.

## 6. OCR comparison rules

- Every candidate receives the exact same PNG bytes for a given sample.
- Candidate-specific preprocessing is disabled for the baseline; if later evaluated, it is a separate named pipeline and its transformed image hash must be recorded.
- Record original SVG hash, canonical PNG hash, model/checkpoint revision, runtime version, settings and raw output hash.
- Do not mix OCR engine output with human Gold text.
- Use the same annotation version and normalization policy across candidates.
- Report text, math/chemistry critical tokens, tables, options and reading order separately.
- The current annotation boxes are approximate; do not report bbox/region-detection metrics until they have been independently reviewed and corrected.

## 7. Promotion gate

The pilot can proceed to an OCR smoke test only after:
1. Independent content review and correction.
2. Renderer and fonts are pinned.
3. All eight PNGs pass dimensions, pixel-mode and reproducibility checks.
4. PNG hashes are committed to a separate derived-artifact manifest.
5. The test explicitly labels the pack as synthetic fixtures, not representative Gold.

A real OCR benchmark still requires a separately reviewed and double-annotated Gold Set. Successful fixture rendering does not satisfy Q0-B or M5 acceptance.
