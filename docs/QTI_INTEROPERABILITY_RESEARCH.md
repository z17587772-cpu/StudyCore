# QTI 3.0 / 3.0.1 互操作性研究与 StudyCore 映射建议

> Draft 0.1｜2026-12-09  
> 阶段：M5 / Q0 研究；不是 Q1 内部数据模型，也不是已实现的导入/导出器。  
> 目的：确定 StudyCore 如何借鉴并交换 QTI 题目，而不让外部 XML 标准绑架内部题库结构。

## 1. 结论摘要

**建议把 QTI 3.0.1 作为优先研究的交换格式，而不是 StudyCore 的内部数据库 schema。**

依据官方资料：
- 1EdTech 将 QTI 定义为在题目/试卷编辑工具、题库、组卷工具、学习平台、考试交付系统和评分分析系统之间交换题目、测试与结果数据的规范。
- QTI 3.0 将 Assessment、Section、Item 组织成层次结构，并支持 metadata、usage data 和 results reporting。
- QTI 3.0.1 的 Assessment/Section/Item 信息模型和 XML Binding 文档于 2024-09-01 发布。
- 1EdTech 说明其标准可免费下载和使用；声称产品符合标准或使用认证标识，则需要满足相应会员与认证要求。不要把“标准可使用”误写成“StudyCore 已认证”。

**建议决策：**
1. 内部仍使用 StudyCore 自己的版本化 Question / Source / Review / Lineage 领域模型（具体字段等 M3 验收后进入 Q1）。
2. QTI 作为导入/导出边界适配器，先覆盖常见题型和基础评分逻辑。
3. 对无法无损映射的交互、响应处理或媒体，保留原始 QTI XML/资源包和映射警告，不得静默丢弃。
4. 先做只读解析与 round-trip 评估，再考虑写入题库；导入结果始终是 Draft。
5. 未完成版权/来源审核的 QTI 包，不得因为格式标准化而自动进入正式题库。

## 2. 官方规范与状态

