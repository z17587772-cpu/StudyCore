# StudyCore

> 个人高中学习系统｜项目文档与开发协作仓库

StudyCore 面向高中学习，整合题库、刷题、解析、错题/难题、知识树、学习计划、学习统计和 AI 学习助手。产品坚持手机优先、本地优先与核心学习功能离线可用。

## 当前状态（2026-12-08）

- 正式基线：`main` 仍保留早期 M0 文档快照。
- 实际开发：M1–M3 功能已在多条 Open / Draft stacked PR 分支推进；PR #22 的知识树 UI 代码与自动化验证已完成，但仍待人工评审和 Android 真机验收。
- 当前优先：PR #20/#22 的 Repository 父节点约束已修复并同步，最新 CI/CodeQL 均通过；等待 GPT/Claude 交叉评审与 Android 真机验收。
- 题库专项：已建立 Q0–Q8 题库扩充设计路线，当前仅做规范和研究归档，不提前打断 M3。
- 首期科目：数学、物理、化学、英语。
- 云端限制：不创建 Supabase、不启用云同步、不发送 PostHog 事件，除非用户另行明确批准。

## 文档导航

### 项目治理与计划
- [项目资产、分支、PR、Issue 和协作总目录](docs/PROJECT_INVENTORY.md)
- [V2.0 项目计划](docs/plans/02-studycore-plan-v2.0.md)
- [计划变更记录](docs/PLAN_CHANGELOG.md)
- [项目状态与工作日志](docs/PROJECT_STATUS.md)
- [GPT / Claude 协作规范](docs/AI_COLLABORATION.md)

### 产品与技术
- [产品需求 PRD](docs/PRD.md)
- [技术架构](docs/ARCHITECTURE.md)
- [V0.1 原型审查](docs/PROTOTYPE_AUDIT.md)
- [手机优先设计规范](docs/MOBILE_UX_GUIDELINES.md)
- [开源项目研究与集成指南](docs/OPEN_SOURCE_RESEARCH.md)

### 题库专项
- [题库扩充与质量治理方案](docs/QUESTION_BANK_STRATEGY.md)
- [题库扩充实施路线图](docs/QUESTION_BANK_ROADMAP.md)
- [OCR Benchmark Protocol](docs/OCR_BENCHMARK_PROTOCOL.md)
- [题库专项 Issue #23](https://github.com/z17587772-cpu/StudyCore/issues/23)

## 协作规则

GitHub 是代码、Issue、PR、CI 和项目状态的事实来源；共享 Context 用于 GPT/Claude 跨会话交接。每项实现任务先核对 Issue、分支和依赖，再使用独立分支与 PR；任务完成后记录改动、测试证据、遗留问题和下一步。GPT 与 Claude 不得同时编辑同一分支或文件。

所有 Draft PR 均须保持 Draft，除非用户明确批准。Playwright E2E 不替代 Android 真机验收。

## 版本规则

- V1.0：原始 7 页计划，历史资料，只读保留。
- V2.0：当前执行路线图，不覆盖 V1.0。
- Q0–Q8：题库专项的细化工作包，属于 V2.0 的后续实施规划，不改变 M0–M11 阶段顺序。
- 所有范围或技术变化写入 `docs/PLAN_CHANGELOG.md`。
