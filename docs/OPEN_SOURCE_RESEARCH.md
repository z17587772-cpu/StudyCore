# 开源项目研究与集成指南

> 这是候选清单，不代表所有项目已集成。采用前必须复核上游版本、许可证、依赖许可证、维护状态和平台兼容性。

## 推荐技术栈与用途

|项目|仓库|用途|许可证（需复核）|决策|
|---|---|---|---|---|
|Dexie.js|https://github.com/dexie/Dexie.js|IndexedDB 本地题库与作答数据|Apache-2.0|M3 采用|
|KaTeX|https://github.com/KaTeX/KaTeX|公式展示|MIT|M2 采用|
|MathLive|https://github.com/arnog/mathlive|数学公式输入|MIT|按需评估|
|ts-fsrs|https://github.com/open-spaced-repetition/ts-fsrs|错题间隔复习调度|MIT|M7 候选；v6 需 Node 24，当前运行时需协调|
|Capacitor|https://github.com/ionic-team/capacitor|将 Web 应用封装为 Android App|MIT|M10 候选|
|H5P Question Set|https://github.com/h5p/h5p-question-set|交互题组与测验设计参考|逐项核验|仅参考|
|Moodle|https://github.com/moodle/moodle|成熟题库、测验和导入机制参考|GPL-3.0-or-later（核验上游）|只参考数据组织，不引入整套系统|
|unibest|https://github.com/feige996/unibest|uni-app/Vue3 工程脚手架|MIT|暂不采用，避免双前端栈|
|uview-plus|https://github.com/ijry/uview-plus|uni-app UI 组件|MIT|暂不采用|
|Exameow|https://github.com/heshengtao/exameow|本地优先 AI 出题产品思路|需检查上游 LICENSE|研究参考，不直接作为底座|
|Motion for React|https://github.com/motiondivision/motion|React 动画|MIT（需复核版本）|按需采用|
|Playwright|https://github.com/microsoft/playwright|浏览器自动化测试|Apache-2.0|测试工具候选/现有测试体系|

## 题库采集、OCR 与数据集候选（2026-12-07 新增）

|项目/标准|仓库或官网|主要用途|采用策略|主要风险/待验证|
|---|---|---|---|---|
|PaddleOCR|https://github.com/PaddlePaddle/PaddleOCR|中文 OCR、版面与文档识别|Q3 优先 benchmark|模型体积、部署、表格/公式效果、模型及依赖许可|
|Pix2Text|https://github.com/breezedeus/Pix2Text|数学公式与混排文档识别|Q3 优先 benchmark|公式准确率、模型依赖、部署成本和许可证|
|Docling|https://github.com/docling-project/docling|PDF/Office 文档结构化与表格抽取|第二轮比较|与 OCR 重叠、中文效果、资源占用|
|PDF.js|https://github.com/mozilla/pdf.js|浏览器端 PDF 预览、页码定位|前端候选|不是语义 OCR 或题目解析器|
|QTI|https://www.1edtech.org/standards/qti|题目与测验交换格式|Q2/QTI 兼容性研究|版本差异、题型和媒体映射|
|GAOKAO-Bench|https://github.com/OpenLMLab/GAOKAO-Bench|高考题型、能力维度和评测研究|仅研究结构和评测|逐项核验题目数据的来源与再分发权|
|GAOKAO-Bench-Updates|https://github.com/OpenLMLab/GAOKAO-Bench-Updates|更新数据研究|仅研究|数据许可、答案和解析完整性待核验|
|gaokao_math_corpus|https://github.com/TsubameHata/gaokao_math_corpus|高考数学题目语料研究|仅研究|数据集内容许可不等于代码许可|

### 题库数据使用红线

