# GPT / Claude GitHub 协作规范

## GitHub 是唯一项目事实来源

仓库中的 PRD、架构、路线图、Issue、PR、变更记录和项目状态优先于聊天摘要。每次接手先读取：
1. README.md
2. AGENTS.md（如存在）
3. CLAUDE.md（如存在）
4. docs/PROJECT_STATUS.md
5. 当前 Issue 与相关设计/计划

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

采用 Conventional Commits：
- feat:
- fix:
- docs:
- test:
- refactor:
- chore:

未运行测试不得声称测试通过；未完成验收不得关闭 Issue。所有计划偏差写入 Issue 或项目日志。

## GPT 与 Claude 交接

交接信息必须是可执行的，不使用“继续之前工作”这类含糊描述。明确下一个任务、输入文件、输出文件、禁止修改范围和验收条件。
