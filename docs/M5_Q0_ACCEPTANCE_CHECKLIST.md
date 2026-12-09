# M5 / Q0 题库治理准备验收清单

> 状态快照：2026-12-09
> 关联：PR #24、Issue #23、V2.0 M5
> 本表区分“文档设计完成”和“经验验证完成”，不把研究计划写成已运行的功能。

## 1. Q0 交付矩阵

| 编号 | 验收项 | 证据/交付物 | 状态 | 说明 |
|---|---|---|---|---|
| Q0-01 | 题库来源类型和权利状态 | QUESTION_BANK_STRATEGY.md | 完成 | 已定义五种 rightsStatus |
| Q0-02 | 权利范围拆分 | QUESTION_SOURCE_RIGHTS_POLICY.md | 完成 | view/store/transform/derive/share/redistribute/commercial 分开 |
| Q0-03 | 来源登记机器校验 | QUESTION_SOURCE_MANIFEST.schema.json + example + validate_question_source_manifest.py | 完成 | Draft 2020-12 schema、示例和 6 类负向用例通过 GitHub Actions `48117323679` / `48117284727` |
| Q0-04 | 人工质量评分 | QUESTION_REVIEW_SCORECARD.md | 完成 | 权重与硬门禁分离 |
| Q0-05 | OCR benchmark 方法 | OCR_BENCHMARK_PROTOCOL.md | 设计完成 | 样本分层、Gold Standard、指标和复现要求已写 |
| Q0-06 | OCR 样本登记模板 | OCR_BENCHMARK_SAMPLE_REGISTER_TEMPLATE.csv | 完成 | 空模板，不含未授权题目 |
| Q0-07 | OCR 运行记录模板 | OCR_BENCHMARK_RUN_TEMPLATE.csv | 完成 | 空模板，不含伪造性能数据 |
| Q0-08 | 工具与模型许可证边界 | OPEN_SOURCE_RESEARCH.md | 部分完成 | 仓库 SPDX 与部分模型卡已核验；完整依赖/基座模型/数据许可仍待 |
| Q0-09 | QTI 交换标准研究 | QTI_INTEROPERABILITY_RESEARCH.md | 完成 | QTI 3.0.1 映射、安全、保真和兼容分级 |
| Q0-10 | Q0/Q1/Q2/Q3 依赖与门槛 | QUESTION_BANK_ROADMAP.md | 完成 | Q1 实施仍被 M3 正式验收阻塞 |
| Q0-11 | 合法 benchmark 样本集 | 原创/授权页、来源清单、Gold Standard | 待输入 | 当前没有用户授权资料或可合法保存的样本集 |
| Q0-12 | 实际 OCR benchmark | 逐页结果、失败案例和资源数据 | 未开始 | 未下载模型、未运行 OCR，不报告虚构分数 |
| Q0-13 | 外部 OCR 数据集权利边界 | OCR_MODEL_LICENSE_REVIEW.md + OCR_BENCHMARK_PROTOCOL.md | 部分完成 | OmniDocBench 标记 HOLD；MathWriting 仅条件性用于独立手写公式轨道；均未下载或导入 |
| Q0-14 | Gold Standard 标注结构 | OCR_GOLD_ANNOTATION.schema.json + example + validator | 设计与机器校验完成 | 校验页哈希、人工复核、隐私状态、边界框、阅读顺序、题目片段引用；示例仅作结构演示，不是真实样本 |

