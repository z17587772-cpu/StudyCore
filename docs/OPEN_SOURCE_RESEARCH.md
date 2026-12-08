# 开源项目研究与集成指南

> 这是候选清单，不代表所有项目已集成。采用前必须复核上游版本、许可证、依赖许可证、维护状态和平台兼容性。

## 推荐技术栈与用途

|项目|仓库|用途|许可证（需复核）|决策|
|---|---|---|---|---|
|Dexie.js|https://github.com/dexie/Dexie.js|IndexedDB 本地题库与作答数据|Apache-2.0|M3 采用|
|KaTeX|https://github.com/KaTeX/KaTeX|公式展示|MIT|M2 采用|
|MathLive|https://github.com/arnog/mathlive|数学公式输入|MIT|按需评估|
|ts-fsrs|https://github.com/open-spaced-repetition/ts-fsrs|错题间隔复习调度|MIT|M7 候选；v6 需 Node 24，当前运行时需协调|
|Capacitor|https://github.com/ionic-team/capacitor|将 Web 应用封装为 Android App|MIT|M10 候选|
|H5P Question Set|https://github.com/h5p/h5p-question-set|交互题组与测验设计参考|逐项核验|仅参考|
|Moodle|https://github.com/moodle/moodle|成熟题库、测验和导入机制参考|GPL-3.0-or-later（核验上游）|只参考数据组织，不引入整套系统|
|unibest|https://github.com/feige996/unibest|uni-app/Vue3 工程脚手架|MIT|暂不采用，避免双前端栈|
|uview-plus|https://github.com/ijry/uview-plus|uni-app UI 组件|MIT|暂不采用|
|Exameow|https://github.com/heshengtao/exameow|本地优先 AI 出题产品思路|需检查上游 LICENSE|研究参考，不直接作为底座|
|Motion for React|https://github.com/motiondivision/motion|React 动画|MIT（需复核版本）|按需采用|
|Playwright|https://github.com/microsoft/playwright|浏览器自动化测试|Apache-2.0|测试工具候选/现有测试体系|

## 题库采集、OCR 与数据集候选（2026-12-07 新增）

|项目/标准|仓库或官网|主要用途|采用策略|主要风险/待验证|
|---|---|---|---|---|
|PaddleOCR|https://github.com/PaddlePaddle/PaddleOCR|中文 OCR、版面与文档识别|Q3 优先 benchmark|模型体积、部署、表格/公式效果、模型及依赖许可|
|Pix2Text|https://github.com/breezedeus/Pix2Text|数学公式与混排文档识别|Q3 优先 benchmark|公式准确率、模型依赖、部署成本和许可证|
|Docling|https://github.com/docling-project/docling|PDF/Office 文档结构化与表格抽取|第二轮比较|与 OCR 重叠、中文效果、资源占用|
|PDF.js|https://github.com/mozilla/pdf.js|浏览器端 PDF 预览、页码定位|前端候选|不是语义 OCR 或题目解析器|
|QTI|https://www.1edtech.org/standards/qti|题目与测验交换格式|Q2/QTI 兼容性研究|版本差异、题型和媒体映射|
|GAOKAO-Bench|https://github.com/OpenLMLab/GAOKAO-Bench|高考题型、能力维度和评测研究|仅研究结构和评测|逐项核验题目数据的来源与再分发权|
|GAOKAO-Bench-Updates|https://github.com/OpenLMLab/GAOKAO-Bench-Updates|更新数据研究|仅研究|数据许可、答案和解析完整性待核验|
|gaokao_math_corpus|https://github.com/TsubameHata/gaokao_math_corpus|高考数学题目语料研究|仅研究|数据集内容许可不等于代码许可|

### 题库数据使用红线

- 仓库代码许可证与题目/图片/解析/数据集内容的版权是两回事。
- 任何数据集进入正式题库前，必须单独核验数据来源、授权范围、署名义务、衍生作品限制和再分发权限。
- 许可不明的数据仅可用于受限研究，不得打包发布或自动导入正式题库。
- 不允许把公开可访问误认为可复制、修改或再分发。

## 具体怎么用

### 1. Dexie.js：离线题库与作答

安装（仅在对应阶段执行）：

```bash
npm install dexie
```

集成要点：schema 版本升级；索引按题目、知识点、时间和同步状态设计；答题先落本地；事务保证关联更新；不能把 IndexedDB 当作唯一备份。

### 2. KaTeX：公式展示

```bash
npm install katex
```

加载 KaTeX CSS 和字体；测试分式、根式、矩阵、上下标、长公式、化学离子符号及移动端换行。离线场景需将 CSS 和字体资源纳入本地缓存。不要把未经清洗的任意 HTML 注入 DOM。

### 3. MathLive：复杂公式输入（后续）

只在学生确实需要输入复杂数学表达式时引入。先验证移动端键盘、中文输入法、复制粘贴、表达式序列化与判分规范。

### 4. ts-fsrs：错题复习调度

