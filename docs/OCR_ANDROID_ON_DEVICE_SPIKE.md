# M5 Android 端侧 OCR 可行性 Spike

> Draft 0.3｜2026-12-09  
> 关联：PR #30、Issue #23、OCR Benchmark Protocol。  
> 状态：官方资料调研与验证计划；没有下载模型、构建 APK、运行推理或完成 Android 真机测试。

## 1. 决策摘要

将 **PP-OCRv6 tiny/small + ONNX Runtime Android** 纳入 StudyCore 的端侧文字 OCR 候选，优先开展独立、可丢弃的 Android spike；不直接接入现有 React/Vite/PWA 主应用。

理由：
- PaddleOCR 官方提供 PP-OCRv6 Android Demo，采用 ONNX Runtime，SDK 与 Demo 分离，并支持 AAR 集成。
- 官方 Android 文档列出 PP-OCRv6 small/tiny 检测与识别模型。
- PP-OCRv6 的 tiny/small/medium 参数规模分别约 1.5M/7.7M/34.5M，适合建立轻量级对照组。
- 这证明存在官方 Android 示例路径，不证明其在 StudyCore 目标设备上的速度、内存、温升、耗电或识别质量已经达标。

**初步角色划分：**
- PP-OCRv6 tiny/small：端侧印刷文字 OCR 基线，重点测速度、内存与可用性。
- PP-OCRv6 medium：较高质量对照组；只有设备实测允许时才考虑。
- Pix2Text-MFR：公式区域专项候选，不替代整页文字/版面识别。
- PaddleOCR-VL-1.8：桌面/服务器整页解析对照组；不作为手机首选。
- PDF.js：原生文本 PDF 的零模型基线。

## 2. 官方证据与边界