| Q0-15 | Android 端侧 OCR 候选与验证路径 | OCR_ANDROID_ON_DEVICE_SPIKE.md + 官方 PP-OCRv6 Android 文档 | 研究设计完成 | 已找到官方 ONNX Runtime Android 示例与 tiny/small 模型路径；未下载、未构建、未在真机运行，不代表集成可行性已验证 |
| Q0-16 | 原创 OCR 试点输入夹具 | OCR_PILOT_FIXTURE_PACK.md + docs/ocr-pilot-fixtures/ | 开发夹具已创建，非 Gold | 已创建四科各 2 页 SVG、SHA-256 清单和标注草稿；独立复核、双人盲标、仲裁、权限确认和真实 OCR 运行均未完成 |
| Q0-17 | 原创样本内容自检 | OCR_PILOT_CONTENT_QA.md | 作者自检完成，独立复核待办 | 已核对数学不等式、物理公式/数据、化学方程式配平与英语语义；不能替代第二审查者和 Gold 仲裁 |
| Q0-19 | PP-OCRv6 Android 源码与模型许可复核 | OCR_ANDROID_ON_DEVICE_SPIKE.md + OCR_MODEL_LICENSE_REVIEW.md | 初步核验完成，完整 SBOM 待办 | 已核对官方 SDK 结构、minSdk 26、ONNX Runtime 1.21.1、tiny/small 四个模型卡 Apache-2.0；OpenCV Maven artifact、模型 revision/hash、完整 NOTICE 仍待核验 |
| Q0-20 | OCR 引擎烟雾测试 | OCR_PILOT_TESSERACT_SMOKE.md + OCR_PILOT_TESSERACT_FINDINGS.md + scripts/run_tesseract_pilot_smoke.py | 首轮探索性烟雾测试完成 | CI #122 / 48324609723：8 页均产生非空文本，记录 engine/package/traineddata 哈希；公式、上下标、离子电荷、箭头、单位和表格存在明显识别错误；未计算准确率 |
| Q0-21 | STEM 关键符号保真诊断 | OCR_PILOT_CRITICAL_TOKEN_DIAGNOSTICS.md + critical-token-expectations.json + analyze_tesseract_critical_tokens.py | 首轮诊断完成 | CI #136/#137：记录 26 个未原样保留 token；数学、物理、化学符号均有明显缺失，英语所选 token 在本轮均保留；仅为作者定义的调试诊断，不是准确率或 Gold 评测 |
| Q0-22 | PP-OCRv6 tiny/small 模型 revision pin | PP_OCRV6_MODEL_PINNING_MANIFEST.json | 四个 immutable revisions 已固定，权重未下载 | 检测/识别各 tiny/small 共 4 个完整 commit SHA；模型卡声明 Apache-2.0；ONNX/config 文件 SHA、完整 SBOM、实际推理和 Android 验证待办 |
| Q0-23 | PP-OCRv6 revision 清单校验 | scripts/validate_ppocrv6_model_pin_manifest.py | PR CI 已通过 | CI #153：检查 4 个 repo、40 位 commit SHA、模型卡许可声明及未下载状态 |
| Q0-24 | PP-OCRv6 Android 直接依赖许可盘点 | PP_OCRV6_ANDROID_DEPENDENCY_LICENSE_INVENTORY.md | 直接依赖初步核对，完整 SBOM 待办 | ONNX Runtime MIT、OpenCV/Coroutines/AndroidX Core Apache-2.0 等元数据已核对；transitive graph、AAR/APK NOTICE 和测试依赖完整清单未完成 |
| Q0-18 | SVG 到 PNG 的可复现渲染规范 | OCR_PILOT_RENDERING_PROTOCOL.md + scripts/render_ocr_pilot_fixtures.py | CI 与视觉抽检通过 | librsvg 2.58.0 + Noto Sans/CJK；8 页重复渲染逐字节一致，尺寸/背景/字体通过；修复标题与副标题重叠，更新全部源哈希和标注哈希 |


## 2. Q0 完成定义

Q0 分为两个验收层：

### Q0-A：治理与研究文档基线
当 Q0-01 至 Q0-10 均完成且文档互相链接一致时，可判定文档基线完成。

### Q0-B：实证验证准备
必须有合法样本、人工 Gold Standard、固定工具/模型 revision、运行记录和逐页结果，才能判定 OCR 技术验证完成。

**当前判断：Q0 文档基线已基本建立，但尚未完全验收；新增 8 页原创 SVG 仅为开发夹具，不能计入 Gold 页数或 OCR 指标；Q0-03 的 JSON Schema 自动校验已通过，Q0-08 的完整依赖/基座模型/数据许可核验仍待完成；Q0-13 已完成外部数据集的初步权利分级，但没有任何外部数据集获准下载/保存/再分发；Q0-14 已建立 Gold Annotation 结构并准备自动校验，但仍没有真实 Gold 样本。Q0-B 尚未开始。** 不得将其简写成“M5 已完成”。

## 3. M5 工作包现状

| 工作包 | 当前可做 | 当前禁止/门槛 | 状态 |
|---|---|---|---|
| Q1 数据模型 | 继续收集设计输入与字段需求 | M3 正式验收前不提交 TypeScript/Dexie schema 或 migration | Blocked |
| Q2 导入器 | 安全需求、格式研究、样本准备 | Q1 未定稿前不写入正式题库 | Blocked |
| Q3 OCR/公式 | 合法样本准备、模型卡/资源评估 | 无 Gold Standard 前不报告准确率，不将模型打包进应用 | Research |
| Q4 去重/谱系 | 规则与审核流程设计 | 不自动合并/删除正式题 | Design |
| Q5 审核工作台 | 评分表、人工流程与硬门禁设计 | 不在 M3 前实现应用 UI | Design |
| Q6 分类 | 研究现有知识树映射要求 | 依赖 M3 知识树正式验收 | Deferred |
| Q7 AI 原创/变式 | 设计来源标记与独立验题规则 | 不生成/发布未经审核题目；不伪装真题 | Deferred |
| Q8 反馈闭环 | 定义可解释指标 | 依赖 M6/M7/M8 的作答与复习数据 | Deferred |

## 4. 下一步执行顺序

1. 收集原创或明确授权的测试页；先建立来源 manifest，不直接导入题库。
2. 完成人工 Gold Standard 双人复核。
3. 在固定硬件/环境上比较 PDF.js、PaddleOCR、PaddleOCR-VL、Pix2Text、Docling/Granite Docling。
4. 发布逐页 benchmark 报告，保留失败样本和人工修订时间。
5. M3 完成正式验收后，再进入 Q1 数据模型与迁移设计评审。
6. M4 按用户要求暂缓，不与 M5 题库工作捆绑。

## 5. 明确不宣称的事项

- 不宣称任何 OCR 工具已达到目标准确率。
- 不宣称任何模型/题库数据已获完整再分发许可。
- 不宣称 Q1/Q2/Q3 已实现。
- 不宣称 M3 已正式验收。
- 不宣称本轮已经执行了四小时墙钟工作。