算法只负责复习时机，不代替知识点掌握度评估。当前 v6 需要 Node.js >=24；在项目运行时/CI 未协调前不得直接升级。

### 5. Capacitor：Android 封装（后期）

先确保 PWA 在 Android 浏览器运行稳定，再封装；重点测试本地数据库、文件导入、状态栏、安全区域、键盘、离线缓存与升级迁移。当前主线不提前引入。

### 6. OCR 工具链：独立处理，不塞进 APK

- PaddleOCR：优先处理中文正文、版面与基础表格。
- Pix2Text：补充数学公式、上下标和混排识别。
- Docling：作为 PDF/Office 结构化解析的对照候选。
- PDF.js：在浏览器中显示原卷并定位题目区域。
- 所有识别输出先进入 Question Draft 和人工审核区，不直接写入正式题库。

先用人工标注的小样本比较准确率、吞吐、模型体积、依赖和授权；达到门槛再实现适配器。

### 7. H5P / Moodle / QTI / Exameow

参考题型组织、导入导出和测验体验，不直接复制完整平台。优先定义 StudyCore 自己的 Question schema，再实现 QTI 等交换格式适配，避免外部格式成为内部数据库模型。

## 当前采用顺序

- 已有技术主线：M2 KaTeX → M3 Dexie/知识树 → M5 题库导入与审核 → M6 答题 → M7 错题复习 → M10 Android 封装。
- Q3 OCR：先 benchmark，不提前增加运行时依赖。
- MathLive、H5P、Moodle、Exameow：研究或按需采用，不进入初始运行依赖。

## GitHub Star 状态

当前连接器没有仓库 Star 写操作。本文件只保存收藏候选链接，不声称已替用户点 Star。

## 版本与环境核验快照（2026-12-07）

- Dexie 官方安装：`npm install dexie`；仓库声明 Apache-2.0。参考：https://dexie.org/docs/Download 、https://github.com/dexie/Dexie.js
- KaTeX 仓库声明 MIT；使用时需 CSS 和字体。参考：https://github.com/KaTeX/KaTeX
- ts-fsrs v6 文档要求 Node.js >=24；安装前锁定兼容版本。参考：https://github.com/open-spaced-repetition/ts-fsrs
- Capacitor 当前文档要求 Node.js 24+；Android 需 Android Studio 与 SDK。参考：https://capacitorjs.com/docs/getting-started/environment-setup
### QTI 标准与互操作研究

StudyCore 将 QTI 3.0.1 作为候选交换格式，而非内部数据库 schema。官方资料说明 QTI 交换 assessment、section、item、usage data 和 results reporting；2024-09-01 发布的 3.0.1 信息模型与 XML binding 可作为 Q2 研究基线。1EdTech 标准可免费下载和使用，但声称符合标准/使用认证需满足其会员与认证流程。首期只规划 Level A/B 的识别、保留和受支持题型呈现；评分规则和自定义交互不支持时必须保留原始 XML 并告警。详见 [QTI 互操作研究](QTI_INTEROPERABILITY_RESEARCH.md)。

官方来源：
- https://www.1edtech.org/standards/qti/index
- https://www.1edtech.org/specifications
- https://www.imsglobal.org/sites/default/files/spec/qti/v3/info/imsqti_asi_v3p0p1_infomodel_v1p0.html
- https://www.imsglobal.org/sites/default/files/spec/qti/v3/bind/imsqti_asi_v3p0p1_xsdbind_v1p0.html

### 题库工具许可证核验快照（2026-12-09）

本次直接读取 GitHub 仓库 API 的 repository-level SPDX 元数据，并抽查上游 LICENSE 页面：

| 项目 | 仓库级 SPDX | 核验依据 | 当前定位 |
|---|---|---|---|
| PaddleOCR | Apache-2.0 | https://github.com/PaddlePaddle/PaddleOCR 与 https://github.com/PaddlePaddle/PaddleOCR/blob/main/LICENSE | Q3 中文 OCR/版面候选；先做小样本 benchmark |
| Pix2Text | MIT | https://github.com/breezedeus/Pix2Text | Q3 公式/混排识别候选；重点评估上下标、化学式和数学符号 |
| Docling | MIT | https://github.com/docling-project/docling | PDF/Office 结构化解析对照组；先评估资源开销与中文效果 |
| PDF.js | Apache-2.0 | https://github.com/mozilla/pdf.js | 浏览器端原卷预览和页码/区域定位，不承担语义 OCR |

**重要边界：** 上表只记录 GitHub 仓库级代码许可证元数据，不代表其所有依赖、预训练模型权重、模型下载文件、示例数据或第三方语料自动采用同一许可证。正式使用前必须逐项检查具体模型卡、下载页、依赖树和数据集授权；许可证文件存在也不等于模型或题目内容可自由再分发。

