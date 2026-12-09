# M6 答题引擎实施任务分解

> Draft 0.1｜2026-12-09  
> 关联：PR #32、`M6_ANSWER_ENGINE_CONTRACT.md`、V2.0 总计划。  
> 本文件把行为契约拆成可审查的开发工作包；不等于代码已经实现。

## 1. 执行原则与依赖

- 以纯函数和单元测试先行；判分逻辑不得依赖 React、Dexie 或浏览器 API。
- M6 代码工作分支必须从最新 M3 整改分支创建，保留当前 stacked PR 依赖；不得从仅含文档的 PR #32 分支创建运行时代码 PR。
- 当前 M3 整改基线：`feature/m3-fix-mj1-state-isolation`。开工前再次读取其最新 SHA 和 PR #27 状态，禁止基于过期 SHA 写入。
- M6-A 可在不修改数据库 schema、不增加 Dexie migration 的前提下先行；Attempt 持久化整合（M6-B）必须单独审查其与 M3 Repository API 的边界。
- M4 云同步、M7 FSRS、M9 AI 评分均不属于本工作包。
- 所有代码 PR 独立 Draft，附测试矩阵、CI/CodeQL 和人工复核证据；未经用户授权不合并。

## 2. M6-A：客观题评分核心（首个可实施切片）

### 范围

新增纯函数评分 API，首版只覆盖单选、多选、判断。保留现有 UI 行为，先不接入提交/持久化流程。

建议结果采用显式判分状态，而非仅返回 boolean：

- `graded`：题目规则有效，结果为 correct / incorrect；
- `invalid_question`：题目配置无效，不能归咎于用户；
- `unsupported`：题型尚未实现自动评分，交由后续阶段。

建议最小输出：status、isCorrect（仅 graded 时）、feedbackCode、gradingRuleVersion。不得把 schema 设计直接当作 Dexie 表结构。

### 必须覆盖的规则

- 单选：恰好一个正确答案；正确答案和用户答案必须引用已定义 optionId；提交必须恰好一个有效 optionId。
- 多选：集合精确匹配；顺序无关；重复 optionId、未知 optionId、空提交按明确错误码处理；首版不提供部分分。
- 判断：内部值统一；不得用本地化显示文案参与判分。
- 任一题型：重复的选项 ID、重复答案 ID、缺失正确答案、答案引用不存在选项、错误的选项数量都应视为 invalid_question。
- 未实现题型不得抛出无法区分的通用异常，也不得自动返回 incorrect。

### 测试矩阵

| 类别 | 必测案例 |
|---|---|
| 单选 | 正确、错误、空答案、多答案、未知选项 ID、重复选项 ID |
| 多选 | 完全匹配、漏选、错选、顺序不同、空答案、重复答案、未知 ID |
| 判断 | true/false 正反例、错误类型值 |
| 题目配置 | 选项 ID 重复、正确答案重复、正确答案不存在、单选答案数错误 |
| 安全默认 | 填空/题组/计算题返回 unsupported，不抛出误导性错误 |
| 确定性 | 相同输入多次执行得到相同结果；不修改输入对象或数组 |

### 验收标准

- API 与 React/Dexie 解耦；
- 单元测试覆盖所有上述边界；
- TypeScript 严格构建通过；
- 原有练习 UI 的行为不变；
- 不新增数据库字段、表或 migration；
- 不声称 M6-B 或完整 M6 已完成。

## 3. M6-B：Attempt 生命周期与持久化

前置：M3 Repository API 和事务边界经过独立 review；不以当前组件内的临时 state 作为持久化事实。

工作项：

1. 定义 Attempt 应用层命令/结果接口，与 Dexie 具体表结构隔离。
2. 在提交开始前生成稳定 attemptId；重复提交沿用同一 ID。
3. 分离“评分完成”和“记录保存成功”两个状态。
4. 确保 Attempt 与 attempts/correct/mistakes 派生计数在同一事务内更新，或由可重建的单一事实源计算。
5. 对事务失败提供同 ID 重试，不重新评分、不重复累计。
6. 刷新恢复时能够识别未保存结果并提供恢复操作。
7. 保留 questionRevision 和评分规则版本；不静默重判历史记录。

验收重点：双击、并发提交、事务中途失败、刷新后重试、重复 attemptId、题目版本变化。

## 4. M6-C：填空题规则

先实现显式配置的确定性文本规则：trim、空白折叠、大小写处理、多个可接受答案。每种规范化规则均须由题目配置启用并记录版本。

数值填空需明确单位、精度、绝对/相对容差和有效数字规则；单位换算在独立评审前不默认开启。

数学表达式、化学方程式不得依靠字符串相等或未经证明的字符串替换判分；无可靠比较器时转人工复核。

## 5. M6-D：题组、计算题与人工评分

- 子题有独立 ID、顺序和评分状态；
- 父级不重复累计子题得分；
- rubric 明确每个评分点、分值和扣分边界；
- 人工评分未完成时保持 pending_review；
- 保留评分者、评分时间、规则版本和修改理由；
- 任何部分分策略必须先有产品决策和完整测试。

## 6. M6-E：答题体验与可访问性

- 单选/多选/判断/填空控件支持键盘和屏幕阅读器；
- 移动端软键盘、滚动、窄屏和安全区布局；
- 长题干、图片、表格、LaTeX 公式和化学式展示；
- 提交锁、加载、判分、待复核、保存失败等状态清晰可见；
- 解析展开、切换题目和重新渲染不得触发再次判分。

## 7. 推荐 PR 拆分

