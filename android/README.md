# 高中英语学习工具 Android 壳

这是第一阶段的 Android WebView APK：应用启动后加载用户提供的 Muse 分享页面。

## 当前边界

- 需要网络连接；当前版本不是离线版。
- 英语词汇、课文、翻译、闪卡和自测等功能仍由 Muse 页面提供。
- Muse 页面或分享权限发生变化时，应用内容可能无法加载。
- 只允许 Muse 域名在应用内导航；其他外部链接交给系统浏览器。
- 当前 GitHub Actions 生成的是可安装的 debug APK，不是 Play 商店签名版。

## 构建

在 GitHub Actions 中运行 **Android English Tool APK** 工作流，成功后下载 artifact：
`high-school-english-tool-debug-apk`。

本地构建要求 Java 17、Android SDK 35 和 Gradle 8.9：

```bash
cd android
gradle assembleDebug
```


Build compatibility note: UI visibility and progress updates are routed through `UiCompat.java` to keep Java Android view setter calls explicit across Kotlin compiler versions.
