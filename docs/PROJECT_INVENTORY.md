# StudyCore 项目资产与工作总目录

> 盘点日期：2026-12-08（UTC）  
> 目的：为 GPT、Claude 和用户提供统一的仓库、分支、PR、Issue、计划、插件与开源项目入口。动态状态以 GitHub 实时页面为准。

## 1. GitHub 账号仓库

本轮通过 GitHub 仓库搜索确认当前账号可见的公开仓库共 3 个：

| 仓库 | 定位 | 与 StudyCore 的关系 | 决策 |
|---|---|---|---|
| [StudyCore](https://github.com/z17587772-cpu/StudyCore) | 高中学习系统 | 主工程 | 持续开发 |
| [-words-android](https://github.com/z17587772-cpu/-words-android) | Android 英语词汇学习 | 独立学习产品 | 参考离线词库、词条数据和复习设计，不合并 |
| [legado-novel-segment-rules](https://github.com/z17587772-cpu/legado-novel-segment-rules) | 阅读规则工具 | 无直接依赖 | 独立维护 |

不要把账号下所有仓库都当作 StudyCore 子模块。

## 2. StudyCore 技术基线

- 前端：React、TypeScript、Vite。
- 本地数据：Dexie / IndexedDB。
- 离线体验：PWA、本地优先。
- 数学公式：KaTeX。
- 首期科目：数学、物理、化学、英语。
- 后端/云同步：属于后续路线；当前不创建 Supabase、不启用云同步。
- Android：先完成移动网页和真机验收，再按计划评估 Capacitor。

## 3. 当前分支（2026-12-07 快照）

| 分支 | HEAD | 主要工作 |
|---|---|---|
| `main` | `2ba218f4f8637f85523675de8f8a9573058de87b` | 当前正式基线 |
| `feature/mobile-first-app-foundation` | `0b70db2c8c38eb9aeb6f616de5d6931e1e819601` | 手机优先工程基础 |
| `feature/mistake-review-loop` | `2bdaec48390b0bee8f9c5a50709bb885028b2a74` | 错题复盘 |
| `chore/vitest-security-upgrade` | `048c1f3ab31a3ea02900e1e3e9ad73f418e62f24` | 已关闭的旧安全升级分支 |
| `feature/vitest-security-upgrade` | `e9aa277b818ff74823c2699bad28734cb50afdf0` | 当前安全升级工作线 |
| `feature/katex-mobile-rendering` | `0337b0a264fb96bee21cc350278f80520c7ef5ba` | KaTeX 移动端公式 |
| `feature/m2-03-resultant-force-svg` | `2cfb6d18af413e1ddcfb3f68f98f9d7f1977586c` | SVG 教学演示 |
| `feature/m3-01-knowledge-tree-schema` | `bf7bdeb3712a8414b7b78603c9b43eaa3294ffae` | 知识树数据模型 |
| `feature/m3-02-knowledge-tree-ui` | `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d` | 知识树 UI |
| `docs/question-bank-research-roadmap` | `32c22d8874c7bc28a64c0b6e0b4db3f96465d24a` | PR #24 文档分支 |

## 4. 当前开放 PR

| PR | 标题 | 状态 | 分支依赖 |
|---|---|---|---|
| [#5](https://github.com/z17587772-cpu/StudyCore/pull/5) | M1-03 手机优先工程骨架/原型迁移 | Open / Draft | → main |
| [#14](https://github.com/z17587772-cpu/StudyCore/pull/14) | M7-01 错题复盘与原题重练 | Open / Draft | → PR #5 |
| [#16](https://github.com/z17587772-cpu/StudyCore/pull/16) | M1-05 Vitest 安全升级 | Open / Draft | → PR #5 |
| [#17](https://github.com/z17587772-cpu/StudyCore/pull/17) | M2-02 KaTeX 公式渲染 | Open / Draft | → PR #14 |
| [#18](https://github.com/z17587772-cpu/StudyCore/pull/18) | M2-03 共点力 SVG 演示 | Open / Draft | → PR #17 |
| [#20](https://github.com/z17587772-cpu/StudyCore/pull/20) | M3-01 知识树数据模型 | Open / Draft | → PR #18 |
| [#22](https://github.com/z17587772-cpu/StudyCore/pull/22) | M3-02 知识树 UI | Open / Draft | → PR #20 |
| [#24](https://github.com/z17587772-cpu/StudyCore/pull/24) | 项目资产与题库 Q0–Q8 文档 | Open / Draft | → main |

所有 Draft PR 未经用户明确批准不得合并。PR #16 是独立安全维护工作线，不要把它误认为功能链中的下一步。

## 5. 当前开放 Issue 的整理原则

GitHub 当前可见开放 Issue 包含 #1–#14、#16–#23。部分 Issue 与 PR 使用相同或相近标题，存在历史重复跟踪，例如 #13/#14、#19/#20、#21/#22。后续应逐项核对后再决定关闭或标注 superseded，不要批量关闭。

重点未完成事项：
- #4：Android 真机验收。
- #19：父节点类型约束已在 PR #20 修复并通过 CI/CodeQL，等待 PR 评审与合并后关闭。
- #20/#22：知识树数据模型与 UI 的 stacked PR 审查、下游新 head 验证及 Android 真机验收。
- #23：题库扩充规范、开源工具评估与实施路线图（由 PR #24 文档线跟踪）。
- #1：原始 V1.0 七页 PDF 二进制归档。

## 6. 当前 M3 开发事实

- PR #18 最新 head `2cfb6d18af413e1ddcfb3f68f98f9d7f1977586c` 已修复最大合力 SVG 边界并通过 CI/CodeQL。
- PR #20 最新 head `bf7bdeb3712a8414b7b78603c9b43eaa3294ffae` 已同步 PR #18，CI `47868370841` 与 CodeQL `47868370846` 均成功。
- PR #22 最新 head `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d` 已同步 PR #20 最新基线；CI `47868793217` / CodeQL `47868793248` 均成功。
- PR #22 最新 head `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d` 已同步 PR #20，CI `47868793217` 与 CodeQL `47868793248` 均成功。
- PR #24 最新 head `32c22d8874c7bc28a64c0b6e0b4db3f96465d24a`，文档分支相对 main ahead 26 / behind 0；无 CI/CodeQL runs，保持 Draft。
- 这些自动化结果不等于 Android 真机验收或 GPT/Claude 人工代码评审完成。
- Issue #19 已在 PR #20 上游分支修复，且通过 CI/CodeQL 后同步到 PR #22；PR #22 依赖比较 behind 0。

## 7. 插件与协作工具

| 工具 | 当前可确认情况 | 适用范围 |
|---|---|---|
| GitHub connector | 当前可读写仓库 | 代码、Issue、PR、CI |
| Context | 已有共享记忆 | 跨 ChatGPT / Claude 交接 |
| Context7 | 已有技术文档工具能力记录 | 查库文档、API 示例；不是记忆库 |
| Firecrawl 工具 | 当前会话工具目录可见 | 公开网页搜索、抓取、文档解析；不代表已向 StudyCore 运行时集成 |
| Notion | 可用连接器 | 用户学习资料管理；不作为源码事实来源 |
| MagicPath | 已用于原型 | UI 原型 |
| Figma | 可用设计工作流 | 设计稿与协作，按需使用 |

Scite 的连接状态本轮未能从当前工具目录确认，因此不记录为已连接。不要把工具可调用、插件已安装、用户已授权和项目已集成混为一谈。

## 8. GPT / Claude 协作规则

1. GitHub 是代码和任务状态的事实来源；Context 是跨助手的长期交接记忆。
2. 每个任务先确认 Issue、目标分支、base/head 和当前 CI。
3. GPT 与 Claude 不得同时编辑同一分支或同一文件。
4. 代码改动必须有测试证据；文档改动也要记录对应提交。
5. PR 保持 Draft，除非用户明确授权转为 Ready 或合并。
6. 每次阶段工作及时更新 Issue/PR/PROJECT_STATUS/路线图和 Context。
7. 不创建 Supabase 项目、不启用云同步、不发送 PostHog 事件，除非用户另行明确批准。
8. Playwright 浏览器 E2E 不能替代 Android 真机验收。

## 9. 关键入口

- [V2.0 总计划](plans/02-studycore-plan-v2.0.md)
- [项目状态](PROJECT_STATUS.md)
- [开源项目研究](OPEN_SOURCE_RESEARCH.md)
- [题库扩充方案](QUESTION_BANK_STRATEGY.md)
- [题库实施路线图](QUESTION_BANK_ROADMAP.md)
- [Issue #23](https://github.com/z17587772-cpu/StudyCore/issues/23)
