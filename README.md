# StudyCore

> 个人高考智能学习系统｜项目文档与开发协作仓库

StudyCore 面向个人高考备考，目标是把刷题、错题复习、学习计划、学习统计和 AI 学习助手整合为一个本地优先、支持离线的学习系统。

## 当前状态

- 项目阶段：M0 — 项目治理与文档基线
- 当前执行计划：V2.0（见 `docs/plans/02-studycore-plan-v2.0.md`）
- 历史基线：原始 7 页 V1.0 计划；不覆盖、不重编号
- 首期科目：数学、物理、化学、英语
- 首发平台：手机网页 + 电脑网页；Android 后续封装
- 核心原则：本地优先、离线刷题、云端同步、AI 联网

## 文档导航

- [产品需求 PRD](docs/PRD.md)
- [技术架构](docs/ARCHITECTURE.md)
- [V0.1 原型审查](docs/PROTOTYPE_AUDIT.md)
- [手机优先设计规范](docs/MOBILE_UX_GUIDELINES.md)
- [V2.0 项目计划](docs/plans/02-studycore-plan-v2.0.md)
- [V1.0 原计划与 V2.0 变更说明](docs/PLAN_CHANGELOG.md)
- [开源项目研究与集成指南](docs/OPEN_SOURCE_RESEARCH.md)
- [GPT / Claude 协作规范](docs/AI_COLLABORATION.md)
- [项目状态与工作日志](docs/PROJECT_STATUS.md)

## 协作规则

所有可持续项目决策以本仓库为准。每项开发任务先创建 Issue，使用独立分支与 PR；任务完成后记录改动、测试证据、遗留问题和下一步。GPT 与 Claude 不应同时修改同一文件或分支。

## 版本规则

- V1.0：原始 7 页计划，历史资料，只读归档。
- V2.0：结合问卷与现有 React 原型的当前执行计划。
- 所有范围或技术变化必须写入 `docs/PLAN_CHANGELOG.md`。
