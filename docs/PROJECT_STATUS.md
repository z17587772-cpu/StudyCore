# StudyCore 项目状态

> 最后更新：2026-12-08  
> 注意：main 分支仍保留早期 M0 文档快照；以下跨分支状态以 GitHub 当前开放 PR、分支 head 和 Actions 为准。

## 当前实际开发状态（跨分支）

**当前主开发位置：M3 — 知识树与本地数据层，待人工验收。**

- PR #5、#14、#16、#17、#18、#20、#22、#24 均为 Open / Draft / 未合并。
- PR #22 依赖 PR #20，PR #20 依赖 PR #18，PR #18 依赖 PR #17；PR #17 依赖 PR #14；PR #14 依赖 PR #5。
- PR #16 是独立安全升级工作线，基于 PR #5。
- PR #22 最新 head `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d` 已包含知识树 UI、四科切换、节点 CRUD、题目多知识点关联、Dexie 原子事务及 M3-01 父节点读写约束同步，并已同步最新 PR #20 上游。
- PR #18 已修复 GPT 静态审查发现的最大合力箭头裁切：最新 head `2cfb6d18af413e1ddcfb3f68f98f9d7f1977586c` 将 SVG 比例调整为 2.4 px/N，并新增最大 40 N 合力在 0°/90°方向的 Playwright 边界测试；CI `47867757711` 与 CodeQL `47867757457` 均成功。PR 描述已澄清电子转移示意不包含完整原子/电荷守恒配平教学。
- PR #20 最新 head `bf7bdeb3712a8414b7b78603c9b43eaa3294ffae` 已同步 PR #18 最新 head `2cfb6d18af413e1ddcfb3f68f98f9d7f1977586c`（ahead 17 / behind 0）；新 head CI `47868370841` 与 CodeQL `47868370846` 均成功。
- PR #22 最新 head `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d` 已同步最新 PR #20 head（ahead 27 / behind 0）；CI `47868793217` 与 CodeQL `47868793248` 均成功，包含 Vitest、生产构建、完整 Playwright E2E 和 CodeQL。
- Android 真机验收尚未完成；自动化浏览器测试不能替代真机。
- 尚需 GPT/Claude 交叉评审。
- GPT 已完成 PR #18 该项静态问题的修复与回归验证；仍需 Claude 独立复核 PR #18/#20/#22。
- PR #16 是 PR #5 基线上的独立安全维护分支（ahead 3 / behind 0），不是 M3 stacked 链中的直接下游。其 Vitest 4.1.12 升级及 CI `npm install --legacy-peer-deps` workaround 的 CI/CodeQL 均通过，npm audit artifact 声称 0 vulnerabilities；但尚无人工 review。应先审查 peer 依赖绕过的影响，再决定是否把 PR #16 合入 PR #17 上游链；不得直接把它并入 M3 分支。
- Issue #19 的父节点类型缺口已在 PR #20 上游修复，并同步至 PR #22；两条分支最新自动化检查均通过。Issue 暂保持 open，等待人工评审与依赖 PR 合并后再关闭。
- 所有 PR 继续 Draft；未经用户明确授权不合并。

## 当前优先队列

1. 对 PR #18/#20/#22 安排 GPT/Claude 独立交叉代码评审，重点检查依赖关系、Repository 约束、数据迁移和移动端交互。
2. 完成 Android 真机验收：窄屏、触控、安全区、软键盘、科目切换、长题干和刷新持久化。
3. 在代码评审和 Android 真机结果均满足后，再评估 M3-02 是否验收完成及下一阶段。
4. Issue #19/#21/#4 在对应验收完成前保持 open；所有 Draft PR 保持 Draft，不擅自合并。
5. 题库专项当前只执行 Q0 文档和工具研究，不打断 M3。

## 题库专项

- [Issue #23](https://github.com/z17587772-cpu/StudyCore/issues/23)：M5/Q0 题库扩充规范、开源工具评估与实施路线图。
- [题库扩充方案](QUESTION_BANK_STRATEGY.md)。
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
