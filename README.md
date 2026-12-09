# StudyCore

**手机优先的个人高考学习系统**。手机是第一使用场景，桌面端是响应式增强体验。

## 当前状态

当前分支 `feature/mobile-first-app-foundation` 建立了 React + TypeScript + Vite 应用骨架，并将已审查原型的核心页面与演示答题流程迁入 GitHub。该分支尚待 CI 与 PR 审查，不代表已发布。

### 已有
- 手机优先首页、题库、学习中心、个人设置四个入口
- 独立答题页、单选演示题、提交与解析
- 本机主题/偏好保存（localStorage）；作答与错题保存（Dexie/IndexedDB）
- 题目领域类型与评分函数初版
- Vitest 单元测试初版
- GitHub Actions 构建、Vitest 与 Playwright 手机端 E2E 工作流
- CodeQL 静态分析与 Dependabot 周期依赖更新

### 尚未接入
正式题库、错题复习算法、真实统计、云同步、用户认证、AI 服务、KaTeX、动画实验、错误监控和 Android 原生封装。演示题与本机演示统计不能当作正式数据。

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
- `src/domain`：题目类型、校验和评分逻辑
- `src/data`：当前演示题
- `src/App.tsx`：交互原型
- `src/styles.css`：手机优先响应式样式
- `docs`：产品、架构、计划、研究与验收规范

## 工程原则
1. 手机优先：先验收 360–430 CSS px。
2. 本地优先：先实现可靠的本地数据库，再做云同步。
3. 领域逻辑与界面分离，判题规则必须有自动化测试。
4. 数据来源、授权和 AI 生成标记必须可追溯。
5. 每个里程碑在 GitHub Issue/PR 中记录实现范围、测试结果和已知限制。
