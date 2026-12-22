---
title: "Build, Test and Release"
sidebar_label: "Build, Test and Release"
---

# Build, Test and Release

<cite>

**Files referenced in this document**
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [build.gradle.kts (root)](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [version_map.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [gradle/wrapper/gradle-wrapper.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties)
- [.github/workflows/build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [config/checkstyle/checkstyle.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml)
- [FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt)
- [FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt)
- [FCL/src/test/java/com/mio/controlconverter/RealLayoutStressTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/RealLayoutStressTest.kt)
- [FCL/src/test/resources/controlconverter/zl2_default_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/zl2_default_layout.json)
- [FCL/src/test/resources/controlconverter/output_go.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/output_go.json)
- [FCL/src/test/resources/controlconverter/test_fcl_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/test_fcl_layout.json)

</cite>

## Contents
1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Architecture overview](#architecture-overview)
5. [Detailed component analysis](#detailed-component-analysis)
6. [Dependency analysis](#dependency-analysis)
7. [Performance considerations](#performance-considerations)
8. [Troubleshooting guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendix: common command quick reference](#appendix-common-command-quick-reference)

## Introduction
This chapter covers "build, test and release". It starts from the Gradle build system, the AGP/R8/KSP version overrides, ABI splits and JRE asset trimming, checksum file generation, checkstyle checks, the Gradle Wrapper and global JVM argument configuration; it then explains the androidTest / junit test strategy and the meaning of the control converter resources; finally it gives the CI release pipeline, the signing artifact output locations, and developer debugging tips and common troubleshooting.

## Project structure
The repository is a multi-module Gradle project: `settings.gradle.kts` declares the main application module `:FCL` and several library modules `:Terracotta`, `:ZipFileSystem`, `:LWJGL` and its submodules named by version number. The root `build.gradle.kts` centrally declares plugins and overrides the R8 version, `gradle/libs.versions.toml` provides unified version orchestration, and `gradle.properties` sets the global JVM arguments and the AndroidX switches.

```mermaid
graph TB
    subgraph "Root project"
        Settings["settings.gradle.kts"]
        RootBuild["build.gradle.kts (root)"]
        Props["gradle.properties"]
        Versions["gradle/libs.versions.toml"]
        Wrapper["gradle-wrapper.properties"]
        VersionMap["version_map.json"]
        CI[".github/workflows/build.yml"]
    end

    subgraph "Modules"
        FCL[":FCL (app)"]
        Terracotta[":Terracotta"]
        ZipFS[":ZipFileSystem"]
        LWJGL[":LWJGL parent module"]
        LW333[":LWJGL:lwjgl-3.3.3"]
        LW341[":LWJGL:lwjgl-3.4.1"]
    end

    Settings --> FCL
    Settings --> Terracotta
    Settings --> ZipFS
    Settings --> LWJGL
    LWJGL --> LW333
    LWJGL --> LW341
    RootBuild --> FCL
    Versions --> RootBuild
    RootBuild --> FCL
    CI --> FCL
    VersionMap --> FCL
```

**Diagram sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts (root):1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

**Chapter sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts (root):1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)

## Core components

### Build system and AGP / R8 / KSP version overrides
- AGP 8.13.2 is managed uniformly by the `agp` entry of `gradle/libs.versions.toml` and distributed to each module through aliases such as `libs.plugins.android.application`.
- The Kotlin compiler version is 2.4.10; the KSP version 2.3.12 is defined in the `ksp` entry of `gradle/libs.versions.toml`.
- Since D8/R8 8.13.19 bundled with AGP 8.13 only supports up to Kotlin 2.3, while this project uses Kotlin 2.4, the root `build.gradle.kts` explicitly overrides R8 to 9.4.17 through `buildscript { dependencies { classpath("com.android.tools:r8:9.4.17") } }`, so that it is compatible with Kotlin 2.4 artifacts.

**Chapter sources**
- [build.gradle.kts (root):1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

### ABI splits and `-Parch=` / `-Darch=` parameter control
- The `splits` block in `FCL/build.gradle.kts` reads `System.getProperty("arch", "all")`, enables the `abi {}` slice only when it is not `all`, and maps the input name to the corresponding CPU variant: `arm`→`armeabi-v7a`, `arm64`→`arm64-v8a`, `x86`→`x86`, `x86_64`→`x86_64`.
- Gradle arguments prefer the `-Darch=<value>` passed on the command line; otherwise they fall back to the `arch=arm64` branch in `local.properties` (that branch writes back the JVM system property), and then default to `all`. So the effective order is: command line `-Darch` → `local.properties arch` → default `all`.
- `testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"` and `testBuildType = "fordebug"` in `androidTest`, together with the `fordebug` build type, make the installed package carry the `.debug` suffix to avoid conflicting with the original package.

**Chapter sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### `filterJreAssets` trims JRE assets by architecture
- `FilterJreAssets` is a custom Sync task whose source directory is `src/main/jreAssets`; its output directory is injected into `variant.sources.assets` as a generated source.
- When `arch != "all"`, the task executes `exclude { it.name.startsWith("bin-") && it.name != "bin-$arch.tar.xz" }`, keeping only the `bin-<arch>.tar.xz` corresponding to the target architecture, which reduces the APK size.
- The task explicitly declares its input through `inputs.property("arch", arch)`, ensuring it reruns when the architecture changes and avoiding leftovers of the previous architecture's artifacts (the comment explicitly points out that Sync's up-to-date check does not include copy spec filter rules).

```mermaid
flowchart TD
    Start(["Build starts"]) --> ReadArch["Read System.getProperty('arch', 'all')"]
    ReadArch --> IsAll{"arch == 'all' ?"}
    IsAll -->|Yes| StaticAssets["Inject src/main/jreAssets as a static source"]
    IsAll -->|No| RegisterSync["Register filterJreAssets (Sync task)"]
    RegisterSync --> ExcludeBin["Filter JRE archives by bin-<arch>.tar.xz"]
    ExcludeBin --> AddGenDir["Inject outputDir as a generated source into variant.sources.assets"]
    StaticAssets --> MergeAssets["mergeAssets merges the assets"]
    AddGenDir --> MergeAssets
    MergeAssets --> End(["Proceed to the subsequent packaging steps"])
```

**Diagram sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### `updateBuiltinJarSha1` checksum file generation
- The `updateBuiltinJarSha1` task traverses `MioLibPatcher.jar` and `MioLaunchWrapper.jar` under `src/main/assets/game`, computes the lowercase hexadecimal hash with `MessageDigest.getInstance("SHA-1")`, and writes it into a `.sha1` file of the same name; if the content is identical to the existing file, writing to disk is skipped.
- The task binds all `merge*Assets` tasks through `tasks.matching { it.name.matches(Regex("merge.*Assets")) }.configureEach { dependsOn(updateBuiltinJarSha1) }`, ensuring the `.sha1` is renewed automatically after the built-in jars are updated, thus avoiding repeated unpacking at runtime caused by expired checksums.

**Chapter sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### checkstyle code style checks
- The standard `checkstyle` plugin is applied, with `toolVersion = "10.12.5"`, and the rule set points to `config/checkstyle/checkstyle.xml`.
- Since AGP does not provide a Java SourceSetContainer, the `checkstyle` task is registered manually, with `source(layout.projectDirectory.dir("src/main/java"))`, `include("**/*.java")`, `maxErrors = 0` and `maxWarnings = 0`.
- Rule set design principles: take the upstream HMCL rules as the skeleton, do not check line length, do not require javadoc, do not ban star imports; ported/third-party code (`lwjgl`, `libsdl`, `fakefx`) is excluded through `BeforeExecutionExclusionFileFilter`; new code is recommended to follow the Android Studio default formatting.

**Chapter sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [config/checkstyle/checkstyle.xml:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml#L1-L30)

### Gradle Wrapper and `gradle.properties`
- The Gradle Wrapper version is 8.14.4 (binary distribution); the download address comes from the official service, and distribution URL verification is enabled.
- `gradle.properties` sets `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8`; it also enables `android.useAndroidX=true` and `android.nonTransitiveRClass=true`, and turns off the injected testOnly marker to avoid confusing installation with a real device.

**Chapter sources**
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)

## Architecture overview
The diagram below shows the complete chain from triggering the build, environment injection and build variants to artifact output.

```mermaid
sequenceDiagram
    participant Dev as "Developer / CI"
    participant Gradle as "Gradle build"
    participant AGP as "Android Gradle Plugin"
    participant R8 as "R8 shrink/optimize"
    participant Sign as "Signing tool"
    participant Output as "Artifact directory"

    Dev->>Gradle: ./gradlew assembleRelease -Darch=all
    Gradle->>AGP: Resolve settings + build scripts
    AGP->>Gradle: Read gradle.properties (JVM args)
    Gradle->>Gradle: Read FCL_KEYSTORE_PASSWORD and other environment variables
    Gradle->>AGP: Create fordebug/release/debug variants
    AGP->>R8: Compile bytecode and run R8 (overridden to 9.4.17 by the root script)
    R8-->>AGP: Shrunk bytecode
    AGP->>Sign: Sign with key-store.jks / debug-key.jks
    Sign-->>Output: Generate FCL-*-versionName-abi.apk
    Output-->>Dev: Upload/install artifacts
```

**Diagram sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)

## Detailed component analysis

### Release pipeline and version_map.json
- `version_map.json` is a JSON array; each entry contains the `type`, `versionCode`, `versionName`, `date`, `description` (a list of multilingual texts), `netdiskUrl` and `url` fields. In the CI workflow, changes to `version_map.json` are ignored by path so that they do not trigger a build.
- `FCL/build.gradle.kts` provides the `updateMap` task, which replaces the `versionCode`, `versionName`, `date` and `url` fields in the map file according to the current `defaultConfig` and the system date, keeping the manifest consistent with the in-app version.
- The default values of `versionCode`/`versionName` are set to `1353`/`1.3.5.3` in `defaultConfig`.

```mermaid
erDiagram
  VERSION_MAP {
    string type
    int versionCode
    string versionName
    string date
    array description
    string netdiskUrl
    string url
  }
```

**Diagram sources**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

**Chapter sources**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### CI workflow `.github/workflows/build.yml`
- Trigger conditions: `pull_request`, `push` on any branch (ignoring workflows, md and version_map.json), `workflow_dispatch`, `workflow_call`.
- The matrix variable `arch: ["all", "arm", "arm64", "x86", "x86_64"]`, with `fail-fast: false` enabled.
- Environment variable injection: `FCL_KEYSTORE_PASSWORD`, `CURSE_API_KEY` and `OAUTH_API_KEY` come from GitHub Secrets and are read by `FCL/build.gradle.kts`.
- Build steps: repository checkout (depth 0, submodules recursive), Setup JDK 17 (Temurin, cache Gradle), and choosing `assembleRelease` (`if: repository_owner == 'FCL-Team' && event_name != 'pull_request'`) or `assemblefordebug` according to the repository owner and the event, both with `-Darch=${{ matrix.arch }} --no-daemon`.
- Upload stage: `actions/upload-artifact@v6`, name `app-${matrix.arch}`, path `FCL/build/outputs/apk/*/*`.

**Chapter sources**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

### `fordebug` build type and applicationIdSuffix
- `fordebug` inherits from `debug`, additionally sets `applicationIdSuffix = ".debug"`, and uses the separate `FCLDebugKey` signing configuration (`debug-key.jks`, password `FCL-Debug`, alias `FCL-Debug`).
- It also overrides the FileProvider authority through `resValue("string", "file_browser_provider", "com.tungsten.fcl.debug.provider")` to avoid conflicting with the main package.
- Both `release` and `debug` disable obfuscation (`isMinifyEnabled = false`), with signing corresponding to `FCLKey` and `FCLDebugKey` respectively; `configureEach` uniformly injects the `app_version`, `curse_api_key` and `oauth_api_key` resource items.

**Chapter sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

### Multi-ABI APK merging and natives cleanup notes
- In non-`all` mode, after the `merge${variant}Assets` task, the subdirectories of other ABIs under `assets/app_runtime/lwjgl/<version>/natives` and `assets/app_runtime/jna/<version>/natives` are deleted according to the target ABI, preventing size bloat. The task declares its input through `inputs.property("lwjglArch", arch)` to ensure it reruns when arch changes.
- LWJGL natives are located at `assets/app_runtime/lwjgl/<version>/natives/<abi>` of the aar, and JNA natives at `assets/app_runtime/jna/<version>/natives/<abi>`; neither goes through AGP's `abiFilters`, so they need to be trimmed manually here.
- The final APK file name is rewritten through `variant.outputs.forEach` to `FCL-${buildType}-${versionName}-${abi}.apk`, making it easy to identify the ABI.

**Chapter sources**
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### Test strategy

#### androidTest: VersionCacheTest
- It uses the `AndroidJUnit4` runner to verify the full derived data population of `VersionCache`, fingerprint incremental reuse (unchanged entries reuse the same instance across `refresh`), recomputing only that version after the source changes, `invalidate` cold loading, and the Mutex coalescing behavior of concurrent `refresh`.
- The test setup creates a Profile under a temporary cache directory; the teardown calls `VersionCache.invalidate(profile)` and recursively deletes the temporary directory.

**Chapter sources**
- [FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt:1-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L1-L135)

#### junit test (com.mio / com.tungsten)
- `testImplementation("junit:junit:4.13.2")` brings in JUnit 4; the related test implementations are listed in `dependencies` of `FCL/build.gradle.kts`.
- The test sources are distributed in `FCL/src/test/java/com/mio/...` and `FCL/src/test/java/com/tungsten/...`, for example `mio/controlconverter/ControlConverterTest.kt`, `mio/controlconverter/RealLayoutStressTest.kt`, `tungsten/fcl/game/FCLGameLauncherTest.java`, `tungsten/fcl/setting/LayoutMetadataScannerTest.kt`, etc.

**Chapter sources**
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

#### controlconverter test resource meanings
- `output_go.json`: the expected layout reference generated on the Go side, used to compare the conversion results.
- `zl2_default_layout.json`: the ZL second-version default layout baseline.
- `test_fcl_layout.json`: FCL's own test layout sample, participating in the bidirectional comparison of the control converter.
- These resources serve as input/assertion baselines, helping verify that layout file format compatibility (FCL ↔ Go ↔ ZL2) does not regress with refactoring.

**Chapter sources**
- [FCL/src/test/resources/controlconverter/zl2_default_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/zl2_default_layout.json)
- [FCL/src/test/resources/controlconverter/output_go.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/output_go.json)
- [FCL/src/test/resources/controlconverter/test_fcl_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/test_fcl_layout.json)

## Dependency analysis

```mermaid
graph LR
    subgraph "Version catalog"
        VLT["gradle/libs.versions.toml"]
    end

    subgraph "Gradle layer"
        SETTINGS["settings.gradle.kts"]
        ROOTBUILD["build.gradle.kts (root)"]
        FCLBUILD["FCL/build.gradle.kts"]
        PROPS["gradle.properties"]
    end

    subgraph "Modules"
        FCL[":FCL"]
        TERRA[":Terracotta"]
        ZIPFS[":ZipFileSystem"]
        LW[":LWJGL parent module"]
        LW333[":LWJGL:lwjgl-3.3.3"]
        LW341[":LWJGL:lwjgl-3.4.1"]
    end

    VLT --> ROOTBUILD
    VLT --> FCLBUILD
    SETTINGS --> ROOTBUILD
    SETTINGS --> FCL
    SETTINGS --> TERRA
    SETTINGS --> ZIPFS
    SETTINGS --> LW
    LW --> LW333
    LW --> LW341
    PROPS --> ROOTBUILD
    ROOTBUILD --> FCLBUILD
    FCLBUILD --> FCL
```

**Diagram sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts (root):1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

**Chapter sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

## Performance considerations
- `org.gradle.jvmargs=-Xmx2048m` in `gradle.properties` allocates memory to the Gradle Daemon, avoiding OOM in large multi-module builds.
- `filterJreAssets` and deleting redundant natives by ABI after `mergeAssets` significantly reduce the size of non-full-ABI APKs.
- `updateBuiltinJarSha1` only writes to disk when the content changes (`if sha1File.takeIf { it.isFile }?.readText() != sha1`), reducing disk IO; and its output is not explicitly declared, avoiding package dependency verification errors triggered by consumers such as lintVitalAnalyze.
- `nonTransitiveRClass=true` restricts the R class namespace of libraries, reducing the R class size.
- Room schemas are exported to the `schemas` directory, making future migrations possible without regenerating the database.

[This section is general guidance and does not analyze specific files]

## Troubleshooting guide

### FAQ quick reference

| Issue | Possible cause | Investigation and resolution |
| --- | --- | --- |
| Build failure (Kotlin 2.4 incompatible with R8) | R8 8.13.19 bundled with AGP 8.13 does not support Kotlin 2.4 | Confirm that `classpath("com.android.tools:r8:9.4.17")` is declared in the root `build.gradle.kts`; when upgrading AGP/Kotlin, the minimum R8 requirement must be rechecked |
| Resource filtering error (leftover JRE of the old architecture) | `filterJreAssets` does not explicitly declare the `arch` input | Make sure `inputs.property("arch", arch)` exists; rebuild once after switching `-Darch` |
| R8 obfuscation problems (missing symbols / startup exceptions) | Third-party native libraries were mixed in or natives were deleted by mistake | Check `packaging.pickFirsts += listOf("**/libbytehook.so")`; do not delete the target ABI directories that are dynamically loaded inside the `mergeAssets` hook |
| Signing failure (keystore missing / empty password) | No `pwd` in `local.properties` or the environment variables are not injected | Locally `pwd=FCL-xxx` is required; CI must configure the Secrets `FCL_KEYSTORE_PASSWORD`, `CURSE_API_KEY`, `OAUTH_API_KEY` |
| fordebug and release installation conflict | `applicationIdSuffix` not in effect | Confirm that the `.debug` suffix is set in the `fordebug` build type |
| CI did not trigger a build | The path filter of the PR/push ignored it | Note that `paths-ignore` excludes `.github/workflows/**`, `**.md` and `version_map.json`; modifying other files will trigger it |

### Environment variables and secret injection
- `FCL_KEYSTORE_PASSWORD`: the signing keystore password, which takes precedence over `local.properties.pwd`.
- `CURSE_API_KEY` / `OAUTH_API_KEY`: injected as the `curse_api_key` / `oauth_api_key` string resources through `resValue`, also supporting the `curse.api.key` / `oauth.api.key` fallback in `local.properties`.

### logcat filters and native crash stacks
- When debugging, logcat can be filtered by the package name `com.tungsten.fcl` (release/debug) or `com.tungsten.fcl.debug` (fordebug), together with a tag filter (such as `fcl` or `c++`) to precisely locate native-side logs.
- Native crash stacks are usually located in `/data/tombstones/` or the application crash report; combine `logcat -b all` with the JNI frames in the crash log to locate the corresponding module in the `jni` directory.

### Signing and artifact output
- The signing configurations `FCLKey` (`../key-store.jks`) and `FCLDebugKey` (`../debug-key.jks`) are located in the parent directory of the project; `minSdk` 26 and above uniformly enable the v2+v3 signing scheme (v1 is disabled).
- Artifact output location: `FCL/build/outputs/apk/<buildType>/<variant>/*`; the natives trimming and ABI file name rewriting after `mergeAssets` are both completed within that flow.

**Chapter sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)

## Conclusion
The build system of FoldCraftLauncher is centered on Gradle: modules are registered through `settings.gradle.kts`, versions are unified by `gradle/libs.versions.toml`, and the root `build.gradle.kts` overrides the R8 version, supporting the combination of AGP 8.13.2, Kotlin 2.4.10 and KSP 2.3.12. `filterJreAssets` and the `mergeAssets` hook together complete the per-ABI trimming of the JRE archives and the LWJGL/JNA natives; `updateBuiltinJarSha1` keeps the built-in jar checksums stable; `updateMap` and `version_map.json` keep the release manifest consistent. Tests cover the key behaviors of `VersionCache` in androidTest and the control converter resource comparison in junit; the CI workflow produces multi-ABI artifacts in one pass through the matrixed `-Darch`. Developers can quickly locate problems through environment variable secret injection, logcat filtering and tombstone stacks.

[This section is a summary and does not analyze specific files]

## Appendix: common command quick reference

| Scenario | Command |
| --- | --- |
| Build the release APK (all ABIs) | `./gradlew assembleRelease` |
| Build the release APK of a specific ABI | `./gradlew assembleRelease -Darch=arm64` |
| Build the fordebug APK (debugging) | `./gradlew assembleFordebug` |
| Run only the checkstyle check | `./gradlew :FCL:checkstyle` |
| Run unit tests | `./gradlew :FCL:test` |
| Run instrumentation tests (based on fordebug) | `./gradlew connectedAndroidTest` |
| Update `version_map.json` | `./gradlew :FCL:updateMap` |
| Generate `*.sha1` checksum files | `./gradlew updateBuiltinJarSha1` |
| Clean the build cache | `./gradlew clean` |

[This section is general guidance and does not analyze specific files]
