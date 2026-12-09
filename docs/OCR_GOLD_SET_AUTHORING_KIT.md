# M5 原创 OCR Gold Set 制作手册

> Draft 0.1｜2026-12-09  
> 关联：PR #30、Issue #23、`OCR_BENCHMARK_PROTOCOL.md`、`OCR_GOLD_ANNOTATION.schema.json`。  
> 本文件是样本制作与标注作业规范，不是已完成的数据集，也不包含 OCR 测试结果。

## 1. 目标与边界

建立首轮约 40 页、完全原创或有明确书面授权的 OCR 评测集，用于比较 StudyCore 题目导入流程对高中数学、物理、化学、英语材料的识别能力。

首轮只回答三个问题：

1. 页面正文、题号、选项和阅读顺序能否被正确提取？
2. 公式、上下标、离子电荷、反应箭头、单位、否定词等高风险符号能否被保真识别？
3. 人工修正 OCR 结果需要多少时间，哪些页面类型值得采用专用工具？

**禁止把规划页数写成已收集样本；禁止用 OCR 自己的输出作为 Gold；禁止在没有真实页面文件、SHA-256 和独立复核前计算准确率。**

## 2. 首轮样本配额（计划值）

建议 40 页，每科 10 页。每页只归属一个主学科，可有跨学科元素标签。每科按以下结构制作：

| 每科页数 | 页面类型 | 主要覆盖 |
|---:|---|---|
| 2 | 清晰正文/题干页 | 中文或英文段落、标点、数字、题号、选项 |
| 2 | 公式/符号密集页 | 分式、根式、上下标、负号、单位、向量/离子符号 |
| 2 | 表格/结构化页面 | 表格行列、条件列表、选项对齐、阅读顺序 |
| 2 | 图示/图文混排页 | 图题、图例、标注、图文关联、相邻题目边界 |
| 2 | 受控退化页 | 轻度倾斜、低对比、压缩或轻微模糊；不得使用无法可靠人工辨认的页面 |

四科重点：

- **数学**：分数线、根式、绝对值、括号、指数/下标、区间、不等号、向量与矩阵。必须专门覆盖负号与分数线混淆。
- **物理**：物理量符号、矢量箭头、单位、角度、坐标轴、受力图标注、上下标。图中箭头方向和文字标签分别标注。
- **化学**：元素符号大小写、化学式下标、离子电荷上标、可逆/单向反应箭头、反应条件、状态符号、电子转移。严禁将化学式误当普通单词处理。
- **英语**：大小写、撇号、引号、连字符、数字/日期、段落和题号、选项、短语填空。覆盖易混字符，但不使用真实考试或教材原文。

建议的跨科目风险标签：`minus`、`plus`、`equals`、`inequality`、`arrow`、`superscript`、`subscript`、`vector_arrow`、`ionic_charge`、`unit`、`decimal_point`、`negation`。标签必须来自页面真实存在的符号，不为凑配额而虚构。

## 3. 原创页面制作规则

每页由作者从空白开始撰写，不得改写或拼接商业教辅、学校试卷、题库网站或公开真题的题干/解析。可借鉴知识主题，不得复制其具体表达、数字组合、选项结构或配图。

每页至少包含：

- 1 个明确题目或任务；
- 可核对的标准文本；
- 该页计划覆盖的 3–8 个关键符号/结构（按实际页面调整）；
- 至少一个容易被 OCR 误读、但人工能明确判定的边界案例；
- 作者自检记录和内容答案核对记录。

图示使用自行绘制的几何图、坐标轴、受力箭头、实验装置示意或原创表格。图中所有对理解有意义的标签都要进入标注；纯装饰元素可忽略，但须在页面说明中注明。

不要通过刻意破坏图像到无法辨认来制造“困难样本”。退化处理必须可复现，并保留原始高质量版本；退化版本另存为衍生资产，记录变换方法、参数和父文件哈希。

## 4. 样本登记与来源门禁

每个来源先建立 `QUESTION_SOURCE_MANIFEST.schema.json` 对应的 manifest，再写入 `OCR_BENCHMARK_SAMPLE_REGISTER_TEMPLATE.csv`。CSV 的每一列必须有实际证据，不能用猜测填充。

至少核对：

- `sourceType=user_created` 或确切的其他来源类型；
- `rightsStatus` 与权限字段一致，逐项记录 view/storeLocal/transform/derive/sharePrivate/redistributePublic/commercialUse；
- `usageScopes` 覆盖本次实际用途；
- `evidence` 至少一条，指向可审计的文件或许可/授权证据；
- 原始文件 SHA-256、文件名、MIME、大小、revision 和页码；
- `personalDataReview` 不得为 unknown 或未复核状态；
- `allowStoreSample`、`storeApprovalRef`、`retentionUntil` 均按真实审批填写。

注意：`user_created` 只说明来源类别，不自动代表任何许可。若没有再分发授权，benchmark 结果可只发布聚合指标和错误类型，不公开原始页面、Gold 文本或可重建题目的截图。任何权限为 unknown 的样本不得进入评测。

## 5. Gold 标注作业流程

每一页都采用双人独立标注，不能由一人先标完再让另一人照抄。

1. **作者交付**：锁定源文件，计算 SHA-256，提供页面编号、学科、布局标签和来源 manifest；作者不得预填 OCR 输出。
2. **标注员 A**：只看原始页面，独立记录全部可见文本、公式/化学式、表格结构、图示标签、阅读顺序和归一化 bbox。
3. **标注员 B**：在看不到 A 结果的情况下独立完成同一页。
4. **差异比对**：按 segment、文本、公式、关键符号、bbox、阅读顺序逐项比较；差异不得由脚本自动“多数投票”决定。
5. **仲裁**：第三人查看原始页面和两份标注，决定最终值；无法辨认的内容标为争议并排除相关指标，不得猜测补齐。
6. **最终复核**：检查 schema、跨字段完整性、题目片段引用、隐私、答案正确性和源文件哈希。
7. **冻结**：只有 `review.status=verified` 且隐私状态已解决的样本才进入 Gold 集；任何修订都增加 annotation revision，不覆盖原始源文件。