- PaddleOCR 仓库页面明确声明 Apache 2.0；实际使用的模型权重仍需按对应模型卡/发布资产单独核验。
- Pix2Text 仓库级 SPDX 为 MIT；其模型、权重和外部依赖仍需单独核验。
- Docling 仓库页面声明 MIT；其依赖与模型组件需分别核验。
- PDF.js 仓库级 SPDX 为 Apache-2.0；它只负责 PDF 显示/解析，不等于 OCR 或题库版权授权。
- QTI 是题目交换标准，不是题目内容许可证；采用 QTI 格式不会自动赋予题目内容复制或再分发权。
- GAOKAO-Bench、GAOKAO-Bench-Updates、gaokao_math_corpus 等数据集仍必须逐条核验题目文本、答案、解析、图片的内容许可；不能由仓库代码许可证推断。

### OCR 模型权重许可证核验快照（2026-12-09）

仓库代码许可证与具体模型仓库的许可证必须分别记录。本轮额外核验了以下公开模型卡：

| 模型/资产 | 模型仓库标注许可 | 公开体量/用途线索 | 决策 |
|---|---|---|---|
| [PaddleOCR-VL-1.8](https://huggingface.co/PaddlePaddle/PaddleOCR-VL-1.8) | Apache-2.0（Hugging Face 模型卡） | 模型仓库约 1.93 GB；页面解析/文字、表格、公式等；官方示例包含高端 GPU 部署路径 | Q3 大模型对照组，不作为手机端候选；实际硬件成本需测 |
| [Pix2Text-MFR-1.5](https://huggingface.co/breezedeus/pix2text-mfr-1.5) | MIT（模型卡） | 公式图片转 LaTeX；模型卡明确其用途集中于公式识别 | Q3 公式专用对照组，不能代替中文正文 OCR |
| [Pix2Text-MFD](https://huggingface.co/breezedeus/pix2text-mfd) | MIT（模型卡） | 数学公式区域检测 | 与 MFR 配合评估；检测和识别要分别计分 |
| [Pix2Text Layout](https://huggingface.co/breezedeus/pix2text-layout) | Apache-2.0（模型卡） | 版面分析模型 | 需核验其上游来源、模型依赖和实际效果 |
| [Granite Docling 258M](https://huggingface.co/ibm-granite/granite-docling-258M) | IBM 官方文档标注 Apache-2.0 | Docling 文档解析模型；模型选择器列出约 0.48 GB 权重体量 | Q3 结构化解析对照组；不能把 Docling Python 包 MIT 与模型许可混为一谈 |

**重要限制：**
- 这些是指定模型仓库/模型卡的许可快照，不自动覆盖其 tokenizer、基座模型、训练数据、依赖、推理框架、Docker 镜像和第三方资源。
- PaddleOCR-VL-1.8 于 2026-12-03 发布，官方模型卡标注 Apache-2.0；公开页面列出约 1.93 GB 仓库内容。模型卡展示的公开 benchmark 分数不是 StudyCore 自有样本的结果，不能直接当成我们的验收成绩。
- Pix2Text MFR 模型卡说明其目标是数学公式图片转 LaTeX，并提示不适用于任意非公式图片；因此必须将公式区域检测和公式识别拆开评估。
- Docling 主项目的 MIT 许可与 Granite Docling 模型的 Apache-2.0 标注是两个独立对象。
- 模型权重即使标注开放许可，也必须核对模型卡中的基座模型、数据来源、使用限制和重新分发要求。部署/打包前重新检查固定 revision 的许可文件和完整依赖清单。

本快照只允许候选模型进入合法样本的离线 benchmark 评估，不代表已批准下载、部署或打包进应用。

### Q3 首轮 benchmark 设计补充

详细执行协议见 [OCR Benchmark Protocol](OCR_BENCHMARK_PROTOCOL.md)，包含样本分层、Gold Standard 标注、工具对照、指标、复现记录和判定规则；CSV 记录模板见 [样本登记](OCR_BENCHMARK_SAMPLE_REGISTER_TEMPLATE.csv) 与 [运行记录](OCR_BENCHMARK_RUN_TEMPLATE.csv)。

先建立人工标注的小型验证集，不先安装运行时依赖。建议至少覆盖：
- 中文正文、数字/单位、表格和多栏排版；
- 分式、根式、上下标、向量符号、化学离子电荷与反应条件；
- 受力图、几何图、实验装置图和图文混排；
- 低分辨率照片、倾斜/阴影、扫描 PDF 与可复制文本 PDF。

每个样本保留原始页图、人工标准文本/LaTeX、题目区域坐标和工具版本。分别记录正文字符错误、公式结构正确率、关键符号错误、题目区域切分完整率、人工修订时间、处理耗时、峰值内存和模型体积。答案与解析不由 OCR 结果推断。

**当前结论：** PaddleOCR、Pix2Text、Docling 和 PDF.js 可进入 Q3/Q2 对照验证名单；尚未完成性能 benchmark，也未批准任何题目数据集进入正式题库。

> 版本与环境要求会随主版本变化；此节为核验快照，不替代依赖锁文件、许可证文件和 CI 检查。
