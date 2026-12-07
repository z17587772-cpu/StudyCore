# 开源项目研究与集成指南

> 这是候选清单，不代表所有项目已集成。采用前必须复核上游版本、许可证、依赖许可证、维护状态和平台兼容性。

## 推荐技术栈与用途

|项目|仓库|用途|许可证（需复核）|决策|
|---|---|---|---|---|
|Dexie.js|https://github.com/dexie/Dexie.js|IndexedDB 本地题库与作答数据|Apache-2.0|M3 采用候选|
|KaTeX|https://github.com/KaTeX/KaTeX|公式展示|MIT|M2 采用候选|
|MathLive|https://github.com/arnog/mathlive|数学公式输入|MIT|按需评估|
|ts-fsrs|https://github.com/open-spaced-repetition/ts-fsrs|错题间隔复习调度|MIT|M7 采用候选|
|Capacitor|https://github.com/ionic-team/capacitor|将 Web 应用封装为 Android App|MIT|M10 采用候选|
|H5P Question Set|https://github.com/h5p/h5p-question-set|交互题组与测验设计参考|仓库声明需逐项核验|仅参考|
|unibest|https://github.com/feige996/unibest|uni-app/Vue3 工程脚手架|MIT|暂不采用，避免双前端栈|
|uview-plus|https://github.com/ijry/uview-plus|uni-app UI 组件|MIT|暂不采用|
|Exameow|https://github.com/heshengtao/exameow|本地优先 AI 出题产品思路|需检查上游 LICENSE|研究参考，不直接作为底座|

## 具体怎么用

### 1. Dexie.js：离线题库与作答

安装（M3 开始时执行，不提前加依赖）：

```bash
npm install dexie
```

最小示例：

```ts
import Dexie, { type Table } from 'dexie';

type Attempt = {
  id: string;
  questionId: string;
  answer: string[];
  submittedAt: number;
  synced: boolean;
};

class StudyCoreDB extends Dexie {
  attempts!: Table<Attempt, string>;

  constructor() {
    super('StudyCoreDB');
    this.version(1).stores({
      attempts: 'id, questionId, submittedAt, synced'
    });
  }
}

export const db = new StudyCoreDB();
```

答题提交先写本地：

```ts
await db.attempts.put({
  id: crypto.randomUUID(),
  questionId,
  answer: selectedOptionIds,
  submittedAt: Date.now(),
  synced: false
});
```

集成要点：schema 版本升级；索引按题目、知识点、时间和同步状态设计；答题先落本地，再由同步队列上传；不能把 IndexedDB 当作唯一备份。

### 2. KaTeX：公式展示

安装：

```bash
npm install katex
```

React 组件应将题库中受信任/经过清洗的 LaTeX 字符串交给 KaTeX 渲染，并加载 KaTeX CSS。不要将未经清洗的任意 HTML 注入 DOM。测试分式、根式、矩阵、上下标、长公式、化学离子符号及移动端换行。离线场景需把 CSS 和字体资源打包缓存。

### 3. MathLive：复杂公式输入（后续）

```bash
npm install mathlive
```

只在确实需要学生输入复杂数学表达式时引入。先做移动端键盘、中文输入法冲突、复制粘贴、表达式序列化与判分规范 spike；普通填空题不必默认使用它。

### 4. ts-fsrs：错题复习调度

```bash
npm install ts-fsrs
```

在每张错题卡片上保存调度状态和复习历史；用户复习后根据评分更新下一次复习时间。算法输出只负责“何时复习”，不代替题目知识点掌握度评估。上游当前主版本对 Node 运行时有要求，安装时检查 README/engines 并锁定兼容版本。

### 5. Capacitor：Android 封装（后期）

```bash
npm install @capacitor/core @capacitor/cli
npx cap init
npm install @capacitor/android
npx cap add android
```

先确保 PWA 在 Android 浏览器运行稳定，再封装；重点测试本地数据库、文件导入、状态栏、安全区域、键盘、离线缓存与升级迁移。

### 6. H5P / Exameow / uni-app

这些作为交互题型、产品思路或备选技术研究，不在 MVP 直接复制其完整项目。逐项核对 LICENSE、依赖树、数据模型、维护活跃度和二次开发成本。

## GitHub 收藏（Star）状态

本仓库保存候选项目清单与集成说明，便于 GPT/Claude 协作查阅。**本轮连接器未提供给仓库点 Star 的写操作**（读取接口为 GET、文件写入接口不包含 star API），因此没有声称已替用户点星。可通过下列链接打开项目后点击 GitHub 页面右上角 Star：

- https://github.com/dexie/Dexie.js
- https://github.com/KaTeX/KaTeX
- https://github.com/arnog/mathlive
- https://github.com/open-spaced-repetition/ts-fsrs
- https://github.com/ionic-team/capacitor
- https://github.com/h5p/h5p-question-set

## 集成顺序

M2：KaTeX → M3：Dexie → M7：ts-fsrs → M10：Capacitor。MathLive 由实际公式输入需求触发。H5P/Exameow 只作研究，不进入初始依赖。


## 2026-12-07 官方文档核验补充