| PR | 内容 | 基线 | 退出条件 |
|---|---|---|---|
| M6-A1 | 客观题纯函数评分 API + 单元测试 | 最新 M3 整改分支 | 纯函数测试与 build 通过 |
| M6-A2 | 现有 UI 适配评分结果（如有必要） | M6-A1 | 现有单选/判断流程无回归 |
| M6-B1 | Attempt 应用层命令与幂等测试 | M6-A2 + M3 Repository review | 不重复累计、失败可恢复 |
| M6-C1 | 显式文本填空规则 | M6-B1 | 规范化边界测试完整 |
| M6-D1 | 题组/人工评分数据流 | 产品决策完成后 | 子题与总分一致 |
| M6-E1 | 移动端完整答题体验 | 相应题型已实现 | 真机验收通过 |

PR #32 继续作为行为契约文档 PR；本任务表可作为后续代码 PR 的验收基准，不要把文档 PR 改成运行时代码 PR。

## 8. 开工前的未决事项

M6-A 不受以下事项阻塞；M6-B 以后需要明确：

- 首版是否只支持正确/错误，部分分留到后续；
- Attempt 是否引用不可变 questionRevision，或保存题目快照；
- 历史作答记录保存原始输入的范围与保留期限；
- 是否由单一事实源计算统计，避免派生计数事务不一致；
- 人工评分的角色与审计字段。

在未决事项没有正式决策前，采用最保守规则，不推断用户答案、不自动给部分分、不引入 AI 评分。

## 9. 进度核对

- [x] 对照现有 `Question` 类型、`gradeQuestion` 和练习 UI 核实现状
- [x] 拆分 M6-A 至 M6-E
- [x] 明确 M6-A 可先行且不依赖 Q1 migration
- [x] 定义代码 PR 基线和验收条件
- [x] 创建独立 M6-A1 代码分支与 Draft PR（PR #33）
- [x] 实现评分 API 和单元测试（M6-A1，后续 A2/A3/A4 分片接入）
- [ ] 独立 review 与 CI/CodeQL（自动化已通过，人工独立 review 仍待完成）
- [ ] 完成 M6-B 依赖评审后再实现 Attempt 持久化

**当前完成的是实施拆解，不是答题引擎实现。**


## 10. 实施进度（2026-12-09）

| 切片 | 代码 PR | 当前状态 | 已验证内容 |
|---|---|---|---|
| M6-A1 | [#33](https://github.com/z17587772-cpu/StudyCore/pull/33) | Draft，CI/CodeQL push checks 通过 | 单选/多选/判断纯函数评分；无部分分；无 DB 改动 |
| M6-A2 | [#34](https://github.com/z17587772-cpu/StudyCore/pull/34) | Draft，CI/CodeQL push checks 通过 | 单选接入练习 UI；无效题目不写入 Attempt |
| M6-A3 | [#35](https://github.com/z17587772-cpu/StudyCore/pull/35) | Draft，CI/CodeQL push checks 通过 | 多选交互与端到端回归通过；无 DB 改动 |
| M6-A4 | [#36](https://github.com/z17587772-cpu/StudyCore/pull/36) | Draft，CI/CodeQL push checks 通过 | 判断题旧 option-ID 安全映射到 true/false；歧义 fail closed |

边界说明：
- PR #34 单独看仍沿用旧判断题 option-ID 语义；PR #36 已在其上新增显式语义映射到稳定 `true` / `false` token。含糊内容 fail closed，不按 A/B 或顺序猜测。
- PR #35 将多选提交路由到 M6-A1 纯函数评分器，按正确选项集合精确匹配，不提供部分分。
- A1/A2/A3/A4 都没有修改 Dexie schema、migration 或 Attempt 持久化结构。
- CI 成功只说明自动化检查通过，不替代独立代码审查与 Android 真机验收。

### M6-A3 验证补记

- 最新 head：`6d60c0f9f4ffd7a1538b6ed017bc277cd8885fad`
- CI [48277122355](https://github.com/z17587772-cpu/StudyCore/actions/runs/48277122355)：success。
- CodeQL [48277122410](https://github.com/z17587772-cpu/StudyCore/actions/runs/48277122410)：success。
- Playwright 覆盖多选 UI 多项选择、提交与正确反馈；纯函数测试覆盖顺序无关和漏选不部分给分。

### M6-A4 验证补记

- 最新 head：`14cb7c0a231bcd3b1c42187136e677a989f5eaad`
- CI [48279137073](https://github.com/z17587772-cpu/StudyCore/actions/runs/48279137073)：success（Vitest、build、Playwright E2E）。
- CodeQL [48279137088](https://github.com/z17587772-cpu/StudyCore/actions/runs/48279137088)：success。
- 补充覆盖：选项顺序反转仍按明确语义判分；“是/否”映射；带标点的模糊内容拒绝判分。
- 判断题映射只接受明确语义内容，不按选项位置猜测；无效配置不记录 Attempt。
- 仍未修改 Dexie schema、migration 或 Attempt 持久化结构；PR #36 保持 Draft。

## 11. M6-B 前置静态审查

新增 [M6-B Attempt 持久化缺口审查](./M6B_ATTEMPT_PERSISTENCE_GAP_AUDIT.md)。审查当前 M3 基线发现：

- 现有 `recordAttempt` 在同一事务中新增 Attempt 并更新 Mistake，具备单次调用原子性；但没有 attemptId，因此重复调用不幂等。
- Attempt 只保存 questionId、option ID、正误和时间，缺少题目 revision、评分规则版本与文本原始作答。
- UI 在数据库保存前已切换为 graded；保存失败没有同一逻辑 Attempt 的重试状态。
- 当前数据层直接使用 Dexie 表/函数，M6-B 需要先设计应用层命令边界。

这是一份静态代码审查，不是 M3 正式验收；未修改代码、数据库或 migration。M6-B 进入实现前仍需 M3 独立 review 与事务方案确认。
