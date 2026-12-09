# PP-OCRv6 Android Direct Dependency License Inventory

> Draft 0.1 · 2026-12-09  
> Source: official PaddleOCR Android SDK and Demo version catalog/build files.  
> Status: direct dependency metadata review; not a complete transitive SBOM or redistribution approval.

## 1. Official upstream dependency baseline

The official `deploy/ppocr-android/gradle/libs.versions.toml` pins:
- AGP 8.7.3; Kotlin 2.1.0.
- ONNX Runtime Android 1.21.1.
- QuickBird OpenCV Android 4.5.3.
- Kotlin Coroutines 1.9.0.
- AndroidX Core KTX 1.15.0.
- Demo-only: Compose BOM 2024.12.01, Activity Compose 1.9.3, Lifecycle 2.8.7, Coil Compose 2.7.0.
- Android instrumentation/test dependencies: runner 1.2.0, ext JUnit KTX 1.2.1, test monitor 1.7.2, JUnit 4.13.2.

The SDK module directly depends on ONNX Runtime, OpenCV, Coroutines and AndroidX Core KTX. Compose and Coil are in the demo app, not the core SDK module.

## 2. Direct license metadata review

| Component | Exact version | Declared license | Evidence | Review state |
|---|---:|---|---|---|
| ONNX Runtime Android | 1.21.1 | MIT | Maven Central POM metadata + upstream LICENSE | Direct metadata checked |
| QuickBird OpenCV Android | 4.5.3 | Apache-2.0 | Maven Central POM metadata; OpenCV says 4.5.0+ uses Apache-2.0 | Direct metadata checked |
| Kotlin Coroutines Android | 1.9.0 | Apache-2.0 | Maven Central POM metadata | Direct metadata checked |
| AndroidX Core KTX | 1.15.0 | Apache-2.0 | AndroidX release and artifact metadata | Direct metadata checked |
| Coil Compose (Demo only) | 2.7.0 | Apache-2.0 | Maven Central POM metadata | Direct metadata checked |
| Android Gradle Plugin | 8.7.3 | Apache-2.0 | Artifact metadata | Build tool, not shipped |
| Kotlin Gradle Plugin | 2.1.0 | Apache-2.0 | Artifact metadata | Build tool, not shipped |
| Compose/Activity/Lifecycle (Demo only) | catalog-pinned | Apache-2.0 family | Official AndroidX/Compose artifact metadata must be captured per resolved artifact | Partial |
| Instrumentation and JUnit | catalog-pinned | Mixed; JUnit 4 is EPL-1.0 | Test-only dependency metadata must be included in development SBOM | Partial |

## 3. Source links

- [ONNX Runtime Android 1.21.1 Maven metadata](https://central.sonatype.com/artifact/com.microsoft.onnxruntime/onnxruntime-android/1.21.1)
- [QuickBird OpenCV Android 4.5.3 Maven metadata](https://central.sonatype.com/artifact/com.quickbirdstudios/opencv/4.5.3)
- [OpenCV license by version](https://opencv.org/license/)
- [Kotlin Coroutines Android 1.9.0 Maven metadata](https://central.sonatype.com/artifact/org.jetbrains.kotlinx/kotlinx-coroutines-android/1.9.0)
- [AndroidX Core KTX 1.15.0 metadata](https://mvnrepository.com/artifact/androidx.core/core-ktx/1.15.0)
- [Coil Compose 2.7.0 Maven metadata](https://central.sonatype.com/artifact/io.coil-kt/coil-compose/2.7.0)
- [AGP 8.7.3 metadata](https://mvnrepository.com/artifact/com.android.tools.build/gradle/8.7.3/changes)

## 4. Remaining SBOM gates

The review is not complete until:
1. Resolve the exact dependency graph using the upstream Android project at a pinned commit.
2. Generate an SBOM (CycloneDX or SPDX) including all transitive runtime and build/test dependencies.
3. Archive the exact POM/module metadata and license/NOTICE text for every resolved artifact.
4. Inspect the packaged AAR/APK contents and native libraries, including OpenCV and ONNX Runtime binaries.
5. Verify model/config/dictionary files at their pinned Hugging Face revisions and record file SHA-256.
6. Confirm all required notices can be included in StudyCore distribution.

No Android SDK source has been copied into StudyCore; no model weights have been downloaded; no APK has been built. This inventory does not approve distribution.