| 资料 | 版本/日期 | 用途 |
|---|---|---|
| [QTI Specification Documents](https://www.1edtech.org/standards/qti/index) | QTI 3.0 文档目录 | 规范入口 |
| [QTI 3.0.1 Assessment, Section and Item Information Model](https://www.imsglobal.org/sites/default/files/spec/qti/v3/info/imsqti_asi_v3p0p1_infomodel_v1p0.html) | 2024-09-01 | Item/Test 层级和信息模型 |
| [QTI 3.0.1 XML Binding](https://www.imsglobal.org/sites/default/files/spec/qti/v3/bind/imsqti_asi_v3p0p1_xsdbind_v1p0.html) | 2024-09-01 | XML 结构与绑定 |
| [QTI 3.0 Best Practices & Implementation Guide](https://www.imsglobal.org/spec/qti/v3p0/impl/) | 3.0.1，2024-10-01 | 实现与互操作建议 |
| [QTI 3.0 Beginner's Guide](https://www.imsglobal.org/spec/qti/v3p0/guide/) | 3.0 Final，2022-05-01 | 入门与概念 |
| [1EdTech Standards](https://www.1edtech.org/specifications) | 标准总览 | 免费使用与认证边界 |

QTI 3 的核心交换对象包括：
- **Assessment**：一份测验/考试及其结构；
- **Section**：试卷分区，可嵌套组织；
- **Item**：单道题目及其呈现、响应和评分规则；
- **Metadata / Usage Data / Results Reporting**：描述、使用统计和作答结果等相关数据。

StudyCore 首期只需实现对题目内容和常见测验结构的有限支持；不应宣称实现全部 QTI 3.0.1。

## 3. StudyCore 首期题型映射

以下是候选映射，需在 Q1/Q2 设计评审后固化；不能视为已实现能力。

| StudyCore 目标类型 | QTI 常见交互/结构 | 首期处理建议 | 风险 |
|---|---|---|---|
| 单项选择 | choice interaction，单一正确响应 | 优先支持 | 选项顺序、responseIdentifier、score mapping |
| 多项选择 | choice interaction，multiple cardinality | 优先支持但独立验收 | 部分得分、全对/漏选/错选规则 |
| 判断 | choice interaction 的二选一配置 | 映射为单选语义 | True/False 文本与本地化 |
| 填空 | text entry interaction | 限定简单文本/数值输入 | 容差、单位、大小写、多个空 |
| 简答/解答 | extended text interaction | 首期只导入题干和评分说明 | 自动评分不可直接等价 |
| 配对 | match interaction | 后续支持 | 配对约束与部分评分 |
| 排序 | order interaction | 后续支持 | 排序唯一性与部分评分 |
| 图形/热点/拖放 | graphic / hotspot / portable custom interactions | 暂不保证可执行；保留资源和原始 XML | 交互语义、可访问性、执行沙箱 |
| 题组/材料题 | stimulus 与 Section/Item 组织 | 保留共享材料关系 | 材料与子题的引用关系 |

**关键原则：** 题型名称相同不代表评分语义相同。尤其多选题的部分得分、负分、选项顺序、填空容差和多空组合，必须以原始 responseProcessing / outcome 规则为准。无法表达时，显示“评分规则未映射”，不要猜。

## 4. 映射边界与保真策略

### 4.1 内容
- 题干、选项、反馈和材料文本：解析为受控富文本片段。
- MathML / LaTeX：保留原始片段并记录转换来源；不能假设任意 MathML 可无损转成 LaTeX。
- 图片、音频、视频：保存包内资源路径、媒体类型、哈希和引用关系；禁止信任外部任意 URL 自动下载。
- 表格与复杂布局：尽量保留结构；超出支持范围时提供原包预览或人工审核。

### 4.2 响应与评分
- responseDeclaration：记录响应变量类型、基数和基数约束。
- outcomeDeclaration：记录得分/反馈等输出声明。
- responseProcessing：首期仅识别已支持的有限规则；未知规则保留原始 XML 并标记 unsupported。
- 映射不确定或不完整时，不生成可自动判分的本地题目。
- 对简答、证明、开放式解题，导入题干不等于导入可靠的自动评分器。

### 4.3 题目谱系
- 保存 source package hash、manifest、item identifier、原始 XML、资源清单和导入工具版本。
- 每个 StudyCore 题目记录源 QTI item identifier 与来源记录关联。
- 再次导入同一包时以 source package hash + item identifier 做幂等候选，不直接覆盖已审核题目。
- 对相同 item identifier 但内容变化的包，生成版本/冲突候选并要求人工处理。

## 5. 安全与导入防护

QTI 包本质上可能包含 XML、媒体资源和自定义交互。导入器未来至少需要：
- 拒绝或安全处理 XML 外部实体（XXE），禁止解析器访问本地文件或网络实体；
- 限制 ZIP 解压路径，拒绝目录穿越、绝对路径和符号链接逃逸；
- 限制压缩包总大小、单文件大小、文件数量、嵌套层数和解压后总量，防止 ZIP bomb；
- 校验 MIME、扩展名与实际文件内容，不执行包内脚本；
- 不自动加载远程媒体或外部资源；
- 自定义交互只作为不可信内容隔离展示，首期不执行任意代码；
- 导入过程记录失败原因，不把部分解析成功当作完整成功。

这些是未来 Q2 导入器的安全验收要求，不代表当前已有实现。

## 6. 兼容性分级

建议未来按以下等级报告支持范围：

- **Level A — 识别与保留**：能读取包结构、来源、题目 ID 和资源清单；未知元素不丢弃，原包可下载/复查。
- **Level B — 内容呈现**：能呈现已支持题型的题干、选项、公式和媒体。
- **Level C — 响应与评分**：能正确解释支持范围内的响应变量和评分规则，并通过官方/自建测试集。
- **Level D — 往返保真**：导入再导出后，支持范围内语义一致，未知扩展仍被保留。

不应只因 XML 能解析就宣称 QTI 兼容；报告必须注明版本、支持题型、评分限制和未支持元素。

## 7. 验收测试建议

未来 Q2/QTI adapter 测试集至少覆盖：
- 单选、多选（全对/部分分/错误选项）、判断、简单填空；
- 多空、数值容差、单位、大小写敏感规则；
- 图片、音频、表格、MathML、复杂公式；
- Section 嵌套、共享 stimulus、题组；
- 未知 interaction、未知 responseProcessing；
- 缺失资源、重复 item identifier、内容变化；
- 恶意 XML 外部实体、ZIP 路径穿越、超大压缩包；
- 导入失败后重试、幂等和原题不被覆盖；
- 导入→导出→再导入的语义回归。

所有 fixture 必须原创或明确授权；不得把商业 QTI 题包作为未授权测试数据。

## 8. 分阶段建议

1. Q0（现在）：完成格式研究、映射矩阵、安全要求与测试计划。
2. M3 正式验收后：Q1 确定内部 Question/Source/Review/Lineage 模型。
3. Q2：先做 JSON/CSV/手动结构化导入，再做 QTI Level A/B 的只读导入。
4. QTI Level C/D：待评分引擎和导出需求明确后再实施。
5. 不将 QTI 作为内部数据库 schema，不将未支持的 QTI 内容静默降级。

## 9. 尚未解决的问题

- StudyCore 首期是否只支持 QTI 3.0.1，是否需要兼容 2.2：建议先 3.0.1，收到真实授权样本后再决定。
- 是否需要导出 QTI：建议等 Q1/Q2 导入模型稳定后再决定。
- 自定义交互是否执行：首期明确不执行任意外部代码。
- QTI 的某些内容/资源是否有独立权利限制：必须检查包内内容许可，标准格式本身不授予内容版权。
