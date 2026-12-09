# M6-B 应用层提交命令设计与实现门禁

> Draft 0.4｜2026-12-09  
> 类型：设计与静态代码核对；不修改应用代码、Dexie schema 或 migration。  
> 对照：PR #27 head `9a1a37f3c0cbccb8351ad977cf8be58443114774`；M6-A4 集成基线 `14cb7c0a231bcd3b1c42187136e677a989f5eaad`；M6-A4 持久化补丁 PR #38 head `45355ccb83ab4502a2c332b7ce741e4beb862724`；M3 备份快照补丁 PR #37 head `a90678a7debf2807cc0dff4cf0a02a3f9cc43c67`；本文档 PR #32 前一 head `888ac8c7d2ca67c1a24a3c11b44deeaf72ac7e94`。

## 1. 本轮核对结论

已读取 `src/App.tsx` 与 `src/data/localDatabase.ts`。当前实现存在以下可直接从代码确认的事实：

1. `submitAnswer()` 在 `recordAttempt()` 完成前调用 `setGraded(true)`。这使 UI 的“已判分/不可再提交”状态先于数据库保存成功。
2. `recordAttempt()` 在一个 Dexie read-write transaction 中新增 Attempt，并更新 Mistake；单次调用内部具备原子性。
3. `AttemptRecord` 只有自增 `id`、`questionId`、`selectedAnswer`、`isCorrect`、`answeredAt`，没有稳定 `attemptId`、question revision 或评分规则版本。
4. `attempts` 表当前索引为 `++id, questionId, answeredAt, isCorrect`，没有按逻辑提交 ID 唯一约束。
5. `recordAttempt()` 每次调用都会 `add` 一条 Attempt；答错时无条件增加 `wrongCount`。相同逻辑提交再次调用会重复记录/计数。
6. 保存失败时 UI 显示“答案已判定，但本次记录未能保存”，但当前没有“重试保存同一提交”的操作状态；刷新后也没有可靠方式识别该待保存提交。

注意：第 2 点只证明单次事务原子性，不证明重复调用幂等；第 6 点只描述当前可见 UI/数据结构，不代表浏览器中绝无其他恢复途径。

## 2. 目标与非目标

目标：让一次用户提交成为一个可追踪、可重试、最多持久化一次的逻辑 Attempt，并确保 Attempt 与 Mistake 派生更新一致。

非目标：
- 本文件只定义 B0 设计，不在本次文档提交中修改应用代码、Dexie schema 或 migration；进入 B2 实施必须先批准并完成 schema migration 设计；
- 不引入 M4 云同步、账户或远端队列；
- 不提前启动 Q1 题库模型；
- 不实现填空/计算题评分或 M7 复习算法；
- 不把 React state 当作跨刷新持久化机制。

## 3. 建议的应用层命令边界

UI 不再直接拼装数据库副作用。建议建立独立的提交命令入口（名称仅为建议）：

```ts
type SubmitAttemptCommand = {
  attemptId: string;              // 首次提交前生成；所有重试必须复用
  questionId: string;
  questionRevision: string;       // 当前题目尚无此字段，需在迁移评审中解决
  rawResponse: unknown;           // 由题型适配器提供不可变快照
  grading: {
    status: "correct" | "incorrect" | "pending_review";
    feedbackCode: string;
    gradingRuleVersion: string;
  };
  submittedAt: number;
};

type PersistAttemptResult =
  | { status: "saved"; attemptId: string }
  | { status: "duplicate"; attemptId: string }
  | { status: "retryable_failure"; attemptId: string; reason: string }
  | { status: "conflict"; attemptId: string; reason: string };
```

这是应用层概念接口，不是要求照抄为数据库 schema。真实类型应与现有题型、评分结果和数据层接口对齐。

职责划分：
- 题型适配器：验证输入并生成原始响应快照；
- 纯评分核心：只计算结果，不读写数据库；
- SubmitAttemptCommand handler：固定 attemptId，协调判分结果与持久化；
- Attempt repository：在一个事务中执行幂等检查、Attempt 写入与 Mistake 更新；
- React UI：只展示 answering / submitting / graded_saved / graded_unpersisted 等状态，不直接承担幂等逻辑。

## 4. 持久化状态机

```text
answering
  └─ submit → submitting
       ├─ transaction committed → graded_saved
       ├─ transaction failed → graded_unpersisted
       └─ same attemptId already committed → graded_saved (duplicate result)
```