1. [PaddleOCR 官方 Android 部署文档](https://www.paddleocr.ai/latest/en/version3.x/inference_deployment/cross_platform/android_deployment.html) 展示 PP-OCRv6 Android Demo，包含 Kotlin/Jetpack Compose 示例、独立 SDK、ONNX Runtime 推理、AAR 集成，以及检测/识别分阶段计时。
2. 文档列出 PP-OCRv6 small/tiny 的检测与识别模型下载入口；其示例环境要求 Android Studio、JDK 17、Kotlin 2.1、minSdk 26、ONNX Runtime 1.21.1、OpenCV 4.5.3。
3. [PP-OCRv6 官方模型卡](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_det) 及 [tiny recognizer](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_rec) 声明 Apache-2.0。最终采用时仍须固定检测/识别 checkpoint 的不可变 revision、文件 hash、配置和 NOTICE。
4. 官方报告的 Apple M4、Intel Xeon、NVIDIA 测试只作上游参考，不得转写成 Android 性能结论。
5. [官方 Android 示例源码](https://github.com/PaddlePaddle/PaddleOCR/tree/main/deploy/android_demo) 的实际目录/接口应在 spike 开始时再次固定 commit；不得直接复制未审查的整个 Demo 进入 StudyCore。

## 3. StudyCore 集成边界

现阶段只允许建立独立验证工程或临时分支，不修改主应用运行时依赖，不更改 Dexie schema，不上传用户文档。

建议边界：

```
用户选择本地图片
       |
       v
本地预处理 / 页面方向
       |
       v
PP-OCRv6 ONNX (Android SDK)
       |
       v
识别文本 + 区域坐标 + 置信信息
       |
       v
本地 OCR Draft（临时结果）
       |
       v
用户逐项校对 / 人工确认
       |
       v
后续 Q1/Q2 完成后再进入受控导入流程
```

- OCR 结果只能是 Draft，不得自动创建正式 Question。
- 公式/化学式/物理图示不因文字 OCR 成功而视为保真；需要专门识别与人工校对。
- 所有输入在本地处理；不得上传到远端服务，不创建 Supabase，不启用云同步。
- 不把 Android 原生 AAR 当成 Web/PWA 可直接加载的 JavaScript 包。
- 如果后续考虑 ONNX Runtime Web/WASM/WebGPU，必须另立兼容性、内存、模型大小和浏览器支持 spike。

## 4. 最小验证矩阵

| 维度 | 必测项目 | 记录内容 |
|---|---|---|
| 设备 | 至少一台目标 Android 设备及一台较低资源设备 | SoC、RAM、Android 版本、设备型号 |
| 模型 | tiny 与 small；medium 仅作可选对照 | checkpoint revision、SHA-256、模型文件大小 |
| 输入 | 原创授权样本；清晰/轻度倾斜/低对比 | 输入 hash、分辨率、页数 |
| 质量 | 中文正文、数字、题号、选项、关键符号 | CER、题号/选项准确性、关键符号错误数 |
| 速度 | 冷启动、模型加载、检测、识别、端到端 | 中位数、P95、分阶段耗时 |
| 资源 | 峰值内存、CPU、温升、耗电、安装体积 | 实测值与测试环境 |
| 稳定性 | 连续多页、前后台切换、取消、低内存 | 崩溃、ANR、超时、恢复结果 |
| 隐私 | 飞行模式/网络关闭验证 | 是否发生任何网络请求；本地文件生命周期 |

测试样本必须来自 StudyCore 原创 Gold Set 或具有明确书面授权的材料。不得用未经许可的教辅、学校试卷或商业题库。

## 5. 验收门槛（待实测后定量）

以下是必须报告的项目，不预设虚构阈值：
- 至少 30 页合法 Gold 样本，且每科/版面类型有分层。
- 两人独立标注、差异仲裁、source hash 与页面 hash 一致。
- tiny/small 在同一设备、同一输入、同一预处理条件下比较。
- 单独报告正文 CER、题号/选项、关键符号错误、人工修订时间。
- 单独报告冷启动、模型加载、P50/P95、峰值内存、温升和耗电。
- 网络关闭情况下完成推理；不发生文档上传。
- 所有输出保留为 Draft；没有审核 UI 与 Q1/Q2 前不得导入正式题库。

不以 Apple M4 或桌面 GPU 数据替代 Android 真机数据。

## 6. 风险与退出条件

- **集成成本**：官方 Demo 是 Kotlin/Android SDK，不是 React 插件；若桥接成本过高，保留独立处理工具，不污染主应用。
- **模型体积与内存**：以真实 APK/模型包体积和目标设备峰值内存决定 tiny/small 是否可用。
- **公式质量**：PP-OCRv6 通用文字 OCR 不等于公式结构识别；公式区域单独评估 Pix2Text 等专用模型。
- **许可证**：代码、ONNX 权重、配置文件、字典、OpenCV、ONNX Runtime 和打包 NOTICE 分别核验。
- **性能**：低端设备卡顿、过热或系统回收时，退回桌面离线批处理；手机仅承担拍摄、上传到本地处理队列、人工校对。
- **隐私**：无法证明离线或权限边界时停止 spike，不采集真实学生资料。

## 7. 下一步

1. 固定 PaddleOCR 官方 Android Demo commit 与 PP-OCRv6 tiny/small ONNX revisions。
2. 对 SDK、模型、OpenCV、ONNX Runtime、Gradle 插件分别生成许可证/NOTICE 清单。
3. 准备原创 Gold Set 后，在独立 Android 工程做 tiny/small 对照。
4. 报告真实设备结果，再决定是否值得设计 React Native/Capacitor bridge 或继续独立工具路线。

**本文件不代表 Android OCR 已实现、模型已下载、应用已集成或真机测试已通过。**


## 8. Web/PWA 路径的单独门禁

Android SDK/AAR 方案只覆盖原生 Android。若 StudyCore 继续以 React/Vite/PWA 为主入口，必须单独评估浏览器端的 ONNX Runtime Web：
- WebAssembly 与 WebGPU 分别记录兼容性、线程/SharedArrayBuffer 要求、内存峰值和模型加载时间。
- 以 Android Chrome 实际版本和目标设备 GPU/CPU 为准，不用桌面 Chrome 数据代替。
- Service Worker 缓存模型文件前，先评估存储配额、版本更新、缓存失效和用户清理行为。
- 浏览器 OCR 与原生 Android SDK 的结果必须在同一 Gold 集上分别测量；不可混为同一运行环境。
- 在独立 spike 通过前，不增加 onnxruntime-web、模型文件或 WASM 资产到正式应用。


## 9. 2026-12-09 官方 PP-OCRv6 Android 路线复核

本轮直接核对了 PaddleOCR 官方仓库中的文件，而不只依赖搜索摘要。当前已核实上游 Android 示例代码结构，但模型与依赖的完整 SBOM 仍未完成：

- Android 部署文档：`docs/version3.x/inference_deployment/cross_platform/android_deployment.md`，Git blob `69008d3b33db5239fcba180e3b2bd8fd2b924768`。
- Android SDK 构建配置：`deploy/ppocr-android/ppocr-sdk/build.gradle.kts`，Git blob `1a220e392e168efb2b32377855934908b1411692`。
- 版本目录：`deploy/ppocr-android/gradle/libs.versions.toml`，Git blob `b13db7c021f46ac1589f81d1910db6f8d7d867a0`。
- SDK 公开入口：`PaddleOCR.kt`，Git blob `6d934906241f8bc3713ea40b8d9e3720cf4c285e`。

已确认官方 Android SDK/Demo 的关键集成信息：
- 项目位置为 `deploy/ppocr-android/`，SDK 与 Demo 分离，支持源码依赖和 AAR。
- `minSdk=26`；Java/Kotlin JVM target 17。
- Kotlin 2.1.0、AGP 8.7.3、ONNX Runtime Android 1.21.1、OpenCV 4.5.3、Coroutines 1.9.0。
- 模型由检测与识别两部分组成；识别侧还需要 `inference.yml`。
- SDK 接口接受 Bitmap 或 ByteArray，结果含文本、置信度、区域坐标和分阶段耗时，并提供 release 生命周期接口。

这比“有一个 Android Demo”更具体，但仍然只是上游源码结构与配置核对，不是 StudyCore 已经集成或构建通过。

### 9.1 需要修正的旧路径

此前草稿曾引用 `deploy/android_demo`。当前官方文档和仓库 README 指向 `deploy/ppocr-android`，本文件已更正。后续 spike 必须以实际固定的上游 commit 为准。

### 9.2 模型和依赖许可证边界

- PaddleOCR 项目根目录 LICENSE 声明 Apache-2.0。
- PP-OCRv6 tiny/small 的 ONNX 检测与识别 Hugging Face 模型卡均标注 Apache-2.0（检索日期 2026-12-09）。
- ONNX Runtime 仓库 LICENSE 声明 MIT。
- 以上不等于所有二进制、第三方依赖、训练数据和模型派生物都自动获得相同许可。OpenCV Android Maven artifact、具体模型 revision、模型配置/字典、字体和 transitive dependencies 仍需逐项登记。
- 当前没有下载模型，也没有固定 Hugging Face revision 或模型 SHA-256。

官方入口：
- [PP-OCRv6 Android deployment](https://www.paddleocr.ai/latest/en/version3.x/inference_deployment/cross_platform/android_deployment.html)
- [PaddleOCR Android SDK source](https://github.com/PaddlePaddle/PaddleOCR/tree/main/deploy/ppocr-android)
- [PP-OCRv6 tiny detection ONNX](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_det_onnx)
- [PP-OCRv6 tiny recognition ONNX](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_rec_onnx)
- [PP-OCRv6 small detection ONNX](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_det_onnx)
- [PP-OCRv6 small recognition ONNX](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx)
- [ONNX Runtime license](https://github.com/microsoft/onnxruntime/blob/main/LICENSE)

本轮不宣称 Android APK 已构建、模型已下载、真机推理已完成或性能达标。


## 10. Immutable PP-OCRv6 model revision manifest

Four model repositories now have full immutable revisions recorded in `docs/PP_OCRV6_MODEL_PINNING_MANIFEST.json`:
- tiny detection: `2ba1506c0380b8f0b03dd142459aac66d4421f6c`
- tiny recognition: `2612ab37152ae0a677521bae4e1e3d4fb4cf7c30`
- small detection: `28fe5895c24fd108c19eb3e8479f4ab385fbfc62`
- small recognition: `b8f84f0b80c529de40b4fbb3544b84fa7233a513`

Each model card declares Apache-2.0. Detection and recognition are separate artifacts. The revision pins are immutable, but binary/config downloads, file SHA-256, runtime execution and complete dependency SBOM are still outstanding. Do not treat the revision manifest as product approval.


## 11. Android dependency license inventory

The official SDK's direct runtime dependencies and the demo-only dependencies now have a preliminary license inventory in `docs/PP_OCRV6_ANDROID_DEPENDENCY_LICENSE_INVENTORY.md`. Direct metadata indicates ONNX Runtime Android 1.21.1 MIT; OpenCV 4.5.3, Coroutines 1.9.0, AndroidX Core KTX 1.15.0 and Coil Compose 2.7.0 Apache-2.0. This does not yet cover every transitive dependency or packaged native binary. A resolved SBOM and NOTICE bundle remain mandatory before integration/distribution.