- 仓库代码许可证与题目/图片/解析/数据集内容的版权是两回事。
- 任何数据集进入正式题库前，必须单独核验数据来源、授权范围、署名义务、衍生作品限制和再分发权限。
- 许可不明的数据仅可用于受限研究，不得打包发布或自动导入正式题库。
- 不允许把公开可访问误认为可复制、修改或再分发。

## 具体怎么用

### 1. Dexie.js：离线题库与作答

安装（仅在对应阶段执行）：

```bash
npm install dexie
```

集成要点：schema 版本升级；索引按题目、知识点、时间和同步状态设计；答题先落本地；事务保证关联更新；不能把 IndexedDB 当作唯一备份。

### 2. KaTeX：公式展示

```bash
npm install katex
```

加载 KaTeX CSS 和字体；测试分式、根式、矩阵、上下标、长公式、化学离子符号及移动端换行。离线场景需将 CSS 和字体资源纳入本地缓存。不要把未经清洗的任意 HTML 注入 DOM。

### 3. MathLive：复杂公式输入（后续）

只在学生确实需要输入复杂数学表达式时引入。先验证移动端键盘、中文输入法、复制粘贴、表达式序列化与判分规范。

### 4. ts-fsrs：错题复习调度

算法只负责复习时机，不代替知识点掌握度评估。当前 v6 需要 Node.js >=24；在项目运行时/CI 未协调前不得直接升级。

### 5. Capacitor：Android 封装（后期）

先确保 PWA 在 Android 浏览器运行稳定，再封装；重点测试本地数据库、文件导入、状态栏、安全区域、键盘、离线缓存与升级迁移。当前主线不提前引入。

### 6. OCR 工具链：独立处理，不塞进 APK

- PaddleOCR：优先处理中文正文、版面与基础表格。
- Pix2Text：补充数学公式、上下标和混排识别。
- Docling：作为 PDF/Office 结构化解析的对照候选。
- PDF.js：在浏览器中显示原卷并定位题目区域。
- 所有识别输出先进入 Question Draft 和人工审核区，不直接写入正式题库。

先用人工标注的小样本比较准确率、吞吐、模型体积、依赖和授权；达到门槛再实现适配器。

### 7. H5P / Moodle / QTI / Exameow

参考题型组织、导入导出和测验体验，不直接复制完整平台。优先定义 StudyCore 自己的 Question schema，再实现 QTI 等交换格式适配，避免外部格式成为内部数据库模型。

## 当前采用顺序

- 已有技术主线：M2 KaTeX → M3 Dexie/知识树 → M5 题库导入与审核 → M6 答题 → M7 错题复习 → M10 Android 封装。
- Q3 OCR：先 benchmark，不提前增加运行时依赖。
- MathLive、H5P、Moodle、Exameow：研究或按需采用，不进入初始运行依赖。

## GitHub Star 状态

当前连接器没有仓库 Star 写操作。本文件只保存收藏候选链接，不声称已替用户点 Star。

## 版本与环境核验快照（2026-12-07）

- Dexie 官方安装：`npm install dexie`；仓库声明 Apache-2.0。参考：https://dexie.org/docs/Download 、https://github.com/dexie/Dexie.js
- KaTeX 仓库声明 MIT；使用时需 CSS 和字体。参考：https://github.com/KaTeX/KaTeX
- ts-fsrs v6 文档要求 Node.js >=24；安装前锁定兼容版本。参考：https://github.com/open-spaced-repetition/ts-fsrs
- Capacitor 当前文档要求 Node.js 24+；Android 需 Android Studio 与 SDK。参考：https://capacitorjs.com/docs/getting-started/environment-setup
- 本轮 GitHub 元数据读取接口未返回新候选项目的 SPDX 字段，因此 PaddleOCR、Pix2Text、Docling、GAOKAO-Bench 等的许可证状态均应以其当前 LICENSE、模型许可和数据许可文件复核，不在本文件推测。

> 版本与环境要求会随主版本变化；此节为核验快照，不替代依赖锁文件、许可证文件和 CI 检查。