约束：
- 第一次提交前创建 attemptId；双击、重试和恢复均不得生成新 ID。
- 事务成功之前不得向用户显示“记录已保存”。
- 写入失败时保留原始响应、判分结果和 attemptId；重试只重试持久化，不重新判分。
- 同一 attemptId 携带不同 questionId、revision、响应或评分结果时返回 conflict，不覆盖原记录。
- Attempt 与 Mistake 的写入必须在同一事务内；幂等检查也必须处于同一 read-write transaction 内，避免并发竞态。
- 对同一 attemptId 的第二次请求返回第一次提交的持久化结果，不再增加 wrongCount 或 attempts。

## 5. 当前 schema 的阻断点与迁移门禁

当前 Attempt 表没有稳定提交 ID 和唯一索引。因此，仅靠改造 React 状态或给 `recordAttempt()` 增加一个可选参数，无法可靠实现跨刷新幂等。

候选实现方向（需要单独评审，不在本 PR 决定）：
- **优先方案：新增 `submissionCommands` 表，以 `attemptId` 为主键保存提交意图、不可变 payload、评分结果与状态；Attempt 同时保存 `attemptId` 并建立唯一索引，形成命令账本与结果记录的双重约束；
- 备选方案：只在 Attempt 记录中加入稳定 `attemptId` 并建立唯一索引。该方案能保证已落库 Attempt 去重，但刷新恢复所需的 pending payload 仍需独立持久化位置；
- 同时保存最小的 questionRevision 与 gradingRuleVersion；
- 评估原始响应的结构化存储边界；
- 评估旧记录兼容策略：历史 Attempt 缺少 attemptId/revision 时，不能伪造历史值，也不能静默重判；
- 明确 schema 升级失败/回滚时旧数据安全策略。

不得把现有 `syncQueue.idempotencyKey` 直接当作 Attempt 幂等账本：它属于同步队列语义，M4 仍暂停，复用会混淆本地作答记录与远端同步职责。

在以下门槛全部满足前，不实施 schema 变更：
1. PR #20/#22/#26/#27 的 M3 数据访问边界得到独立审查；
2. DeepSeek 独立审查 Dexie 迁移、事务、并发与历史数据兼容风险；
3. 单独 migration 设计明确版本号、索引、旧数据处理、失败回滚与测试；
4. 用户确认进入该迁移实施阶段。

## 6. 恢复能力分级

必须把“同页面重试”和“刷新后恢复”区分开：

- **L1 同页面重试**：React 内存保留同一 command，可实现，但关闭/刷新页面后会丢失。
- **L2 刷新后恢复**：必须有独立且可靠的持久化待处理记录。当前 attempts schema 不具备该能力；localStorage 只能作为候选草案，不能与 IndexedDB Attempt/Mistake 事务原子提交，也不能单独证明 exactly-once。
- **L3 浏览器崩溃/存储失败恢复**：需要明确浏览器存储保证、配额/隐私模式行为与故障测试；不能仅凭普通 E2E 通过宣称完成。

M6-B 的验收说明必须明确实现到了哪一级，不能把 L1 描述成“刷新恢复”。

## 7. 必需测试矩阵

| 场景 | 预期 |
|---|---|
| 首次正确提交 | 1 条 Attempt；correct 统计增加 1 |
| 首次错误提交 | 1 条 Attempt；wrongCount 按规则增加 1 |
| 同一 ID 顺序重复提交 | 仍只有 1 条逻辑 Attempt；错题不重复累计 |
| 同一 ID 并发提交 | 最多一条逻辑 Attempt；其他调用返回 duplicate |
| 同一 ID 不同 payload | 返回 conflict；原记录不被覆盖 |
| 不同 ID、同一题连续答错 | 两条 Attempt；wrongCount 增加 2 |
| Attempt 写入失败 | Mistake 不得单独更新 |
| Mistake 更新失败 | Attempt 不得单独保留 |
| 事务失败后同 ID 重试 | 最终只保存一次 |
| 题目 revision 变化 | 旧 Attempt 仍引用旧 revision，不按新答案重判 |
| 页面刷新 | 按声明的 L1/L2/L3 能力验证；不得超范围宣称 |
| 评分规则版本变化 | 历史 Attempt 保留原评分规则版本 |

