# OCR Candidate Model and License Review

> Review date: 2026-12-09  
> Scope: M5/Q0 research only. No model weights or datasets were downloaded, no OCR inference was run, and no benchmark result is claimed.

## 1. Decision summary

The current candidates serve different roles and must not be treated as interchangeable:

| Candidate | Best-fit role to evaluate | Declared license evidence | Main limitation / gate |
|---|---|---|---|
| PaddleOCR-VL-1.8 | Full-page document parsing: text, layout, tables, formulas and charts | Hugging Face model card declares Apache-2.0 | Large multimodal pipeline; deployment guide's tested GPU path uses an A100 80 GB. Upstream/base-model and training-data rights still require separate review. |
| Pix2Text-MFR-1.5 | Formula-region recognition to LaTeX | Hugging Face model card declares MIT | Formula recognition specialist, not a general page OCR/layout parser. Its inference runtime and upstream components need separate review. |
| Docling | Document conversion/orchestration and structured extraction pipeline | Project repository states the codebase is MIT | Docling explicitly directs users to the original packages for individual model licenses. It is not a single model with one blanket license. |

**Provisional evaluation order:** keep PaddleOCR-VL-1.8 as the full-document candidate, Pix2Text-MFR-1.5 as a specialized formula candidate, and Docling as a pipeline/integration candidate. This is a benchmark shortlist, not a production selection.

## 2. Candidate evidence and limits

### 2.1 PaddleOCR-VL-1.8

Observed evidence:
- The Hugging Face model card declares `apache-2.0`.
- The official PaddleOCR documentation describes a document-parsing pipeline in which PP-DocLayoutV4 performs layout detection/reading-order work and a 0.9B vision-language model recognizes document regions.
- The model card describes tasks including OCR, table, chart, formula, spotting and seal recognition.
- The published GPU deployment examples use NVIDIA GPU containers and state that the tested setup used a single A100 80 GB GPU.

Interpretation:
- It is the broadest candidate in this shortlist for full-page Chinese STEM document parsing.
- The published A100 setup is evidence of a substantial GPU-oriented deployment path; it is not a verified minimum hardware requirement and must not be presented as one.
- The model-card license field is only one piece of evidence. The model card also identifies an ERNIE 4.5 base and acknowledges other projects. Their licenses, notices, usage terms and training-data provenance have not been independently audited here.
- PaddleOCR code, each model checkpoint, Docker/container images, Python dependencies, inference servers and any upstream/base model must be tracked as separate components.

