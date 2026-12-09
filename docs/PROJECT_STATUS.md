# StudyCore 项目状态

> 最后更新：2026-12-09（题库 Q0 扩展）  
> 注意：main 分支仍保留早期 M0 文档快照；以下跨分支状态以 GitHub 当前开放 PR、分支 head 和 Actions 为准。

## 当前实际开发状态（跨分支）

**当前主开发位置：M3 — 知识树与本地数据层，处于整改后复核/正式验收前。**

M3 主体实现已覆盖知识树、Dexie v2 和跨科目错误隔离；PR #26/#27 的针对性整改自动化验证通过。但人工独立审查和 Android 真机验收仍未完成，因此不能宣告 M3 完成。M4 按用户当前要求暂缓，不开展服务端实施；M5 继续推进 Q0 规范、标准研究、来源权利治理和 benchmark 准备。

- PR #5、#14、#16、#17、#18、#20、#22、#24、#26、#27、#28、#29 均保持 Open / Draft / 未合并。
- PR #22 依赖 PR #20，PR #20 依赖 PR #18，PR #18 依赖 PR #17；PR #17 依赖 PR #14；PR #14 依赖 PR #5。
- PR #16 是独立安全升级工作线，基于 PR #5。
- PR #22 最新 head `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d` 已包含知识树 UI、四科切换、节点 CRUD、题目多知识点关联、Dexie 原子事务及 M3-01 父节点读写约束同步，并已同步最新 PR #20 上游。
- PR #18 已修复 GPT 静态审查发现的最大合力箭头裁切：最新 head `2cfb6d18af413e1ddcfb3f68f98f9d7f1977586c` 将 SVG 比例调整为 2.4 px/N，并新增最大 40 N 合力在 0°/90°方向的 Playwright 边界测试；CI `47867757711` 与 CodeQL `47867757457` 均成功。PR 描述已澄清电子转移示意不包含完整原子/电荷守恒配平教学。
- PR #20 最新 head `bf7bdeb3712a8414b7b78603c9b43eaa3294ffae` 已同步 PR #18 最新 head `2cfb6d18af413e1ddcfb3f68f98f9d7f1977586c`（ahead 17 / behind 0）；新 head CI `47868370841` 与 CodeQL `47868370846` 均成功。
- PR #22 最新 head `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d` 已同步最新 PR #20 head（ahead 27 / behind 0）；CI `47868793217` 与 CodeQL `47868793248` 均成功，包含 Vitest、生产构建、完整 Playwright E2E 和 CodeQL。
- Android 真机验收尚未完成；自动化浏览器测试不能替代真机。
- PR #26（MJ-2/MJ-3）基于 PR #22 的独立整改分支，页内清除确认、完整 JSON 备份门槛、事务清除、题型不支持状态、判分只执行一次和顶层 ErrorBoundary 已实现；CI/CodeQL 成功，仍待人工审查。
- PR #27（MJ-1）基于 PR #26，修复跨科目异步读取失败时旧数据残留/错误态被加载分支遮蔽；代码 head 的 Vitest、build、Playwright 18/18、CodeQL 通过，最新文档 head CI/CodeQL 也成功；仍待 Android 真机和人工审查。
- PR #28（MJ-5）基于 PR #17，扫描器修复货币金额误识别为公式，支持四类定界符、转义判断、空/未匹配定界符。代码 head `f7ef2724035f5df38985f6cd2186b6ea0ecf6f3f` 的 CI `48112763131` 与 CodeQL `48112763160` 成功；最新文档 head `ef4cd2a09476c27f4a3c27efd85af6797c283f28` 的 CI `48113392260` 与 CodeQL `48113392384` 也成功。Android 公式体验仍需真机验收。
- PR #29 是基于 PR #27 的 M4 文档准备 Draft PR，新增 `docs/M4_SYNC_CONTRACT.md`，定义操作信封、push/pull 契约、幂等、cursor、冲突、墓碑、状态机和验收矩阵；不包含后端代码、数据库、认证或云同步，用户授权前不启用。
- MJ-4 依赖治理静态核验已记录在 Issue #25 评论 `7524570910`: PR #16 未提交 lockfile，采用 `npm install --legacy-peer-deps`，audit 以 `|| true` 非阻断；M3 基线仍是 Vitest `^3.2.0`、无 lockfile、`npm install`。下一步应先审查 peer/engine 兼容，再以独立 Draft PR 引入 lockfile、`npm ci` 和明确的 audit 门禁；本轮未修改 PR #16 或 M3 上游分支。
- PR #24 的 Q0 研究更新已核验 PaddleOCR（Apache-2.0）、Pix2Text（MIT）、Docling（MIT）、PDF.js（Apache-2.0）的仓库级 SPDX；模型权重、依赖和题库内容仍须独立核验。新增 [OCR Benchmark Protocol](OCR_BENCHMARK_PROTOCOL.md)，定义约 40 页合法样本、Gold Standard、PDF.js/PaddleOCR/Pix2Text/Docling/Hybrid 对照、公式/关键符号/版面指标与复现记录；尚未收集样本或运行模型。Q1 仍受 M3 正式验收门槛约束。
- Q0 本轮新增：`QTI_INTEROPERABILITY_RESEARCH.md`（QTI 3.0.1 映射/安全/保真策略）、`QUESTION_SOURCE_RIGHTS_POLICY.md`、`QUESTION_SOURCE_MANIFEST.schema.json` 及示例、`QUESTION_REVIEW_SCORECARD.md`。这些是文档/治理准备，不代表 Q1 schema、Q2 导入器或 OCR benchmark 已实现。
- 新增 M5/Q0 验收清单，区分 Q0 文档准备、JSON Schema 自动校验、合法样本集与实际 OCR benchmark；Q0 文档基本建立，但 Q0-B 实证验证仍未开始。
- OCR benchmark 现有 CSV 样本登记与运行记录模板；模型候选补充 PaddleOCR-VL-1.8、Pix2Text MFR/MFD、Granite Docling 的模型卡许可/资源快照。均未下载模型、未运行 benchmark。
- 来源权利 JSON Schema 增加 GitHub Actions 专项验证，Draft 2020-12 schema 检查、合法示例和 6 类负向用例通过：CI [48117323679](https://github.com/z17587772-cpu/StudyCore/actions/runs/48117323679)，PR 检查 [48117284727](https://github.com/z17587772-cpu/StudyCore/actions/runs/48117284727)。此前两次失败发生在 requirements-docs.txt 尚未提交的中间提交；后续完整提交已通过。
- 尚需 GPT/Claude 交叉评审。
- GPT 已完成 PR #18 该项静态问题的修复与回归验证；仍需 Claude 独立复核 PR #18/#20/#22。
- PR #16 是 PR #5 基线上的独立安全维护分支（ahead 3 / behind 0），不是 M3 stacked 链中的直接下游。其 Vitest 4.1.12 升级及 CI `npm install --legacy-peer-deps` workaround 的 CI/CodeQL 均通过，npm audit artifact 声称 0 vulnerabilities；但尚无人工 review。应先审查 peer 依赖绕过的影响，再决定是否把 PR #16 合入 PR #17 上游链；不得直接把它并入 M3 分支。
- Issue #19 的父节点类型缺口已在 PR #20 上游修复，并同步至 PR #22；两条分支最新自动化检查均通过。Issue 暂保持 open，等待人工评审与依赖 PR 合并后再关闭。
- 所有 PR 继续 Draft；未经用户明确授权不合并。

## 当前优先队列

1. PR #28 自动化验证已通过；下一步由 Claude 独立复核解析器边界，并安排 Android 公式真机验收。
2. MJ-4：独立审查 PR #16 的 peer workaround，制定 lockfile / npm ci / audit 门禁方案；不得直接改 PR #16 或 M3 上游分支。
3. 对 PR #18/#20/#22/#26/#27 安排 GPT/Claude 独立交叉代码评审，重点检查依赖关系、Repository 约束、数据迁移和移动端交互。
4. 完成 Android 真机验收：窄屏、触控、安全区、软键盘、科目切换、长题干/公式和刷新持久化。
5. 在代码评审和 Android 真机结果均满足后，再评估 M3-02 是否验收完成及下一阶段。
6. Issue #19/#21/#4 在对应验收完成前保持 open；所有 Draft PR 保持 Draft，不擅自合并。
7. 题库专项继续推进 Q0 文档、来源权利治理和 benchmark 样本准备；Q1 数据模型/迁移仍等待 M3 正式验收。M4 按用户当前要求暂缓，不进行服务端实施。

## 题库专项

- [Issue #23](https://github.com/z17587772-cpu/StudyCore/issues/23)：M5/Q0 题库扩充规范、开源工具评估与实施路线图。
- [题库扩充方案](QUESTION_BANK_STRATEGY.md)。
- [M5/Q0 验收清单](M5_Q0_ACCEPTANCE_CHECKLIST.md)。
- Q0 文档基线已基本建立；PR #24 最新 head `bcf28f8f4a66f47facf167620d93ea0a4485b715` 的来源 JSON Schema 自动校验通过。合法样本与 OCR 实证 benchmark 仍待，Q0-B 未完成。
- [题库实施路线图](QUESTION_BANK_ROADMAP.md)。
- 首轮试点建议：高一物理第三章（力的合成与分解、共点力平衡）。
- 题源必须记录来源和权利状态；代码许可证不能代替题目数据授权。
- OCR/AI 结果先进入待审核区；正式题目必须答案核验、知识点审核和来源追溯。
- 题库质量优先于题目数量；目标指标是试点验收门槛，不是已达成数据。

## 当前技术决策与约束

- 前端：React + TypeScript + Vite。
- 本地数据：Dexie / IndexedDB；离线优先。
- 公式：KaTeX。
- 云端：不创建 Supabase、不启用云同步。
- 分析：不发送 PostHog 事件。
- Android：先完成 Android Chrome/真机验证，再评估 Capacitor。
- AI：生成结果必须审核；未经批准不引入付费 API 或密钥。
- 依赖安全提示：PR #16 独立分支 `feature/vitest-security-upgrade` head `e9aa277b818ff74823c2699bad28734cb50afdf0` 的 CI/CodeQL 通过，npm audit artifact 报告 0 vulnerabilities；当前 M3 stacked 分支仍有 Vitest/tinypool 开发依赖告警（1 moderate、2 critical）。CI audit 步骤非阻断，因此 M3 CI success 不代表依赖零漏洞。PR #16 尚无人工 review；其 `--legacy-peer-deps` workaround 需先审查，再决定通过 PR #17 依赖链整合。
- 不允许 GPT/Claude 同时编辑同一分支或同一文件。

## 2026-12-08 — M0–M3 收尾与 Claude 独立审查

- 新建 [Issue #25：M0–M3 收尾审查](https://github.com/z17587772-cpu/StudyCore/issues/25)，统一跟踪 M0–M3 事实核对、Claude 独立代码审查、缺陷整改和验收。
- 当前核验的 PR #18/#20/#22 CI 与 CodeQL 均成功；PR #16 安全升级分支 CI 与 CodeQL 也成功；相关 PR 均 Open / Draft / 未合并，尚无人工 review。
- GPT 首轮静态核对提示：M3 分支 package.json 仍使用 Vitest `^3.2.0`；仓库未跟踪 package-lock.json，CI 使用 `npm install`；npm audit 步骤以 `|| true` 生成非阻断报告。需 Claude 独立确认依赖可复现性与 PR #16 的 `--legacy-peer-deps` 风险。
- 已在 Issue #25 及 PR #16/#22 评论中记录审查安排；Claude 任务限定为只读审查，不修改任何代码分支或文件，避免与 GPT 并行编辑冲突。
- M0 原始 V1.0 PDF 二进制归档仍待 Issue #1；Android 真机验收仍待 Issue #4。两项不能由代码审查或 Playwright 代替。
- M3 正式验收前不启动 Q1 题库模型开发；所有 Draft PR 继续保持未合并。

## 2026-12-09 — M3 整改、M4 契约准备与 M5/Q0 核验

- MJ-2/MJ-3：Draft PR #26，基于 PR #22，已完成清除保护、备份门槛、事务处理、未支持题型状态、判分时机和 ErrorBoundary 整改；CI/CodeQL 成功。
- MJ-1：Draft PR #27，基于 PR #26，修复知识树跨科目读取失败时旧数据残留和错误态分支顺序；代码 head Playwright 18/18，最新文档 head CI/CodeQL 成功。
- MJ-5：Draft PR #28，基于 PR #17。代码 head `f7ef2724035f5df38985f6cd2186b6ea0ecf6f3f` 的 CI `48112763131`、CodeQL `48112763160` 成功；验证文档 head `ef4cd2a09476c27f4a3c27efd85af6797c283f28` 的 CI `48113392260`、CodeQL `48113392384` 也成功，均包含完整 Playwright E2E。
- M4：Draft PR #29 新增本地优先同步契约草案。仅定义 API、幂等、冲突、墓碑、状态机、安全隐私和验收门槛；未创建云服务、未接入认证、未上传数据。M3 正式验收和用户明确授权仍是实施前置条件。
- M5/Q0：PR #24 更新 OCR 工具仓库级许可证快照与 benchmark 设计。代码许可证不覆盖模型权重、依赖或题目数据；Q1 数据模型未启动。
- 所有 PR 继续 Open / Draft / 未合并；Claude 独立审查与 Android 真机验收仍待完成。

## 历史记录说明

以下旧记录保留作为历史过程，不再作为当前执行状态。旧章节中出现的 M0 当前阶段、M1 原型下一步等信息，是项目早期快照；应优先参考本文顶部的跨分支状态和 V2.0 路线图。

## 早期 M0 / M1 记录（历史）

### M0 文档基线
- 建立 README、V2.0 计划、PRD、架构提案、计划变更记录、开源调研、协作规范、项目状态。
- 原始 V1.0 PDF 二进制归档仍待完成。

### M1 手机优先原型
- MagicPath 原型已完成源码层面审查和手机布局优化。
- 预览构建完成不等于 Android 真机触控/安全区/软键盘验收。
- 原型和早期文档记录保留，作为历史决策依据。


## 2026-12-08 — 总计划复核与执行自检

- 新增 [执行计划核对与自检报告](EXECUTION_AUDIT_2026-12-08.md)，逐项对账 M0–M11、Q0–Q8、开放 PR/Issue、人工 review 和自动化验证。
- 纠正状态口径：M0–M3 是“主体实现推进、仍待评审/真机/正式验收”，不能统一标成只剩纠错；M4 未启动；Q0 是文档准备，Q1 等 M3 验收后开始。
- 发现 Issue #6/#7/#8/#9 的勾选状态存在过期或历史冲突，需要按当前代码证据更新；Issue #19/#21 代码项虽已勾选，仍应保持 open 等待验收。
- 发现 PR #14（M7 错题复盘）位于 PR #17/#18/#20/#22 上游依赖链，与 V2.0 阶段顺序不一致；先由 Claude 独立审查，再决定拆分或调整，不在审查期间改写分支。
- 最新复核 PR #5/#14/#16/#17/#18/#20/#22/#24 均 Open / Draft / 未合并，且未发现正式 review submission。PR #18/#20/#22 的 CI/CodeQL 通过不等于代码审查或 Android 真机验收完成。
- PR #24 当前 fetch 返回 mergeable=true（此前旧记录曾为 false）；仍保持 Draft，未申请合并。
- 本次只更新文档，不修改功能分支，不合并 PR，不创建 Supabase 项目、不启用云同步、不发送 PostHog 事件。


## 2026-12-09 晚间 — PR 状态与 M6 增量复核

> 本节由 GitHub 当前 PR 对象、compare_commits 与对应 head 的 Actions 记录核对；历史记录保留，不覆盖旧审查过程。

### PR 状态快照

以下 PR 均为 Open / Draft / unmerged；本次 GitHub PR API 对象均返回 `mergeable=true`：

| PR | Head SHA | Base |
|---|---|---|
| #5 | `0b70db2c8c38eb9aeb6f616de5d6931e1e819601` | `main` |
| #14 | `2bdaec48390b0bee8f9c5a50709bb885028b2a74` | #5 |
| #17 | `0337b0a264fb96bee21cc350278f80520c7ef5ba` | #14 |
| #18 | `2cfb6d18af413e1ddcfb3f68f98f9d7f1977586c` | #17 |
| #20 | `bf7bdeb3712a8414b7b78603c9b43eaa3294ffae` | #18 |
| #22 | `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d` | #20 |
| #16 | `e9aa277b818ff74823c2699bad28734cb50afdf0` | #5 |
| #26 | `987dea2f805f0064fa75bb50117a1d2fb1d5a524` | #22 |
| #27 | `9a1a37f3c0cbccb8351ad977cf8be58443114774` | #26 |
| #28 | `ef4cd2a09476c27f4a3c27efd85af6797c283f28` | #17 |
| #29 | `b0a5cbeb7ce38d80186da33aa5f0dfc71743e517` | #27 |
| #31 | `52593b289fb6d23714b3280f493e471fba0c508f` | #27 |
| #24 | `50c536f6cceff929df0b639b914af01f9c193672` | `main` |
| #30 | `60e8dd4e58b2b540e897fa13a6dc4e3b16487631` | #24 |
| #32 | `e64b973b9807259b9b6011f597fefc0a4b47961c` | #24 |
| #33 | `d7061f72ff9ccdcd24eed2a7f95733bfcc08899c` | #27 |
| #34 | `971f18056ff7c0f3c804714a21cd3303b0bde60e` | #33 |
| #35 | `6d60c0f9f4ffd7a1538b6ed017bc277cd8885fad` | #34 |
| #36 | `14cb7c0a231bcd3b1c42187136e677a989f5eaad` | #35 |

### #5 / #24 分支偏移

- #5 相对 main：ahead 45、behind 2；#24 相对 main：ahead 72、behind 2；两者 merge base 均为 `2ba218f4f8637f85523675de8f8a9573058de87b`。
- compare_commits 显示 main 端当前 commit 为 `8e40ec40aa5f5a2e9ca10a82c5b1f0797a592be3`。这两次 main 端提交对应审查文档误入 main 后的新增与删除纠正。
- 当前 GitHub PR API 返回 mergeable=true；此前曾返回 false 的历史原因尚无充分证据。未 rebase、retarget、merge 或改写任何分支。

### 最新自动化验证口径

- #5/#14/#16/#17/#18/#20/#22/#26/#27/#28/#31：当前 head push CI 与 CodeQL 均查到 success。
- #33/#34/#35/#36：当前 head push CI 与 CodeQL 均查到 success。
- #24：当前 head 的 pull_request 事件 Question-bank documentation validation 成功；未查到该 SHA 的 push 事件记录。
- #30：当前 head 的 push Question-bank documentation validation 成功。
- #32：当前 head 未检索到对应 push / pull_request workflow run；不宣称 runtime CI 通过。
- 以上是 GitHub Actions 记录，不代表本轮本地执行测试，也不代表 Android 真机验收。

### M6-A1 至 A4 代码审查初步结果

已读取 PR #33–#36 的 diff，以及 #36 head 的 `src/App.tsx` 和 `src/data/localDatabase.ts`：

- A1：纯函数评分核心区分有效判分、无效题目、无效响应和未支持题型；覆盖单选/多选/判断主要边界，未发现明显阻断级判分逻辑错误。
- A2：单选 UI 适配对无效配置 fail closed；A3 多选采用无序集合精确匹配、不提供部分分；A4 判断题仅在选项内容具有明确语义时映射稳定 true/false token，不按 A/B 或选项顺序猜测。
- M6-B 关键缺口仍存在：`App.submitAnswer` 在 `recordAttempt` 完成前就设置 graded；保存失败只有提示，没有同一逻辑 Attempt 的持久化重试状态。需要稳定 attemptId、幂等写入、并发防重、事务失败恢复和刷新恢复测试。
- M6-B 先完成应用层命令契约及 M3 Repository 边界审查；在独立 migration 评审前不修改 Dexie schema。M6-C 填空评分暂不越过 M6-B 门禁。
- A1–A4 仍需 Claude 独立代码审查；自动化通过不等于人工审查通过。

- PR #29（M4 同步契约准备）当前 head `b0a5cbeb7ce38d80186da33aa5f0dfc71743e517`，Open / Draft / unmerged，基于 PR #27；仅为本地优先同步契约文档，不包含后端代码、数据库、认证或云同步。当前 head 未检索到 push workflow。M4 仍按用户要求暂停。

### 当前验收限制

M3 尚未正式验收，仍需独立代码审查与 Android 真机验收；M5 尚无真实 Gold 样本、双人标注或 OCR benchmark；M4 继续暂停；Q1 题库数据模型继续等待 M3 正式验收。所有 PR 继续保持 Open / Draft，不合并、不关闭、不改变 Draft 状态。