建议使用 Dexie 可控失败注入或受控 transaction 测试验证事务回滚；仅 mock repository 的 happy path 不足以证明 IndexedDB 事务行为。

## 8. 推荐实施拆分

- **B0（当前）**：应用层命令契约、风险与测试矩阵；不改 schema。
- **B1**：M3 Repository 边界审查及迁移方案评审；单独 Draft PR。
- **B2**：经批准的最小 schema migration + 幂等 repository 实现；旧数据兼容测试。
- **B3**：React 提交状态机、同页面保存重试和明确的恢复提示。
- **B4**：刷新恢复能力（只有在 durable pending record 方案经评审后才实施）。
- **B5**：并发、事务故障、刷新恢复、移动端回归与验收。

B0 文档完成不代表 M6-B 已实现；M6-B 也不得在 M3 未验收时绕过 Repository/migration 门禁。

## 9. DeepSeek 独立审查需要回答的问题

1. 当前 Dexie 版本/表定义能否在不升级 schema 的情况下提供真正持久化幂等？请给出证据，不要仅提出内存 Map。
2. Attempt 与 Mistake 事务的失败注入测试应如何设计，才能证明两者不会部分提交？
3. 稳定 attemptId、questionRevision、gradingRuleVersion 的最小迁移是否会影响 PR #20/#22/#26/#27 的分支依赖？
4. 是否存在不复用 syncQueue 语义的安全刷新恢复方案？
5. 当前 UI 在保存失败后允许切题/退出的行为是否造成用户误以为记录已完成？应如何处理待保存状态？
6. 逐项指出本设计与实际代码不一致处，给出文件路径、行号和复现方式。



## 10. DeepSeek 审查反馈与代码证据复核（2026-12-09）

本节把 DeepSeek 报告中的风险判断与本次可读取的 PR 分支代码逐项对照。审查仍为只读；本次只更新设计文档，不修改应用代码、数据库 schema 或 migration。

### 10.1 已由代码确认：M6 UI 的提交状态早于持久化

在 M6-A4 集成 head `14cb7c0a231bcd3b1c42187136e677a989f5eaad`：

- `src/App.tsx` 的 `submitAnswer()` 先检查 `graded`，完成纯函数判分后先调用 `setGraded(true)`，随后才 `await recordAttempt(...)`（约 L108–L145）。
- `src/data/localDatabase.ts` 的 `recordAttempt()` 每次调用都会新增 Attempt，并在同一 Dexie read-write transaction 中更新 Mistake（约 L87–L116）。单次调用原子，不代表重复调用幂等。
- 保存失败后 UI 仅显示错误提示；当前没有同一逻辑提交的持久化重试状态。
- React state guard 不能代替同步提交锁或数据库幂等约束。快速重复事件是否能在具体设备上稳定复现，仍需受控测试；但当前持久化接口本身确实不具备去重能力。

结论：这是 M6-A2–A4 的真实验收阻塞项。修复至少要做到：同步阻止同一页面的并发提交；保存成功后才进入 `graded_saved`；保存失败保留同一 command 和 ID；底层持久化提供事务内幂等。单纯调整按钮 disabled 不足以解决跨刷新和并发幂等。

### 10.2 已由代码确认：M6-A1 已检查重复响应

在 `src/domain/grading.ts`（PR #33 head `d7061f72ff9ccdcd24eed2a7f95733bfcc08899c`）：

- `hasDuplicates(response)` 在集合比较前执行，重复响应返回 `invalid_response / duplicate_response_id`（约 L127–L128）。
- 测试 `src/domain/grading.test.ts` 已覆盖重复提交选项 ID 和空响应。

因此，“评分核心可能把重复多选项静默折叠后判对”的风险不是当前已证实缺陷。后续可补充更多输入畸形测试，但不应把它列为已发生的 Major 问题。

### 10.3 已由代码确认：M6-A4 显式按语义映射，不按 A/B 或顺序猜测

在 `src/domain/grading.ts`（PR #36 head `14cb7c0a231bcd3b1c42187136e677a989f5eaad`）：

- `normalizeTrueFalseToken()` 只接受去除首尾空格后的 `true/false/正确/错误/对/错/是/否`。
- 选项 ID 唯一性、content 类型、映射后必须同时包含 true 与 false、答案 ID 合法性、响应恰好一个合法 ID，均在调用评分核心前校验。
- `tokenById` 将选项 ID 映射到稳定 domain token；选项顺序不参与语义判断。
- 测试覆盖顺序反转、A/B 标签不构成语义、标点不被自动忽略、空响应与未知 ID。

