# 工程基线决策记录

## 2026-12-07：从设计原型进入可维护工程

### 已决定
- 使用 React + TypeScript + Vite，承接已有 MagicPath React 原型，避免无收益的 Vue/React 双栈迁移。
- 先交付移动网页/PWA，再评估 Capacitor Android 封装；手机端是第一验收对象。
- 题目模型、答案判定和 UI 分离；题型枚举预留单选、多选、判断、填空、题组。
- 本地优先：优先 Dexie/IndexedDB，服务端只做账户、备份、同步和 AI 代理。
- 云后端候选 Supabase（PostgreSQL/Auth/Storage/Edge Functions），尚未创建项目、数据库或连接密钥。
- PostHog 候选用于匿名化产品分析、错误与会话问题排查；正式接入前需最小化采集并关闭不必要的个人数据。
- Figma 候选用于后续界面设计协作；当前已有 MagicPath 原型，不重复建立第二套设计事实来源。
- GitHub Issues/PR/Actions 作为代码与任务事实来源；Context 用于跨助手长期决策记忆，不替代 GitHub。
- 动效应服务于题目理解（力学运动、受力变化、函数图像），优先 CSS/SVG/Canvas/轻量交互，不把动画库当作核心依赖。

### 迁移方式
MagicPath 当前组件 API 配额已用尽（工具返回 quota exceeded），无法继续从其远端导出/验证新修订。为避免项目停摆，使用已审查的组件结构与源代码上下文，在 GitHub 建立 React 工程基线；后续恢复 MagicPath 配额后再核对视觉差异。这是替代迁移，不声称直接导出了 MagicPath 项目包。

### 当前实现边界
- 现有题目仍是两道演示题。
- localStorage 只保存 UI 原型状态，不作为正式题目/作答数据层。
- 单选判题函数已拆出并有单元测试；多选类型仅预留领域模型和判分测试。
- 填空/题组尚不支持判分，函数明确拒绝静默误判。
- GitHub Actions workflow 已提交，必须等实际运行后才能说 CI 通过。
- 目前尚未执行本地 npm install、测试或生产构建。

### 后续顺序
1. 让 CI 首次通过，并做手机浏览器验收。
2. Dexie 本地数据库与 repository 层。
3. KaTeX 公式显示和题目媒体。
4. 错题记录、复习调度（评估 ts-fsrs）。
5. Supabase 云端认证/备份/同步，先设计冲突处理与隐私规则。
6. PostHog 最小化遥测、错误跟踪。
7. 动效实验室：SVG/Canvas 受力图与物理过程演示。
