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