DeepSeek 提出的“两个选项映射到相同 token”和“响应含两个 ID”目前属于测试补强建议：实现分别通过 `new Set(mapped).size !== 2` 与 `response.length !== 1` 拒绝，不是已发现的判分绕过。当前 `demoQuestions.ts` 只有两道单选题，没有内置判断题；这不能替代对用户历史 IndexedDB 题目数据的兼容性扫描。

### 10.4 幂等与刷新恢复必须作为两个独立问题设计

仅在 Attempt 上增加唯一 `attemptId` 可以阻止同一逻辑 Attempt 重复落库，但它本身不保存尚未完成的提交 payload，因此不能单独解决刷新恢复。

推荐方案 B（本文件更新后的优先方案）：

1. 新增 `submissionCommands` 表，`attemptId` 为主键；保存 payload 摘要/不可变响应、questionId、questionRevision、gradingRuleVersion、评分结果、提交时间与状态。
2. 第一步将 pending command 持久化；若相同 ID 已存在，必须比较不可变 payload，相同则复用，不同则返回 conflict。
3. 第二步在同一个 Dexie read-write transaction 中重新读取 command 状态，并原子完成 Attempt 写入、Mistake 派生更新、command 状态转为 committed。已 committed 的命令直接返回 duplicate，不重复累计。
4. Attempt 增加 `attemptId` 并建立唯一索引作为防御性约束；历史 Attempt 缺少 ID 时保留为空，不伪造历史提交 ID。
5. 启动恢复只扫描 pending command；重试只执行持久化，不重新判分。对未知 schema/评分版本的命令必须保留并提示人工处理，不得静默丢弃或按新规则重判。
6. 命令表和 Attempt/Mistake 的事务方法放在数据层 Repository/Command Repository 内；React UI 不直接操作 Dexie 表。

这是一种两阶段本地持久化协议：pending command 先独立落库；finalization transaction 再原子写 Attempt、Mistake 和 committed 状态。若 finalization 失败，第一阶段的 pending command 仍可恢复。必须通过事务失败注入、重复并发、刷新重启和 payload conflict 测试验证。

### 10.5 DeepSeek 报告中需要降级为“未验证/建议”的事项

- M6-A1 重复多选项可能被 Set 静默去重：现有核心代码已在排序比较前显式拒绝重复 response，故不成立为当前缺陷。
- M6-A4 两选项映射相同、响应含两个元素：代码已有拒绝逻辑，缺的是专门测试，不是已证实的逻辑错误。
- 现有内置题库中存在旧判断题标签不兼容：当前 demo seed 没有判断题；用户既有 IndexedDB 数据仍需扫描，不能断言已发生。
- `gradingRuleVersion` 未进入 Attempt：这是当前 schema 的真实追溯缺口，纳入 B2 migration。
- UI 竞态：状态先于持久化成功是已确认事实；具体设备上重复点击的复现频率需 E2E/Android 实测，不能只凭代码推断发生频率。

### 10.6 本轮验收边界

- 本文档更新不代表 M6-B 已实现。
- 不执行 schema migration，直到 M3 Repository/迁移边界审查通过、DeepSeek 完成只读审查、迁移方案与回滚测试明确、用户确认实施。
- 不因纯函数评分核心通过而放行 M6-A2–A4 的持久化生命周期。
- 不把 CI 通过、静态读取或本次审查当成 Android 真机验收。


## 11. 后续补丁的能力边界（2026-12-09）

在 Draft 0.2 之后，已建立两个独立整改 PR。它们改善了局部问题，但不能替代 B2 的持久化命令账本和 schema migration。

### 11.1 M3 备份快照补丁 PR #37（2026-12-09 更新）

- 分支：`fix/m3-consistent-backup-snapshot`
- 最新 head：`b7511c626e355b11e301294db95bc5b005535a86`
- base：PR #26 head `987dea2f805f0064fa75bb50117a1d2fb1d5a524`
- `readLocalBackupSnapshot()` 将 questions、attempts、mistakes、studyTasks、syncQueue、knowledgeNodes 六张本地表放入同一个 Dexie readonly transaction。
- 测试既验证六张表同一事务读取，也加入行为级并发回归：快照开始后排队执行覆盖六张表的写事务，断言快照看到完整的写入前状态，数据库最终看到完整的写入后状态，不出现混合版本。
- CI run #215（`48305283047`）：Vitest 7 files / 41 tests、TypeScript/Vite Build、Playwright 17 tests 通过。
- CodeQL run #197（`48305283067`）通过。