Sources:
- [PaddleOCR-VL-1.8 model card](https://huggingface.co/PaddlePaddle/PaddleOCR-VL-1.8)
- [Official PaddleOCR-VL-1.8 introduction](https://www.paddleocr.ai/main/en/version3.x/algorithm/PaddleOCR-VL/PaddleOCR-VL-1.8.html)
- [PaddleOCR repository](https://github.com/PaddlePaddle/PaddleOCR)

### 2.2 Pix2Text-MFR-1.5

Observed evidence:
- The Hugging Face model card declares `mit`.
- The model repository contains ONNX encoder/decoder artifacts and tokenizer files; the model page reports approximately 120 MB total repository size.
- The model is explicitly presented as mathematical formula recognition (MFR), with printed and handwritten formula examples.

Interpretation:
- It is a useful specialist candidate for formula crops or regions detected by another system.
- It should not be evaluated as a replacement for general Chinese text OCR, page segmentation, table parsing or reading-order reconstruction.
- A production assessment must separately record the Pix2Text project code license, the exact model checkpoint revision, ONNX Runtime and other runtime dependencies, and any preprocessing/detection models used in the complete pipeline.
- Do not infer that all Pix2Text-related model files or third-party assets inherit the same MIT license merely because this model card declares MIT.

Sources:
- [Pix2Text-MFR-1.5 model card](https://huggingface.co/breezedeus/pix2text-mfr-1.5)
- [Pix2Text project](https://github.com/breezedeus/Pix2Text)

### 2.3 Docling

Observed evidence:
- The Docling repository states that its codebase is under the MIT license.
- The same repository explicitly says individual model usage must be checked against the licenses in the original packages.

Interpretation:
- Evaluate Docling as a document-processing pipeline and integration layer, not as a single OCR model.
- Every model, model checkpoint, parser, runtime and optional integration selected by the pipeline must have its own provenance and license record.
- The MIT code license does not grant rights to unrelated model weights, source documents, fonts, sample datasets or third-party services.

Source:
- [Docling repository and license statement](https://github.com/docling-project/docling)

## 3. License and provenance gates

A candidate cannot pass the release gate based only on a repository-level `LICENSE` file or a model-card badge. Before distribution or deployment, record and review all of the following:

1. **Project code:** exact repository URL, immutable commit/tag, license identifier, license text and required notices.
2. **Model checkpoint:** exact model repository, immutable revision/hash, declared license, model-card terms and redistribution/use restrictions.
3. **Base and upstream models:** named base model, its checkpoint and license, plus any upstream components acknowledged by the model card.
4. **Training/evaluation data:** available provenance and terms; do not assume a permissive code or weight license resolves dataset rights.
5. **Runtime and packaging:** inference framework, tokenizer, ONNX/PyTorch/Paddle runtime, CUDA/cuDNN, Docker base image and all transitive dependencies.
6. **Third-party assets:** fonts, diagrams, example images, benchmark data and copied documentation.
7. **Intended use:** internal evaluation, local personal use, private distribution, public redistribution and commercial deployment are separate decisions; record which are permitted by each component's terms.
8. **Notices and obligations:** preserve copyright notices, license texts, attribution and other conditions required by the exact licenses.

If any critical component has an unknown, conflicting or non-reviewable license, mark the candidate **HOLD — rights review required**. A benchmark score cannot override this gate.

## 4. External evaluation-dataset candidates and rights caveats

The model shortlist is not enough: benchmark data has its own provenance and use restrictions. The following public datasets are useful references, but none should be copied into the StudyCore repository or redistributed until the exact release and source-document terms are reviewed.

### 4.1 OmniDocBench

Observed evidence:
- The current upstream repository describes a 1,651-page benchmark with Chinese/English and mixed-language document types, including textbooks, exam papers, handwritten notes, tables, formulas, layout boxes and reading-order annotations.
- Its upstream README copyright statement says the PDFs were collected from public online channels and community contributions, and explicitly says the dataset is for research purposes only and not for commercial use.
- A separate ModelScope dataset listing displays Apache License 2.0 metadata. That metadata conflicts with, or at minimum does not resolve, the upstream source-document restriction.

Decision:
- **HOLD for any redistribution, commercial use, or bundling into StudyCore.**
- Even for non-commercial internal evaluation, first preserve the exact dataset version, inspect the applicable terms and obtain clarification from the upstream rights contact if needed.
- Do not treat an Apache-2.0 metadata badge as overriding the upstream copyright statement or the rights of source-document contributors.
- The dataset is a strong task-coverage reference for our benchmark design, but is not currently an approved sample source.

Sources:
- [OmniDocBench upstream README and copyright statement](https://github.com/opendatalab/OmniDocBench)
- [OmniDocBench Hugging Face dataset card](https://huggingface.co/datasets/opendatalab/OmniDocBench)
- [ModelScope listing showing Apache-2.0 metadata](https://modelscope.cn/datasets/evalscope/OmniDocBench)

### 4.2 MathWriting

Observed evidence:
- The Google Research paper describes 253,000 human-written expressions and 396,000 synthetic expressions, with normalized LaTeX ground truth.
- The paper states that the dataset is released under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0).
- The benchmark is specifically for handwritten mathematical expression recognition. It is not a representative substitute for printed textbook formulas, chemistry notation, physics diagrams or full-page document parsing.

Decision:
- Consider only as a separate handwritten-formula evaluation track, not as the primary printed-STEM OCR benchmark.
- Preserve attribution and the non-commercial/share-alike obligations if any use is approved.
- Review the exact archive contents and any third-party/source-material terms before copying or redistributing samples.
- Do not mix its handwriting score into the printed-formula score.

Sources:
- [MathWriting paper and license statement](https://openreview.net/pdf/739d0850a9b9b0f92b50377729e70c4ab065a2d8.pdf)
- [Google Research MathWriting code and dataset references](https://github.com/google-research/google-research/tree/master/mathwriting)
- [CC BY-NC-SA 4.0 terms](https://creativecommons.org/licenses/by-nc-sa/4.0/)

### 4.3 Sample-source decision

| Source | Potential role | Current decision |
|---|---|---|
| Original StudyCore-authored question pages and diagrams | Primary Chinese high-school STEM benchmark | Preferred, subject to confirming authorship and contributor permission |
| OmniDocBench | External document-parsing reference | Hold; research-only notice and conflicting dataset metadata require rights review |
| MathWriting | Handwritten formula specialist track | Conditional; NC-SA obligations and scope separation required |
| Publicly viewable textbook/exam pages | Coverage inspiration only | Not approved for copying; public availability is not permission |

The safest first Gold Set is a small, newly authored corpus: original question text, diagrams created by the project, and independently checked answer/LaTeX annotations. Record the author, creation date, source assets, permissions and revision hash for each sample. Avoid copying textbook/exam pages merely because they are publicly accessible.

## 5. M5 benchmark implications

Once an original or explicitly authorized sample set exists, compare candidates on the same immutable input set and hardware/software environment. The benchmark must separately report:

- Chinese printed prose: character error rate and word error rate.
- Mathematics: exact symbol accuracy, operator/sign accuracy, superscript/subscript accuracy and LaTeX parse validity.
- Physics/chemistry notation: Greek letters, units, vectors, arrows, reaction conditions, ionic charges and state symbols.
- Layout: reading order, multi-column association, question/option association, tables and figure-caption association.
- Completeness: omitted, duplicated or hallucinated content.
- Human review effort: correction time and severity of errors.
- Performance: model/runtime versions, device, memory, latency per page and failures.

Use a paired pipeline where appropriate:
- Full-page parser for page layout and text regions.
- Formula specialist only on detected formula regions.
- Human review for all answers, symbols, source rights and publication decisions.

Do not compare a full-page pipeline's score with a formula-only model's score as if they performed the same task. Report end-to-end pipeline results and component-level results separately.

## 6. Current status and next actions

| Item | Status |
|---|---|
| Candidate shortlist and role separation | Research complete for this review |
| Public model-card/repository license declarations | Recorded as declarations, not legal clearance |
| Base-model, training-data and complete dependency license audit | Not complete |
| Authorized/original benchmark samples | Not yet collected |
| Model downloads and inference | Not started |
| Hardware-normalized OCR benchmark | Not started |
| Production model selection | Not approved |

Next actions:
1. Build the sample register from original or explicitly authorized documents; exclude material whose rights cannot be established.
2. Record immutable model revisions and all model/runtime dependencies before any download.
3. Complete the full component-level license review for the exact revisions selected.
4. Run the benchmark protocol in `OCR_BENCHMARK_PROTOCOL.md` only after sample rights and gold annotations are approved.
5. Keep all machine-generated question content as an untrusted draft until a human verifies the source, wording, answer, explanation and subject classification.

## 7. References and review date

This review reflects public repository/model-card pages accessed on 2026-12-09, with an additional dataset-rights check on 2026-12-09. Model cards and repositories can change; preserve dated snapshots and immutable revisions during the actual evaluation. This document is technical provenance research, not a legal opinion or a grant of permission.


## 6. PP-OCRv6 tiny/small — Android 端侧文字 OCR 候选（2026-12-09）

新增证据与评估方向：
- 官方 PaddleOCR Android 部署文档提供 PP-OCRv6 Android Demo，采用 ONNX Runtime，包含独立 Android SDK、Jetpack Compose Demo 与 AAR 集成路径。
- 官方 Android 文档列出 PP-OCRv6 small/tiny 检测与识别模型。
- 官方 PP-OCRv6 系列按 tiny/small/medium 分档，适合将 tiny/small 纳入低资源端侧对照；不能据此推断任何具体 StudyCore 手机达到目标性能。
- Hugging Face 上的官方 PP-OCRv6 tiny detector 与 recognizer 模型卡声明 Apache-2.0。采用时仍要固定每个实际 checkpoint 的 immutable revision、hash、配置和 notices，并核验 OpenCV、ONNX Runtime、Android SDK 及构建依赖。
- Android 原生 SDK/AAR 与 React/Vite/PWA 运行时不同，不能直接接入现有 Web 应用。WebAssembly/ONNX Runtime Web 是另一条独立验证路径。

候选角色：
- PP-OCRv6 tiny/small：Android 端侧印刷文字检测/识别候选。
- PP-OCRv6 medium：仅作可选资源/质量对照。
- PaddleOCR-VL-1.8：桌面/服务器整页解析候选。
- Pix2Text-MFR：公式区域识别候选。
- Docling：文档转换与编排候选。
- PDF.js：原生文本 PDF 基线。

官方来源：
- [PaddleOCR Android deployment](https://www.paddleocr.ai/latest/en/version3.x/inference_deployment/cross_platform/android_deployment.html)
- [PP-OCRv6 technical documentation](https://github.com/PaddlePaddle/PaddleOCR/blob/main/docs/version3.x/algorithm/PP-OCRv6/PP-OCRv6.en.md)
- [PP-OCRv6 tiny detector model card](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_det)
- [PP-OCRv6 tiny recognizer model card](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_rec)

Decision: add to benchmark shortlist only. No model download, app integration, or Android performance claim has been made.


## 7. PP-OCRv6 tiny/small Android candidate (2026-12-09)

This candidate was added after directly checking the current official Android deployment guide and the four ONNX model pages.

| Component | Evidence observed | Status |
|---|---|---|
| PaddleOCR code | Official repository root `LICENSE` is Apache-2.0 | Declared license confirmed; exact commit must be pinned |
| PP-OCRv6 tiny detection ONNX | Hugging Face model card declares Apache-2.0 | Declared license confirmed; immutable revision/hash not pinned |
| PP-OCRv6 tiny recognition ONNX | Hugging Face model card declares Apache-2.0 | Declared license confirmed; immutable revision/hash not pinned |
| PP-OCRv6 small detection ONNX | Hugging Face model card declares Apache-2.0 | Declared license confirmed; immutable revision/hash not pinned |
| PP-OCRv6 small recognition ONNX | Hugging Face model card declares Apache-2.0 | Declared license confirmed; immutable revision/hash not pinned |
| ONNX Runtime | Microsoft repository LICENSE is MIT | Declared code license confirmed |
| OpenCV Android artifact | Official sample pins com.quickbirdstudios:opencv:4.5.3 | Exact Maven artifact license/NOTICE still to verify |
| Kotlin Coroutines | Official sample pins 1.9.0 | License/NOTICE inventory still to verify |
| Gradle/AGP and AndroidX | Official sample pins AGP 8.7.3 and catalogued AndroidX dependencies | Full dependency SBOM/NOTICE still to generate |
| Model config/dictionary | Recognition model requires inference.yml alongside inference.onnx | File-level provenance and revision/hash still to pin |

### 7.1 Official Android source facts

The current official deployment guide points to `PaddleOCR/deploy/ppocr-android`, not the older `deploy/android_demo` path. The SDK/Demo split supports source-module and AAR integration. The published configuration uses minSdk 26, JDK/JVM 17, Kotlin 2.1.0, ONNX Runtime Android 1.21.1 and OpenCV 4.5.3. Detection and recognition ONNX files are separate; recognition also requires `inference.yml`.

### 7.2 Source links

- [PaddleOCR code license](https://github.com/PaddlePaddle/PaddleOCR/blob/main/LICENSE)
- [Official Android deployment guide](https://www.paddleocr.ai/latest/en/version3.x/inference_deployment/cross_platform/android_deployment.html)
- [PP-OCRv6 tiny detection ONNX model card](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_det_onnx)
- [PP-OCRv6 tiny recognition ONNX model card](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_rec_onnx)
- [PP-OCRv6 small detection ONNX model card](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_det_onnx)
- [PP-OCRv6 small recognition ONNX model card](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx)
- [ONNX Runtime license](https://github.com/microsoft/onnxruntime/blob/main/LICENSE)

**Decision:** PP-OCRv6 tiny/small remains a viable candidate for a separate Android spike, not an approved production dependency. The model-card license badges are preliminary declared-license evidence, not a substitute for immutable revision pinning, complete dependency notices, source/data provenance and intended-use review. Do not redistribute model weights until those gates are closed.


## 8. Immutable PP-OCRv6 model revisions pinned (2026-12-09)

The four candidate model repositories now have full immutable Hugging Face commit SHAs recorded in `docs/PP_OCRV6_MODEL_PINNING_MANIFEST.json`:

| Role | Tier | Repository | Revision |
|---|---|---|---|
| Detection | tiny | PaddlePaddle/PP-OCRv6_tiny_det_onnx | `2ba1506c0380b8f0b03dd142459aac66d4421f6c` |
| Recognition | tiny | PaddlePaddle/PP-OCRv6_tiny_rec_onnx | `2612ab37152ae0a677521bae4e1e3d4fb4cf7c30` |
| Detection | small | PaddlePaddle/PP-OCRv6_small_det_onnx | `28fe5895c24fd108c19eb3e8479f4ab385fbfc62` |
| Recognition | small | PaddlePaddle/PP-OCRv6_small_rec_onnx | `b8f84f0b80c529de40b4fbb3544b84fa7233a513` |

All four model cards currently declare Apache-2.0. The model repositories are split into detection and recognition; a full OCR pipeline requires both. The Hugging Face file listings show approximate ONNX sizes of 1.78 MB + 4.46 MB for tiny and 9.88 MB + 21.2 MB for small. These are displayed size labels, not downloaded-byte verification.

**Still not complete:** no model weights/config files have been downloaded; no file SHA-256 has been computed; no pinned-revision license files have been independently archived; OpenCV Maven artifact and full transitive dependency NOTICE/SBOM remain open. The immutable revisions are pinned for reproducibility only and do not mean the models are approved for product use.


## 9. Android direct dependency license inventory

Added `docs/PP_OCRV6_ANDROID_DEPENDENCY_LICENSE_INVENTORY.md`. The official SDK module's direct dependencies are ONNX Runtime Android 1.21.1 (MIT), QuickBird OpenCV 4.5.3 (Apache-2.0), Kotlin Coroutines Android 1.9.0 (Apache-2.0) and AndroidX Core KTX 1.15.0 (Apache-2.0). The demo app additionally uses Coil Compose 2.7.0 (Apache-2.0) and AndroidX/Compose components.

This is direct-artifact metadata only. The complete resolved transitive graph, all NOTICE texts, native AAR contents, and packaged APK/AAR SBOM remain unverified. JUnit/test tooling is separated from runtime dependencies.
