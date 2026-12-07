# StudyCore

**手机优先的个人高考学习系统**。手机是第一使用场景，桌面端是响应式增强体验。

## 当前状态

当前开发成果分布在多个未合并的 Draft PR / 功能分支中；main 不是最新可用功能快照。请先查看 docs/PROJECT_STATUS.md、docs/plans/02-studycore-plan-v2.0.md 和 GitHub PR 列表。未合并 PR 不代表正式发布。

### 已实现于开发分支（仍待评审/合并）
- 手机优先首页、题库、学习中心、个人设置四个入口
- 演示答题流程与题目领域模型
- Dexie / IndexedDB 本地题目、作答与错题数据层
- 错题本：掌握状态、复盘记录、原题重练
- PWA manifest、Service Worker 与离线应用外壳
- KaTeX 本地打包的公式渲染，支持题干/解析/错题卡片与窄屏公式滚动
- Vitest 单元测试、Playwright 手机端 E2E、GitHub Actions、CodeQL、Dependabot

### 尚未完成
正式多题型题库和答题引擎、完整知识树、FSRS、交互式物理/化学动画、学习计划、AI 服务、云同步、用户认证、Android 原生封装与真机验收。演示题和演示统计不能当作正式数据。

## 本地开发

要求 Node.js >= 20.19。

```bash
npm install
npm run dev
npm test
npm run build
npm run test:e2e
```

## 目录
- src/domain：题目类型、校验和评分逻辑
- src/data：本地数据库与演示题
- src/App.tsx：当前应用界面与交互
- src/styles.css：手机优先响应式样式
- docs：产品、架构、计划、研究与验收规范
- CLAUDE.md：Claude Code 项目指令与协作约束

## 工程原则
1. 手机优先：先验收 360–430 CSS px。
2. 本地优先：先实现可靠的本地数据库，再做云同步。
3. 领域逻辑与界面分离，判题规则必须有自动化测试。
4. 数据来源、授权和 AI 生成标记必须可追溯。
5. 每个里程碑在 GitHub Issue/PR 中记录实现范围、测试结果和已知限制。
6. Supabase 项目创建暂停；未获用户明确授权不得创建。未获明确授权不得向 PostHog 发送事件。