该补丁是 M3 数据一致性整改，增强了快照行为证据，但不代表整个 M3 已通过验收，也不自动满足 M6-B 的 Repository/migration 门禁。PR #37 仍为 Open/Draft/unmerged。

### 11.2 M6-A 提交生命周期补丁 PR #38

- 分支：`fix/m6-submit-persistence-guard`
- head：`45355ccb83ab4502a2c332b7ce741e4beb862724`
- base：PR #36 head `14cb7c0a231bcd3b1c42187136e677a989f5eaad`
- 使用 `useRef` 同步锁阻止同一页面实例的重复提交事件；提交期间禁用选项、提交按钮、底部退出按钮和顶部返回按钮。
- 只有 `recordAttempt()` 成功返回后才显示已判分；若保存 promise 报错，保持当前题目和选项，允许用户在同一页面重试。
- 增加 Playwright 测试，连续派发两次提交事件并检查该题只出现一条 Attempt。
- 新增数据层事务回滚测试：Mistake 写入失败时，已尝试写入的 Attempt 回滚，原 Mistake 状态保持不变。
- CI #216：8 files / 63 tests、TypeScript/Vite Build、Playwright 23 tests 全部通过；CodeQL #198 通过。

**必须明确的限制：**
- PR #38 没有创建稳定 `attemptId`，重试时仍会再次调用现有 `recordAttempt()`。新增的事务回滚测试验证单次 recordAttempt 的 Attempt/Mistake 原子性，但不证明重复命令幂等。
- 没有持久化 pending command、唯一约束或跨标签页互斥。
- 页面刷新/关闭后没有待提交 payload 的恢复能力。
- 若发生“数据库已提交但调用方未能确认成功”这类结果不确定情况，内存锁不能证明重试不会重复写入。
- 因此 PR #38 是同页面交互和保存状态的 L1 改善，不是 exactly-once，也不能替代 B2/B4。

### 11.3 更新后的 M6-A 验收判断

PR #38 解决了“UI 在保存成功前显示已判分”以及同页面快速重复事件的主要交互风险，但 M6-A2–A4 的完整持久化验收仍被以下事项阻断：

1. 持久化稳定 attemptId 和唯一约束；
2. Attempt 与 Mistake 派生更新的事务失败注入测试；
3. 同一 attemptId 顺序/并发重复提交与 payload conflict 测试；
4. 保存结果不确定时的安全恢复；
5. 明确的旧 Attempt 兼容和 schema migration 方案；
6. DeepSeek 对最新代码与 B2 migration 的独立只读审查。

当前 PR #37/#38 均为 Open/Draft/unmerged。最新对应 head 的 GitHub Actions CI 与 CodeQL 均通过；这不等于 Android 真机验收，也不等于 M3/M6 全部验收通过。


### PR #37 的测试边界补充（已由行为级测试加强）

最新 head `b7511c626e355b11e301294db95bc5b005535a86` 已加入受控并发写入回归，不再只是验证事务调用形状。测试验证单个只读快照返回完整的写入前六表状态，写事务完成后数据库呈现完整写入后状态。CI #215 / CodeQL #197 通过。该测试增强了本地快照一致性证据，但不替代跨浏览器/Android 真机存储行为验收，也不证明所有导出、恢复路径均无竞态。

## 12. B1 Repository / Command Repository 实施契约草案（Draft 0.4）

本节将 B0 抽象职责细化为可评审的数据层契约；仍不修改应用代码、Dexie schema 或 migration。

### 12.1 数据层边界

UI 只调用 SubmissionCommandService，不直接访问 Dexie 表。服务提供三个入口：
- prepare(payload, attemptId)：保存不可变提交意图；返回 created、existing_same_payload 或 payload_conflict。
- commit(attemptId)：原子完成 Attempt、Mistake 与命令状态；返回 committed、duplicate、not_found 或 payload_conflict。
- recoverPending()：列出仍为 pending 的命令，供启动恢复和用户重试共用。

