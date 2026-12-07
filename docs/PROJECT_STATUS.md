# StudyCore 项目状态

> 最后更新：2026-12-07

## 当前阶段

**当前执行：M3 — 本地知识树。M3-01 数据层在 PR #20（Draft）已通过 CI/CodeQL；M3-02 UI 在 PR #22（Draft）最新 head 7102dec 已通过 CI 与 CodeQL，待代码评审及真机验收。PR #18/#20/#22 均未合并；M0 原始 V1.0 PDF 归档仍有遗留。**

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

## 当前执行顺序

1. 按依赖顺序评审 PR #18 → PR #20 → PR #22；Draft 未经明确批准不得合并。
2. 完成 M3-02 知识树 UI 的交互审查、Android 真机验收与边界测试。
3. 继续规划知识点专题训练、掌握统计与题目筛选；云同步仍暂停。
4. 按依赖关系审查 PR #5、#14、#16、#17；PR 仍为 Draft 时不视为合并。
5. 继续跟踪 M0 原始 V1.0 PDF 二进制归档遗留项。


## 2026-12-07 补充：V0.1 原型已定位

- 找到 MagicPath 项目「StudyCore 智能高考学习系统」（项目 ID: `480352034239942656`），组件「StudyCore 可交互产品原型」（组件 ID: `480352069983809536`）。
- 已完成源码层面审查，记录在 [PROTOTYPE_AUDIT.md](PROTOTYPE_AUDIT.md)。保留 UI 骨架；不将单文件 demo 直接当作生产代码。
- M1 Issue：[#2](https://github.com/z17587772-cpu/StudyCore/issues/2)。开源验证 Issue：[#3](https://github.com/z17587772-cpu/StudyCore/issues/3)。M0 归档 Issue：[#1](https://github.com/z17587772-cpu/StudyCore/issues/1)。
- 原型的关键缺口：两道硬编码题、单选状态、静态统计、无真实题库/本地持久化/同步/AI/公式动画。
- Star 限制仍存在：当前 GitHub 工具集没有 star repository 写操作；研究清单已入库，点星需要通过 GitHub 页面手动完成。


## 2026-12-07 — M1 手机优先原型优化

- 用户明确：StudyCore 主要服务手机；桌面端为响应式次要体验。
- MagicPath 组件 `480352069983809536` 已提交新修订 `480359063587266560`，构建状态 completed。
- 手机布局：底部四栏导航；答题时隐藏主导航；答题操作区贴近底部；safe-area inset；360px 以下压缩布局；760px 以上显示桌面侧栏。
- 交互：题库关键词搜索、科目筛选、示例题进入答题、选择/提交/解析/下一题、今日任务完成状态。
- 本地状态：仅将演示任务状态、演示答题次数和主题偏好写入 localStorage；不等于正式题目持久化或离线数据库。
- 真实性：将未接入的正确率、错题量、连续学习天数显示为占位符，不再显示伪造的统计数字。
- 新增手机优先验收规范：`docs/MOBILE_UX_GUIDELINES.md`。
- 未完成：真实手机真机验收、IndexedDB/Dexie、本地题目/答题模型、离线题包、FSRS、同步、AI。当前构建完成不代表这些模块已实现。
- 下一步：先取得手机端预览并在 Android Chrome 检查窄屏/安全区/长题干，再拆分答题领域逻辑，建立 Dexie 本地数据层。


### M1 字体渲染复核补充（2026-12-07）

- 首次预览发现中文缺字形，出现方框；未将首次构建误判为验收通过。
- 已加入 Noto Sans SC Web Font，并复查第二次预览：中文标题、导航、卡片与说明文字正常显示。
- 最新 MagicPath revision：`480361068921765888`，build completed。
- 当前预览使用 Google Fonts 在线字体；正式离线版应优先使用 Android/iOS 系统 CJK 字体，并评估将可许可的 Noto Sans SC 字体子集打包到本地 assets，避免离线时依赖外网。
- 已完成的是构建与预览图检查；尚未完成用户 Android 真机触控/安全区/软键盘验收。


## 当前执行队列（2026-12-07）

1. [M1-02 手机真机验收](https://github.com/z17587772-cpu/StudyCore/issues/4)：优先在 Android Chrome 检查窄屏、安全区、触控、长题干和离线字体。
2. [M1-03 MagicPath 源码导入 GitHub](https://github.com/z17587772-cpu/StudyCore/issues/5)：将当前原型变成可 clone、可构建、可持续协作的代码仓库。
3. M2：公式展示验证（KaTeX）与本地数据层 spike（Dexie），需先确认前端工程已进入 GitHub。
4. M0 仍有原始 V1.0 PDF 二进制归档任务（Issue #1）；开源许可证/版本验证继续跟踪 Issue #3。

**执行原则**：手机体验优先；每个阶段遇到工具/技术限制先评估替代路径；不能完成的项目明确记为阻塞，不伪报完成。


## 2026-12-07 — M1 工程骨架迁移进展

- 创建分支：`feature/mobile-first-app-foundation`。
- 建立 React + TypeScript + Vite 工程骨架；迁入手机优先四栏导航、首页/题库/学习/我的、演示答题流程和响应式样式。
- 拆出 `src/domain/question.ts` 题目模型、校验与评分函数；`src/domain/question.test.ts` 添加 Vitest 初始测试。
- 增加 GitHub Actions workflow：npm install → npm test → npm run build。
- 修正判题边界：拒绝重复选择项；填空和题组未实现判分时显式报错，不静默给出错误结果。
- 创建 PR #5（草稿）：https://github.com/z17587772-cpu/StudyCore/pull/5
- 重要限制：当前执行环境无法运行 npm install/本地浏览器测试；CI workflow 尚未确认运行结果。PR 不可合并，直到 Actions 通过且代码审查完成。
- MagicPath 外部 API 配额已耗尽，当前无法继续调用远端导出/编辑；本轮通过已审查原型结构与源代码上下文建立 GitHub 工程替代迁移，不宣称是 MagicPath ZIP 导出。
- 插件候选已向用户提供连接入口：Supabase（云数据库/Auth/Storage）、PostHog（产品分析与错误追踪）、Figma（设计协作）；均未视为已连接。
- 下一步：检查 GitHub Actions 首次运行结果；添加 Playwright 手机 E2E；再实现 Dexie 本地数据层。


### CI 复核结果（2026-12-07）
- 最新 PR head：`155c2cb50c23e0ec66568443424b9a74db735156`。
- GitHub Actions `verify` 在 push 与 pull_request 两次触发均报告 `completed / success`。
- 运行记录：
  - https://github.com/z17587772-cpu/StudyCore/actions/runs/47673749026
  - https://github.com/z17587772-cpu/StudyCore/actions/runs/47673750826
- 该 CI 运行包含 `npm install`、`npm test`、`npm run build`；这证明当前提交通过了 CI，不等同于 Android 真机验收。
- 由于后续若再改代码会产生新 head，任何代码变更后必须重新检查最新提交的 checks。


## 2026-12-07 — 自动化测试与安全扫描补充

- 新增 Playwright 手机端 E2E：`playwright.config.ts`、`e2e/mobile.spec.ts`。
- 测试覆盖：390px 导航与答题流程；320/360/390/430px 首页和题库无横向溢出。
- CI 增加 Chromium 安装与 `npm run test:e2e`。
- 已加入 CodeQL JavaScript/TypeScript 静态分析和 Dependabot 每周依赖更新。
- 跟踪任务：
  - #6 Playwright 手机 E2E：https://github.com/z17587772-cpu/StudyCore/issues/6
  - #7 Dexie 本地数据库：https://github.com/z17587772-cpu/StudyCore/issues/7
  - #8 KaTeX 公式渲染：https://github.com/z17587772-cpu/StudyCore/issues/8
  - #9 Motion/SVG/Canvas 教学动画：https://github.com/z17587772-cpu/StudyCore/issues/9
  - #10 Supabase 云端账号/备份/同步：https://github.com/z17587772-cpu/StudyCore/issues/10
  - #11 产品分析与错误监控：https://github.com/z17587772-cpu/StudyCore/issues/11
  - #12 CodeQL/Dependabot：https://github.com/z17587772-cpu/StudyCore/issues/12
- 最新分支提交：`ef22b09e29bc127a47bb2c28cef2cf2e3560e43c`；CI 与 CodeQL 正在排队/运行，需以最终结果为准。
- MagicPath 外部 API 配额耗尽，无法从画布进一步导出。GitHub 源码迁移与后续交互以可复现工程为主；原型视觉对齐仍需后续复核。


## 2026-12-07 — 本地数据层与离线手机 PWA

### 已实现（分支待 PR 验证）
- 增加 Dexie 4.4.7 + IndexedDB；数据库 schema v1 包含 questions、attempts、mistakes、studyTasks、syncQueue。
- 演示题幂等写入 IndexedDB；题库读取改为本机数据库。
- 每次提交答案写入作答记录；错误答案累积错题次数，后续一次答对只记录最近正确时间，不自动删除错题，避免一次答对就误判为掌握。
- 本机正确率根据正确作答次数 / 总作答次数计算；错题数按未解决题目计数。
- 主题和界面偏好仍保留 localStorage；学习记录迁入 IndexedDB。
- fake-indexeddb 6.2.9 用于数据库单元测试，覆盖幂等种题、错误累计、作答统计。
- 增加 PWA manifest、SVG 图标、生产环境 Service Worker；首访后缓存应用外壳，支持离线重新打开。
- Playwright 切换到生产预览服务器，增加离线启动测试。
- CI 增加 npm audit JSON 报告 artifact，避免只看到漏洞数量而看不到受影响包。

### 当前验证
- 在早期提交中发现并修正两个问题：IndexedDB 不支持将 boolean 作为索引键；Vite 的 import.meta.env 类型缺少客户端声明。
- 上一轮 CI 曾因上述问题失败；随后修复后，最新 head `e91f08d907c452da73ba59d0de9f83534b67c5d0` 的 CI/CodeQL 正在执行。
- 不将早期失败隐藏：当前必须以最新 head 的 CI、Playwright 和 CodeQL 结果为准。
- npm install 先前报告 3 个依赖漏洞（1 moderate、2 critical）；新增 audit 详情报告后再逐个核对，禁止直接使用 `npm audit fix --force` 造成破坏性升级。

### 外部服务连接状态
- Supabase：账号可访问，但目前没有任何项目；创建云项目前需要用户确认组织与费用。
- PostHog：当前可访问的项目为 Default project；未将项目 token 写入仓库或前端，等待用户确认是否用于 StudyCore。
- Figma：连接可访问，但账号 seat 为 View；目前不能写入或创建设计文件。代码与 GitHub 仍是界面实现事实来源。
- Context：共享项目摘要已更新，跨助手继续以 GitHub 状态为准。


## 2026-12-07 — PWA 离线 E2E 失败定位与修复

- 最新提交 `2b286298` 的 npm install、Vitest、TypeScript/Vite build、Playwright 设备安装均通过；手机导航/答题流程及 320/360/390/430px 无横向溢出测试通过。
- 离线启动 E2E 失败点：Service Worker 的运行时缓存写入使用未等待的异步 `cache.put`，测试在页面已可见后立即断网重载，可能早于资源缓存完成。
- 已在提交 `761902371a883f393e89c24085b87bcb9db0735c` 将 Service Worker 缓存升级为 v2，并等待缓存写入完成后再返回响应；网络失败时回退到缓存导航页。
- CodeQL 在 `2b286298` 通过；旧提交的 Playwright 离线测试失败，修复提交后的新 CI 尚待结果。不能将该修复视为已通过。
- 下一步：检查新提交 CI/CodeQL；若离线 E2E 仍失败，继续读取 trace 与浏览器缓存状态。npm audit 报告 artifact 已生成，具体漏洞需在可读取 artifact 内容后核验。


## 2026-12-07 — 本地错题掌握状态控制

- 新增 `setMistakeResolved`：用户可明确标记错题已掌握，也可重新放回复习；单次答对仍不会自动结案。
- 新增 `resolvedAt` 时间戳，保留用户确认掌握的时间。
- 新增 `getUnresolvedMistakes`：按最近错误时间倒序返回未解决错题，并关联本地题目内容。
- 新增独立测试覆盖：标记掌握、重新打开、无错题时返回 false、错题列表排序与题目关联。
- 当前为本地数据层 API；尚未接入学习中心的可视化错题本页面，后续需在手机 UI 中完成浏览/标记流程。
- 此次修改后必须以最新 GitHub Actions 结果确认类型检查、单元测试和构建。


### 错题本手机界面补充

- 学习中心的「错题与难题」入口现已打开本地错题列表。
- 列表显示学科/章节、题目、最近错误时间和累计错误次数。
- 用户可显式点击「已掌握」将错题归档；不会因单次答对自动移出；数据仍保存在 IndexedDB。
- 增加 Playwright 手机端完整流程：答错 → 打开错题本 → 查看题干 → 确认掌握 → 空状态。
- 以上 UI 与 E2E 修改已提交；需等待最新 head 的 CI/CodeQL 结果。真机体验仍需 Android 设备验收。


## 2026-12-07 — 最新执行总览复核与 M7 错题闭环推进

- 最新分支 head `0b70db2c8c38eb9aeb6f616de5d6931e1e819601` 已复核：CI run `47711761977` 全部成功，包含 `npm test`、`npm run build`、Playwright Chromium 安装及 `npm run test:e2e`；CodeQL run `47711761963` 成功。
- PR #5 描述已更正为真实验证状态，仍保持 Draft；Android 真机验收与代码审查未完成，不合并。
- 计划表核对：工程骨架/本地数据库/错题列表已落地；错题复盘与原题重练属于 M7 错题本闭环，已建立 Issue #13（M7-01）。
- 新分支 `feature/mistake-review-loop` 从已验证 head 派生，实施错题复盘文本本地持久化、重新练习入口和自动化测试；本分支完成后独立 PR，避免与主线并行编辑冲突。
- 云端边界保持不变：不创建 Supabase 项目、不发送 PostHog 事件。
- 实现提交 `1f321525c8072b5b5b54c6571189a64fec207078` 的 CI run `47712246596` 已完整成功：Vitest、生产构建、Playwright Chromium 安装及手机端 E2E 均通过；CodeQL run `47712246621` 也成功。
- 已读取 npm audit artifact：Vitest 3.2.0 依赖树有 3 项发现（1 moderate、2 critical），位于 Vitest / @vitest/mocker / tinypool。PR #16 将 Vitest 升级至 4.1.12 后，最新 audit artifact 为 0 vulnerabilities，CI 与 CodeQL 均通过；PR #16 仍待评审。
- Android 真机验收仍需用户设备参与；PR #14 保持 Draft。


## 2026-12-07 — M2-02 手机公式渲染推进

- 按 V2.0 计划推进 M2：引入 KaTeX `^0.19.1`（MIT），采用本地 npm bundle，不依赖 CDN；CSS 与字体由 Vite 打包，首次加载后由现有 Service Worker 运行时缓存。
- 新增 `MathText` 与纯文本/数学片段解析器，支持 `$...$`、`$$...$$`、`\\(...\\)`、`\\[...\\]`；渲染选项显式 `trust: false`、`throwOnError: false`。
- 题干、解析与错题卡片接入公式渲染；演示题加入力的平衡矢量公式和氧化态电子变化公式。
- 手机长公式限制在独立横向滚动容器中，不允许撑宽页面；Playwright 覆盖 320px 视口及离线加载公式资源。
- 实现提交 `9f6e0aebfb75bd2ba40271aca608e5b6f966bc4c` 已通过 CI run `47713186319`：npm install、Vitest、生产构建、Playwright Chromium 安装、8 项手机端 E2E（包括 320px 长公式布局与离线字体/公式加载）全部成功；CodeQL run `47713186314` 成功。PR #17 仍为 Draft，待代码评审与后续真机验收。


## 2026-12-07 — V2.0 可行性审计

- 完成 PRD、V2.0 计划、架构、依赖研究、package.json 与 CI Node 版本核对。
- 新增 `docs/FEASIBILITY_AUDIT.md`：确认本地优先学习核心、答题、题库、错题、计划统计、SVG 演示和 PWA/Android 工程均可由 GPT 主导实现；真实云同步、真实 AI 服务、合法题源、真机验收和发布需外部授权/用户参与。
- 关键技术风险：仓库当前 CI 使用 Node 22；ts-fsrs 6.0.1 要求 Node >=24。M7 前必须选兼容版本或统一升级运行时。
- Capacitor 8 官方要求 Node 22+、Android Studio 2025.2.1+、SDK API 24+；后续主版本要求可能变化，M10 前重新锁定。
- M4 拆分为可先做的 M4-A（协议/Mock/冲突测试）和暂停的 M4-B（真实 Supabase 云项目）；保持不创建 Supabase、不发送 PostHog 事件。
- 估算 57–86 工程工作日；12–18 周只适用于全职且反馈/外部条件顺畅的目标，建议增加 20–30% 缓冲。


## 2026-12-07 — M2-03 共点力 SVG 教学演示（首例自动化验证通过）

- 已核验 PR #17 最新依赖提交 `0337b0a264fb96bee21cc350278f80520c7ef5ba` 的 CI run `47751258184` 与 CodeQL run `47751258246` 均为 completed/success。
- Issue #9 的第一例从独立分支 `feature/m2-03-resultant-force-svg` 开始，基于上述 PR #17 已验证 head；PR #17 分支保持不变。
- 新增 `src/domain/vectors.ts`：力的极坐标分量、矢量合成、合力大小/方向和平衡判断；新增 Vitest 覆盖垂直力、等大反向力和非平衡情况。
- 新增 `src/components/ForceResultantLab.tsx`：SVG 同点受力图、两个力的大小/方向调节、合力实时反馈、播放/暂停/单步/重置/速度控制；尊重 `prefers-reduced-motion`，并为 SVG 提供标题和动态描述。
- 学习中心嵌入首个物理演示，不引入额外运行时依赖；样式采用手机优先布局，保留 320px 窄屏和键盘焦点状态。
- Playwright 新增 320px 键盘操作/无横向溢出与减少动态效果测试。
- 最新 head `a67359542e92576ce67226693a1ff0b7732fae81` 的 CI run `47752126372` 与 CodeQL run `47752126327` 均 completed/success；CI 内 Vitest、生产构建、Playwright Chromium 安装及完整 E2E 全部通过。
- 首次 E2E 暴露了状态选择器过宽的问题（`<output>` 也匹配 status role），已在后续提交中缩小定位范围；修复后全套 E2E 通过。
- 尚未进行 Android 真机验收。第二例氧化还原电子转移示意准备继续在同一 Issue 分支开发。


## 2026-12-07 — M2-03 第二例氧化还原电子转移（自动化验证通过）

- 在 PR #18 同一功能分支新增 `src/domain/redoxTransfer.ts`，独立核算 5 个 Fe²⁺ 各失去 1 e⁻ 与 Mn(+7) 得到 5 e⁻ 的电子守恒关系；对负数和非有限输入进行校验。
- 新增 `RedoxTransferLab`：以酸性条件下 `MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O` 为例，逐个演示五个电子转移；展示氧化/还原半反应、氧化剂/还原剂、电子守恒；支持自动演示、暂停、上一步、单步、重置和速度控制。
- 尊重 `prefers-reduced-motion`：减少动态效果时禁用自动演示，手动步骤仍可用；SVG 提供标题/描述，进度使用可访问 progressbar。
- 新增 Vitest 电子守恒单元测试和 Playwright 360px 逐步控制、重置、无横向溢出及减少动态效果测试。
- 最新代码 head `27913167a1ea6384e1b2eb7acfa72a648dcc26bd` 的 CI run `47753545063` 与 CodeQL run `47753544970` 均 completed/success；CI 中 Vitest、生产构建、Playwright Chromium 安装和完整 E2E 全部通过。第二例不代表完成配平教学，仍需继续补充原子/电荷守恒解释与教学审查。


## 2026-12-07 — M3-01 知识树数据模型与 Dexie v2

- 新增稳定 ID 的 `KnowledgeNodeRecord`：章节节点为根节点，知识点必须有父节点；记录科目、类型、排序、描述和时间戳。
- `Question.knowledgePointIds` 为可选字段，兼容尚未分类的旧题目；Dexie v2 为题目新增多值索引，并新增 `knowledgeNodes` 表。
- 保留 Dexie v1 声明；v1→v2 升级保留 questions、attempts、mistakes、studyTasks 和 syncQueue 原有数据，不批量重写题目。
- 新增 `knowledgeTreeRepository`：节点创建/更新/安全删除、排序树查询、题目多知识点关联与反向查询；阻止跨学科父子关系、孤儿节点、循环引用、章节被当作知识点关联，以及删除仍被引用的节点。
- 新增填充数据的 v1→v2 迁移测试和知识树 Repository 约束测试。
- 首次 CI 暴露 Dexie MultiEntry 查询参数误用（schema 声明的 `*` 不应放入 where 查询字段）；已修复并重新运行。
- 最新代码 head `dc5fc104935471b6c561fb9b8924a2ea6169dc46` 的 CI run `47754264465` 和 CodeQL run `47754264480` 均成功：Vitest、生产构建、Playwright E2E 和 CodeQL 全部通过。
- PR #20 为 stacked Draft PR，基于 PR #18；尚未合并。当前阶段未创建云项目、未启用遥测、未进行 Android 真机验收。


## 2026-12-07 — M3-02 本地知识树 UI 接入

- Issue #21：建立 M3-02 范围；分支 feature/m3-02-knowledge-tree-ui 从 PR #20 head 877b38cf2bc3705d67fc67dfe86c7ccf002fa2b9 派生。
- Draft PR #22：https://github.com/z17587772-cpu/StudyCore/pull/22，基于 PR #20；PR #18、#20、#22 均保持未合并。
- 新增 KnowledgeTreeManager：数学/物理/化学/英语切换，章节与知识点创建/编辑/安全删除，树节点展开/折叠与选中详情。
- UI 通过 knowledgeTreeRepository 访问数据；新增 getQuestionsBySubject，知识点可与同科目题目建立/移除多对多关联，保存至 Dexie/IndexedDB。
- 题目关联复选框采用乐观 UI 更新；IndexedDB 写入失败时回滚，避免受控状态与异步写入竞争。
- 新增 Playwright 两项知识树 E2E：节点 CRUD、题目关联、刷新持久化、禁止删除有子节点的章节、320px/360px 无横向溢出；新增 repository 科目查询 Vitest。
- 首轮 CI 暴露一个 checkbox 状态时序问题；已定位并修复。最终 head 7102dec99727c25bc8e81a29e0b24eaa5f234114：CI run 47756092710 success（14/14 E2E、Vitest、生产构建）；CodeQL run 47756092698 success。
- 未新增运行时依赖；未创建 Supabase 项目、未启用云同步、未发送 PostHog 事件；未进行 Android 真机验收。


## 2026-12-07 — M3-02 并发读取审查修复

- 复核 PR #22 的组件、Repository、E2E 与差异文件；未发现已有 GitHub review 或 inline review thread。
- 发现知识树科目切换/组件卸载时，较早发起的 IndexedDB 读取可能晚于新请求返回并覆盖当前科目视图。
- 提交 `0cf2041126206ad157165016e794ed2817cc834c` 为知识树读取加入请求序号与当前科目校验，并在 effect 清理时使未完成请求失效。
- 该提交后的 CI/CodeQL 尚未从 GitHub Actions 获取到新 run；之前 head `bf81c4df3e05ae1a2a542aae3c0a05659fef2bbb` 的 CI `47756346591` 与 CodeQL `47756346590` 均成功，但不能替代新 head 验证。
- PR #22 继续保持 Draft；Android 真机验收仍待用户设备执行。PR #18/#20/#22 均未合并。


## 2026-12-07 — M3-02 并发读取修复验证完成

- 修复提交 `0cf2041126206ad157165016e794ed2817cc834c` 后，最新文档 head `b8627ea4e41f7745cd0873dfd0c85ae835d35e9f` 的 CI run `47759124587` 与 CodeQL run `47759124610` 均已完成并成功。
- CI 的 npm install、依赖审计、Vitest、生产构建、Playwright Chromium 安装与完整 E2E 均通过；CodeQL TypeScript/JavaScript 分析成功。
- PR #18 的 CI/CodeQL（`47753712486`/`47753712427`）与 PR #20 的 CI/CodeQL（`47755645910`/`47755645911`）复核均成功。
- PR #22 仍无代码 review/inline review thread，仍为 Draft；Android 真机验收未执行，Issue #21 保持 open。
- 依赖层另发现 PR #20 Repository 未限制知识点父节点必须为章节，已在 Issue #19 记录后续修复建议；该项不由 M3-02 分支直接改写，避免跨分支同时编辑。


## 2026-12-07 — M3-02 关联并发保护与最终代码验证

- 发现同一道题快速关联不同知识点时，组件基于旧题目快照提交整组 ID 可能覆盖并发写入。
- Repository 新增 `setQuestionKnowledgePointLink`：在 Dexie read-write transaction 内读取最新 Question，原子添加/移除单个知识点，校验知识点存在、类型及同科目约束，并返回最新关联集合。
- KnowledgeTreeManager 改为逐项调用该原子接口；写入失败或题目消失时重新读取题目列表，避免乐观 UI 状态残留。
- 新增 Vitest 并发测试：对同一道题并发添加两个知识点，验证两项均保留，并验证移除其中一项后另一项仍存在。
- 代码 head `a007d01c9e931116b5b9d68e98721eb22e589d5a` 的 CI run `47759413626` success（npm install、依赖审计、Vitest、生产构建、Playwright Chromium 安装、完整 E2E）；CodeQL run `47759413642` success。
- PR #22 继续 Draft；没有 GitHub review submissions 或 inline review threads。Android 真机验收仍待实际设备。
- PR #20 Repository 的父节点类型校验缺口已记录于 Issue #19，需在上游分支单独修复后再按 stacked PR 顺序同步。
