# StudyCore 项目状态

> 最后更新：2026-12-07

## 当前阶段

**M0 — 项目治理与文档基线**

## 已完成

- [x] 确认 GitHub 仓库：z17587772-cpu/StudyCore。
- [x] 初始化 README。
- [x] 建立 V2.0 计划文档。
- [x] 建立 PRD、技术架构、计划变更记录。
- [x] 建立开源项目评估与集成指南。
- [x] 建立 GPT/Claude 协作规范。
- [ ] 将原始 V1.0 PDF 二进制文件归档进仓库（当前连接器无直接二进制上传操作）。

## 当前技术决策

- 前端：React + TypeScript + Vite（待检查现有原型后锁定）。
- 离线：PWA + Dexie / IndexedDB。
- 后端：Node.js + TypeScript + Express + Prisma。
- 公式：KaTeX。
- 复习：ts-fsrs（版本与运行时要求需验证）。
- Android：Capacitor，后期实施。

## 本轮工作记录

### 2026-12-07 — M0 文档基线启动

- 确认仓库为空仓库，默认分支 main，当前连接账号有管理/写入权限。
- 创建 README、V2.0 计划、PRD、架构提案、计划变更记录、开源研究、AI 协作规范。
- 记录 GitHub Star 操作限制：当前连接器没有 star repository 写操作；已保存可收藏项目清单和链接，未伪称已点星。
- 插件核实：Superpowers installed=true；Context7 当前 installed=false。
- 遗留：归档原始 PDF 二进制；创建第一批开发 Issue；检查实际 React 原型代码；M0 完成后进入 M1。

## 下一步

1. 创建 M0 文档/协作任务 Issue 与 M1 原型代码审查 Issue。
2. 把原始 PDF 二进制文件补充到 docs/plans。
3. 获取并检查现有 V0.1 原型源码后，决定是否完全沿用当前 React 技术栈。
4. M0 验收后建立 M1 的实现计划和 UI 原型任务。


## 2026-12-07 补充：V0.1 原型已定位

- 找到 MagicPath 项目「StudyCore 智能高考学习系统」（项目 ID: `480352034239942656`），组件「StudyCore 可交互产品原型」（组件 ID: `480352069983809536`）。
- 已完成源码层面审查，记录在 [PROTOTYPE_AUDIT.md](PROTOTYPE_AUDIT.md)。保留 UI 骨架；不将单文件 demo 直接当作生产代码。
- M1 Issue：[#2](https://github.com/z17587772-cpu/StudyCore/issues/2)。开源验证 Issue：[#3](https://github.com/z17587772-cpu/StudyCore/issues/3)。M0 归档 Issue：[#1](https://github.com/z17587772-cpu/StudyCore/issues/1)。
- 原型的关键缺口：两道硬编码题、单选状态、静态统计、无真实题库/本地持久化/同步/AI/公式动画。
- Star 限制仍存在：当前 GitHub 工具集没有 star repository 写操作；研究清单已入库，点星需要通过 GitHub 页面手动完成。