SubmissionPayload 至少包含 questionId、questionRevision、response 快照、gradingRuleVersion、gradingResult、submittedAt。SubmissionCommand 额外包含 attemptId、payloadVersion 和 state（pending/committed）。这些是设计类型，不是当前已存在的 API。

### 12.2 候选表与索引

- submissionCommands：以 attemptId 为主键，保存不可变 payload、payloadVersion、状态与时间信息。
- attempts：保留现有自增主键；新增可选 attemptId，并建立唯一索引 &attemptId；历史记录不伪造 ID。
- Attempt 同时保存 questionRevision、gradingRuleVersion 和必要的响应/评分快照。

当前题目模型尚无稳定 revision 字段，B2 必须决定显式 revision 或不可变题目快照摘要。旧 Attempt 缺失的新字段保持缺失，不得静默重判或伪造历史值。Dexie 对缺失索引键的处理必须用真实旧数据夹具验证。

### 12.3 两阶段事务协议

阶段 A：持久化意图
1. 评分核心只运行一次，生成不可变 SubmissionPayload。
2. Command Repository 对 submissionCommands 执行 add，state=pending。
3. 若 attemptId 主键冲突，读取已有命令并比较完整不可变 payload；相同则复用，不同则 conflict。
4. 只有阶段 A 成功后，才能承诺刷新后可恢复该 pending command。

阶段 B：原子最终提交
在一个 Dexie rw transaction 中同时包含 submissionCommands、attempts、mistakes：
1. 重新读取 command；不存在则 not_found，payload 不匹配则 conflict。
2. 若已 committed，直接返回 duplicate，不再写 Attempt/Mistake。
3. 使用命令中固定的 payload 写入 Attempt（attemptId 唯一）。
4. 按现有规则更新或创建 Mistake。
5. 将 command.state 更新为 committed。
6. 任一步骤失败，阶段 B 整体回滚；阶段 A 的 pending command 保留。

同一 attemptId 的并发 commit 必须由 IndexedDB 对重叠 object stores 的 read-write transaction 串行化，并由 Attempt 唯一索引做第二层防御。必须用真实 Dexie/fake-indexeddb 测试验证，不能依赖内存 mutex。

### 12.4 故障恢复语义

- 阶段 A 失败：没有 durable pending 记录，UI 必须说明本次提交尚未进入可恢复队列。
- 阶段 A 成功、阶段 B 失败：保留 pending，重试只执行 commit，不重新评分。
- 阶段 B 已提交但调用方未收到结果：重试读取 committed 并返回 duplicate，不重复累计。
- 应用启动扫描 pending；自动恢复和用户主动重试调用同一个 commit 入口。
- 未知 payloadVersion 或 gradingRuleVersion 的命令必须保留并提示处理，不得丢弃或按当前规则重判。
- 用户清除站点数据、设备存储损坏不属于应用可保证恢复范围，不能承诺绝对不丢失。

### 12.5 B2 验收测试

1. 同 ID、同 payload 重复 prepare：复用命令。
2. 同 ID、不同 payload：conflict，原记录不变。
3. 两个并发 commit：恰好一条 Attempt，Mistake 只更新一次。
4. Attempt 写入后、Mistake 更新前注入失败：三表回滚，command 仍 pending。
5. Mistake 更新后、command committed 更新前注入失败：三表回滚，command 仍 pending。
6. commit 成功但模拟调用方丢失响应：再次 commit 返回 duplicate。
7. 重建 service 后扫描 pending 并恢复，不重新评分。
8. 历史 Attempt 无 attemptId：迁移后仍可读取、编辑和导出。
9. 未知 payloadVersion/gradingRuleVersion：保留并阻止自动重判。
10. 同题不同 attemptId 连续答错：按真实独立作答次数更新统计。
11. Dexie schema upgrade 在完整历史 v2 fixture 上执行，验证旧表、索引、备份与恢复。
12. schema upgrade 中断/失败：验证 versionchange 原子性与应用启动后的恢复行为。

### 12.6 本节状态

这是 B1 设计契约草案，不是实现承诺。PR #32 不更改 schema、migration 或 App 代码。B2 前仍须完成 M3 Repository 只读审查、DeepSeek 独立审查和用户授权。PR #37 的快照事务测试仍需行为级补强；PR #38 的 L1 页面内保护不替代本节持久化协议。