标注员不得运行待测 OCR 工具后再制作 Gold。若工具辅助标注，必须在盲标完成后进行，并明确标记为工具辅助、人工逐项核验。

## 6. 标注字段与一致性规则

按 `OCR_GOLD_ANNOTATION.schema.json` 填写，不另造字段：

- `sourceFileSha256` 必须与样本登记表一致；
- `pageNumber` 从 1 开始；
- `segments` 按阅读顺序拆分；每个 segment 的 `segmentId` 唯一，`readingOrder` 唯一；
- `bbox` 使用页面宽高归一化坐标，范围为 0–1，且 x+width、y+height 不得越界；
- 正文放入 `text`，数学/化学表达式可同时保存可见文本和 `latex`；不能用 LaTeX 取代原始可见字符记录；
- 表格需保留行列关系，不可只串成一段文字；
- 图示标签和图中符号单独标注，必要时使用 `assetRef` / `altText`；
- `criticalTokens` 记录该 segment 实际包含的高风险符号类别；
- `questions[].segmentIds` 只能引用本页已存在的 segment；
- 无法确定的区域写入 `notes`，并在仲裁后决定是否排除。

当前 schema 不含逐 token 置信度或字符级 bbox；首轮不擅自扩展 schema。需要字符级分析时，使用独立评测脚本/旁路文件，并在报告中说明其版本。

## 7. 质量门槛与报告指标

每页进入 Gold 集前必须同时满足：

- 源文件和授权证据完整；
- 两份独立标注完成；
- 差异已仲裁，review 状态为 verified；
- bbox、readingOrder、segment 引用通过 validator；
- 题目/选项/公式/化学式答案经独立内容复核；
- 隐私复核通过；
- 文件 hash 与登记表一致。

报告至少分开给出：

1. 正文字符错误率（CER）/词错误率（WER），注明中文分词与英文 token 规则；
2. 公式/化学式精确匹配率和关键符号错误率；
3. 题号、选项、表格结构和阅读顺序正确率；
4. 图示标签召回/精确情况；
5. 每页人工修订时间、中位数和分布；
6. 按学科、页面类型、质量等级分层的失败案例；
7. 模型/工具版本、参数、硬件、运行环境和原始输出哈希。

不同指标不可随意合并成一个“准确率”。任何样本剔除都记录原因、时间和批准人，并同时报告剔除前后样本数。

## 8. 首轮冻结与退出条件

首轮冻结前，必须有：样本清单、源文件、manifest、两份独立标注、仲裁记录、最终 Gold JSON、验证日志和版本化 benchmark manifest。

以下情况必须暂停该样本：来源权利不清、授权范围不覆盖保存/转换、隐私待审、源文件损坏、关键内容无法辨认、标注分歧未解决。

首轮 40 页是筛选用小样本，不足以宣称适用于所有高中题目，也不能作为模型泛化能力的证明。正式扩大样本前，先依据失败类型重新估计分层配额。

## 9. 本文件状态

- [x] 建立四科配额与难点覆盖框架
- [x] 定义原创内容、来源权利和隐私门禁
- [x] 定义双人盲标、差异仲裁和冻结流程
- [x] 对齐现有 Gold JSON Schema 与 CSV 字段
- [ ] 编写并渲染实际原创样本页
- [ ] 建立 40 页来源登记和文件哈希
- [ ] 完成双人独立标注与仲裁
- [ ] 在合法 Gold 集冻结后运行 OCR benchmark

**本文件完成不代表 Q0-B 或 M5 已完成。**


## 10. Eight-page synthetic development fixture pack (2026-12-09)

A first runnable input pack has been authored under `docs/ocr-pilot-fixtures/`:
- 2 mathematics pages, 2 physics pages, 2 chemistry pages and 2 English pages.
- SVG source pages, SHA-256 manifest entries and schema-shaped annotation drafts.
- Coverage includes inequalities, sequence subscripts, vector notation, units, table reading order, ionic charges, reaction arrows/conditions, English contractions, punctuation, options and decimal points.

This is a **development fixture pack, not a Gold Set**:
- Every annotation is `exampleOnly=true` and `review.status=pending`.
- The independent reviewer is unassigned; no double-blind annotation or adjudication has occurred.
- Bounding boxes are approximate draft regions; they are not character-level ground truth.
- SVG rendering is not equivalent to camera/scanner OCR. Any future OCR run must record renderer, version, DPI, color mode and raster hash.
- No OCR engine has been run; no accuracy or performance result exists.

The GitHub Actions validator now verifies the eight source SHA-256 values, 2-per-subject balance, annotation JSON Schema, cross-field integrity, pending/example-only guard and exact visible-text alignment against the SVG assets. These checks validate fixture integrity only; they do not approve Gold status or source rights.

Next: independent human content review, second blind annotation, adjudication, and a documented internal-use/retention decision before promotion to any Gold Set.


## 11. Author-side fixture content QA

`docs/OCR_PILOT_CONTENT_QA.md` records arithmetic, physics, chemical equation balance, intended answers and OCR risk-token coverage for all eight synthetic pages. This is an author-side consistency check only. Independent subject-matter review, second blind annotation, adjudication and precise bbox review remain open.