- Dexie 官方文档的安装命令为 `npm install dexie`；仓库页面标注 Apache-2.0。参考：https://dexie.org/docs/Download 、https://github.com/dexie/Dexie.js
- KaTeX 官方仓库提供 `katex.render` 与 `katex.renderToString`；使用时需同时加载 CSS 和字体文件；仓库标注 MIT。参考：https://github.com/KaTeX/KaTeX
- ts-fsrs 当前 v6 安装说明要求 Node.js >=24；npm 页面当前显示 6.0.1。项目后端运行时需考虑 Node 24 基线，安装前锁定版本。参考：https://github.com/open-spaced-repetition/ts-fsrs 、https://www.npmjs.com/package/ts-fsrs
- Capacitor 要按主版本区分：v8 官方文档要求 Node.js 22+、Android Studio 2025.2.1+ 和 Android SDK API 24+；当前 main/latest 文档对应的更新主版本可能要求 Node.js 24+。将 Capacitor 延后到 M10，届时锁定主版本并复核工具链。参考：https://capacitorjs.com/docs/v8/getting-started/environment-setup 、https://capacitorjs.com/docs/v8/android 、https://capacitorjs.com/docs/getting-started/environment-setup
- Capacitor 可加入现有 Web 项目，但要求 package.json、独立 web assets 目录及含 head 的 index.html；基本流程是安装 core/cli、npx cap init、安装 @capacitor/android、npx cap add android、npx cap sync。参考：https://capacitorjs.com/docs/getting-started

> 版本与环境要求会随主版本变化；本节是核验日期的快照，不替代依赖锁文件和 CI 环境检查。


## 2026-12-07 补充：自动化验收、UI 动效与云端排障

### Playwright — 手机浏览器自动化测试
- 仓库：https://github.com/microsoft/playwright
- 官方设备模拟文档：https://playwright.dev/docs/emulation
- 适用：模拟手机 viewport、userAgent、touch 能力，自动检查 320/360/390/430px 布局、导航、答题提交流程和横向溢出。
- 决策：作为下一阶段 E2E 测试候选；先让基础 CI 稳定，再增加 Playwright，避免首个工程 PR 同时引入太多依赖。

### Motion for React — UI 与 SVG 动画
- 仓库：https://github.com/motiondivision/motion
- 官方文档：https://motion.dev/docs/react
- SVG 动画：https://motion.dev/docs/react-svg-animation
- 当前官方文档展示 React/SVG 动画、手势、布局过渡和可控时间线；项目 README 标注 MIT。
- 决策：用于页面过渡、拖拽/点按反馈和 SVG 受力图动画；简单状态变化仍优先 CSS，复杂物理实验可用 SVG/Canvas 自定义渲染。需尊重 prefers-reduced-motion，限制同时运行的动画数量，低端手机避免重型 WebGL。
- 版本在实施时重新核验，不在本轮未经测试地加入依赖。

### Sentry JavaScript SDK — 错误追踪候选
- 仓库：https://github.com/getsentry/sentry-javascript
- Supabase 集成说明：https://supabase.com/docs/guides/observability/sentry-monitoring
- 适用：捕获前端异常、React 渲染错误与性能问题；与 Supabase 的客户端调用可关联追踪。
- 决策：与 PostHog 功能有部分重叠。首期优先选择一种错误监控主方案，避免双重采集和重复成本；PostHog 目前作为候选分析/错误平台，Sentry 作为专门错误监控备选。

### Supabase JS — 云端数据访问
- 仓库：https://github.com/supabase/supabase-js
- 官方 JS 参考：https://supabase.com/docs/reference/javascript/introduction
- 官方仓库说明其 JS SDK 覆盖数据库、Auth、Realtime、Storage、Edge Functions。
- 决策：适合作为云端账号、备份、同步与文件服务候选；必须配合 Row Level Security，禁止把 service-role 密钥放到前端。离线主流程仍由本地 Dexie 数据层承担。

### 选型结论
- 本地数据库：Dexie（优先）
- 云端：Supabase（候选，等待用户连接账号/项目）
- 单元测试：Vitest（已加入初始工程）
- 手机 E2E：Playwright（下一步）
- 动效：CSS + Motion for React + SVG/Canvas（按场景选择）
- 错误监控：PostHog 或 Sentry（二选一后再接入）
- 设计协作：现阶段继续 MagicPath；Figma 作为可选协作工具，不建立平行设计事实来源


## 2026-12-07 可行性审计校正：Node 与 Capacitor 版本

- 当前项目 CI 使用 Node 22；`ts-fsrs@6.0.1` 的 npm 官方页面明确要求 Node.js >=24。M7 集成前必须做运行时决策：要么选兼容 Node 22 的 ts-fsrs 版本，要么统一升级 package engines、CI 和开发环境至 Node 24。
- Capacitor 版本要求不能写成一个笼统的“当前版本”。Capacitor 8 官方文档要求 Node 22+、Android Studio 2025.2.1+、Android SDK API 24+；更新主版本可能改变要求。M10 实施时先锁定主版本再复核环境。
- Android-only 构建需要 Android Studio 和 Android SDK；Android Studio 会提供合适 JDK，不要求单独安装 JDK。iOS 原生构建才需要 macOS/Xcode。
- 本项目暂定 Node 22 LTS 为当前前端/CI 基线；FSRS 和 Capacitor 的最终主版本在各自阶段 spike 后决定，不提前把未来依赖强行加入。
