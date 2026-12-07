# GPT / Claude GitHub 协作规范

## GitHub 是唯一项目事实来源

仓库中的 PRD、架构、路线图、Issue、PR、变更记录和项目状态优先于聊天摘要。每次接手先读取：
1. README.md
2. AGENTS.md（如存在）
3. CLAUDE.md（如存在）
4. docs/PROJECT_STATUS.md
5. docs/plans/02-studycore-plan-v2.0.md
6. 当前 Issue 与相关设计/计划

## 分工与冲突控制
- 每项任务一个 Issue、一个负责人、一个 feature 分支。
- GPT 与 Claude 不同时修改同一分支或同一文件。
- 交接时写明分支、最新 commit、改动文件、测试命令、未完成项。
- main 保持可运行；通过 PR 合并，避免未经验证直接推送半成品。

## 任务开始汇报模板
```md
## 开始
- Issue:
- 目标:
- 当前分支 / BASE:
- 预计改动:
- 验收标准:
- 风险:
```

## 任务完成汇报模板
```md
## 完成
- 结果:
- 修改文件:
- 测试命令与真实输出:
- Commit / PR:
- 未解决问题:
- 下一步:
```

## 提交规范
采用 Conventional Commits：feat / fix / docs / test / refactor / chore。
未运行测试不得声称测试通过；未完成验收不得关闭 Issue。所有计划偏差写入 Issue 或项目日志。

## Context 插件不可用时的跨助手方案
- Context 共享记忆插件是可选辅助层；若 Claude 当前账号/客户端无法使用它，不要因此中断协作。
- 项目代码、任务进度和技术决策继续以 GitHub 为唯一事实来源；Claude Code 可读取仓库根目录的 CLAUDE.md，Claude.ai 可通过 GitHub 连接器读取 README、Issue、PR 和项目文档。
- 如需共享长期偏好/工作习惯，可由用户在 Claude 中连接同一个 Notion 工作区的官方 Notion MCP：https://mcp.notion.com/mcp。ChatGPT 当前也已连接 Notion。Notion 只作为可选记忆/知识库，不复制项目状态，不替代 GitHub。
- Claude 连接 Notion 后可按需使用 Notion 页面保存的偏好、长期决策与 Agent Operating Guide；涉及写入前遵守用户确认与权限。
- Context7 用于查最新依赖文档，不作为长期记忆工具。