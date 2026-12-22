---
title: "构建系统"
sidebar_label: "构建系统"
---

# 构建系统

<cite>

**本文引用的文件**
- [顶层 build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [LWJGL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts)
- [Terracotta/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts)
- [ZipFileSystem/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [LWJGL/3.3.3/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts)
- [LWJGL/3.4.1/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts)
- [gradle-wrapper.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties)

</cite>

## 目录

1. [项目结构](#项目结构)
2. [核心组件](#核心组件)
3. [架构总览](#架构总览)
4. [详细组件分析](#详细组件分析)
5. [依赖关系分析](#依赖关系分析)
6. [构建命令速查](#构建命令速查)
7. [性能与增量构建优化](#性能与增量构建优化)
8. [常见问题排查](#常见问题排查)
9. [结论](#结论)

## 项目结构

FoldCraftLauncher 是一个 Gradle 多模块 Android 工程。根目录持有全局构建脚本、Gradle 版本集中声明与仓库策略，`FCL` 是发布应用，`Terracotta`、`ZipFileSystem` 是 Android Library，`LWJGL` 聚合两个不同 LWJGL 版本的子模块。

```mermaid
graph TB
    Root["根工程"]
    Settings["settings.gradle.kts<br/>插件仓库与子模块注册"]
    TopBuild["顶层 build.gradle.kts<br/>R8 覆盖与插件 apply false"]
    Versions["gradle/libs.versions.toml<br/>[versions] / [libraries] / [plugins]"]
    Fcl["FCL<br/>Android Application"]
    Terracotta["Terracotta<br/>Android Library"]
    ZipFs["ZipFileSystem<br/>Android Library"]
    Lwjgl["LWJGL<br/>Java 聚合模块"]
    Lwjgl333["LWJGL:lwjgl-3.3.3<br/>合并 LWJGL 3.3.3"]
    Lwjgl341["LWJGL:lwjgl-3.4.1<br/>合并 LWJGL 3.4.1"]

    Root --> Settings
    Root --> TopBuild
    Root --> Versions
    Root --> Fcl
    Root --> Terracotta
    Root --> ZipFs
    Root --> Lwjgl
    Lwjgl --> Lwjgl333
    Lwjgl --> Lwjgl341
```

**图表来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

**小节来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

## 核心组件

| 配置位置 | 作用 | 关键实现要点 |
|---|---|---|
| `settings.gradle.kts` | 管理插件解析仓库、全局依赖仓库模式、7 个模块注册 | `pluginManagement.repositories`；`dependencyResolutionManagement.repositoriesMode(FAIL_ON_PROJECT_REPOS)`；`include` + `projectDir` |
| 顶层 `build.gradle.kts` | 延迟加载插件并通过 `buildscript classpath` 升级 R8 | `apply false`；`com.android.tools:r8:9.4.17` |
| `gradle/libs.versions.toml` | 统一版本库 | `[versions]`、`[libraries]`、`[plugins]` |
| `gradle.properties` | JVM、AndroidX、资源类命名空间、测试注入 | `-Xmx2048m`、`android.useAndroidX=true`、`nonTransitiveRClass=true` |
| `FCL/build.gradle.kts` | 应用主模块构建规则 | SDK、NDK、CMake、ABI 拆分、JNI 打包、自定义任务 |
| LWJGL 子模块 | 生成每个 LWJGL 版本的合并资源 | 排除模块复制、可重现构建、写入版本号 |

**小节来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)

## 架构总览

Gradle 在解析阶段读取 `settings.gradle.kts`，然后为根工程和子模块分别执行构建脚本。`FCL` 同时承担 Java/Kotlin 编译、C++ 原生构建、JRE 资产过滤和内置 jar 校验文件生成。

```mermaid
flowchart TD
    Wrapper["Gradle Wrapper 8.14.4"] --> Settings["settings.gradle.kts"]
    Settings --> PluginRepos["插件仓库：<br/>gradlePluginPortal、google、mavenCentral"]
    Settings --> RepoMode["全局仓库模式：FAIL_ON_PROJECT_REPOS"]
    Settings --> Modules["7 个模块注册"]
    Modules --> FclBuild["FCL/build.gradle.kts"]
    FclBuild --> Ndk["NDK 27.0.12077973"]
    FclBuild --> Cmake["CMake：c++_shared"]
    FclBuild --> Splits["ABI 拆分：arm64-v8a/armeabi-v7a/x86/x86_64"]
    FclBuild --> FilterTask["filterJreAssets<br/>按 arch 过滤 JRE 压缩包"]
    FclBuild --> ShaTask["updateBuiltinJarSha1<br/>生成 .sha1 校验文件"]
    Wrapper --> Properties["gradle.properties"]
    Wrapper --> Versions["libs.versions.toml"]
```

**图表来源**
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

## 详细组件分析

### Gradle Wrapper 与 JDK 环境要求

Wrapper 固定使用 Gradle 8.14.4，并通过 `validateDistributionUrl=true` 校验下载完整性。该 Gradle 版本默认兼容 JDK 17，工程中多处 `JavaVersion.VERSION_17` 也要求以 JDK 17 或更高版本进行编译。

| 项目 | 值 | 说明 |
|---|---|---|
| Gradle 分发 | 8.14.4 | 由 wrapper 下载并缓存 |
| JDK 目标 | 17 | `compileOptions.sourceCompatibility/targetCompatibility = VERSION_17` |
| 原生工具链 | NDK 27.0.12077973 | 通过 `ndkVersion` 显式指定 |
| CMake | AGP 托管 | 路径指向 `src/main/jni/CMakeLists.txt` |
| JVM 堆内存 | -Xmx2048m | 由 `org.gradle.jvmargs` 配置 |

**小节来源**
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)
- [FCL/build.gradle.kts:120-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L120-L140)

### 顶层 R8 覆盖与插件延迟生效

顶层脚本只声明插件并设置 `apply false`，使各子模块按需加载。其关键原因是 Android Gradle Plugin 8.13.2 捆绑的 D8/R8 版本为 8.13.19，只支持到 Kotlin 2.3；而工程使用 Kotlin 2.4.10，需要 R8 9.1.29 及以上。脚本通过 `buildscript { dependencies { classpath("com.android.tools:r8:9.4.17") } }` 显式覆盖内置版本。

| 关注点 | 处理方式 |
|---|---|
| Android application | `alias(libs.plugins.android.application) apply false` |
| Android library | `alias(libs.plugins.android.library) apply false` |
| Kotlin Android | `alias(libs.plugins.kotlin.android) apply false` |
| KSP | `alias(libs.plugins.ksp) apply false` |
| R8 版本 | `com.android.tools:r8:9.4.17` |

```mermaid
sequenceDiagram
    participant Gradle as "Gradle 8.14.4"
    participant Settings as "settings.gradle.kts"
    participant TopBuild as "顶层 build.gradle.kts"
    participant AGP as "Android Gradle Plugin 8.13.2"
    participant R8 as "R8 9.4.17"

    Gradle->>Settings: 解析 settings
    Settings->>TopBuild: 引入顶层脚本
    TopBuild->>AGP: 仅 apply false
    TopBuild->>R8: buildscript classpath 覆盖
    Gradle->>AGP: 子模块实际应用插件
    AGP->>R8: 优先使用已声明的 R8 9.4.17
```

**图表来源**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

**小节来源**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

### settings.gradle.kts 的插件管理、仓库模式与模块注册

`pluginManagement.repositories` 仅用于插件本身解析，包含 Gradle Plugin Portal、Google 和 Maven Central。`dependencyResolutionManagement.repositoriesMode(FAIL_ON_PROJECT_REPOS)` 表示禁止子模块各自声明 `repositories {}`，所有第三方依赖必须经由根级统一仓库，从而避免不一致依赖来源。

根级仓库顺序为：

1. `google()`
2. `mavenCentral()`
3. `https://jitpack.io`

7 个被注册的模块如下表所示：

| 模块名 | 对应目录 | 用途 |
|---|---|---|
| `:FCL` | 未重定向 | 应用主模块 |
| `:Terracotta` | `Terracotta` | Android Library |
| `:ZipFileSystem` | `ZipFileSystem` | Android Library |
| `:LWJGL` | `LWJGL` | Java 聚合模块 |
| `:LWJGL:lwjgl-3.3.3` | `LWJGL/3.3.3` | 使用合法名称重定位数字开头目录 |
| `:LWJGL:lwjgl-3.4.1` | `LWJGL/3.4.1` | 使用合法名称重定位数字开头目录 |

LWJGL 子目录以版本号开头，但 Gradle 模块名不能以数字开头。因此脚本先注册合法名称，再调用 `project(...).projectDir` 把目录映射回物理路径。这是“名称合法性”与“版本化物理目录结构”之间的折中：源码目录保持清晰版本号，IDE 仍可正常解析模块依赖，但 IDE 内看到的模块名不再是真实目录名。

```mermaid
flowchart LR
    Include1[":LWJGL:lwjgl-3.3.3"] --> Project1["project(projectDir = LWJGL/3.3.3)"]
    Include2[":LWJGL:lwjgl-3.4.1"] --> Project2["project(projectDir = LWJGL/3.4.1)"]
    Project1 --> Dir1["LWJGL/3.3.3"]
    Project2 --> Dir2["LWJGL/3.4.1"]
```

**图表来源**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)

**小节来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

### FCL 模块的关键 Android 配置

`FCL/build.gradle.kts` 定义了完整的应用构建流水线：

| 配置项 | 取值方式 | 原因 |
|---|---|---|
| `namespace` | `com.tungsten.fcl` | AndroidX 非传递 R 类基础 |
| `compileSdk` | `libs.versions.compileSdk.get().toInt()` | 集中在 `libs.versions.toml` |
| `minSdk` | `libs.versions.minSdk.get().toInt()` | minSdk 26 |
| `targetSdk` | `libs.versions.targetSdk.get().toInt()` | targetSdk 34 |
| `externalNativeBuild.cmake.arguments` | `-DANDROID_STL=c++_shared` | 原生库共享 STL |
| `ndkVersion` | `27.0.12077973` | 固定原生编译环境 |
| `sourceCompatibility` | `VERSION_17` | 匹配 Kotlin/Gradle 目标 |
| `isCoreLibraryDesugaringEnabled` | `true` | 将 `java.time`、`Optional` 等脱糖至 minSdk 26 |
| `packaging.jniLibs.pickFirsts` | `libbytehook.so` | 重复 ABI 条目时选择第一个 |
| `buildFeatures.viewBinding` | `true` | 视图绑定 |
| `buildFeatures.buildConfig` | `true` | 生成 BuildConfig |
| `buildFeatures.resValues` | `true` | 允许 `resValue` |
| `buildFeatures.prefab` | `true` | 允许 Prefab |

`compileOptions` 明确将源版本与目标版本设置为 Java 17，同时启用 core library desugaring。这使得 Java 8 以上语法能在最低 API 26 上运行，而不必为每个 API 级别维护不同代码分支。

ABI 拆分逻辑读取 `System.getProperty("arch", "all")`。当该值不是 `all` 时，启用 `abi { isEnable = true; reset() }` 并把以下映射应用到 include 列表：

| `-Darch` | 生成的 ABI |
|---|---|
| `arm` | `armeabi-v7a` |
| `arm64` | `arm64-v8a` |
| `x86` | `x86` |
| `x86_64` | `x86_64` |

如果未传入任何 `arch`，`all` 会跳过 `splits` 配置，从而输出包含全部 ABI 的包。

签名方面定义了 `FCLKey`、`FCLDebugKey`，默认关闭 v1 签名并启用 v2、v3。`fordebug` 构建类型继承 `debug`，添加 `.debug` 后缀并调整 provider authority。`testBuildType = "fordebug"` 使测试使用该构建类型。

```mermaid
flowchart TD
    Start(["启动 FCL 构建"]) --> ReadArch["读取 -Darch 与 local.properties.arch"]
    ReadArch --> DefaultAll{"arch 是否为 all"}
    DefaultAll -->|是| NoSplit["不启用 ABI 拆分"]
    DefaultAll -->|否| EnableSplit["启用 abi splits"]
    EnableSplit --> MapArch["arm→armeabi-v7a<br/>arm64→arm64-v8a<br/>x86→x86<br/>x86_64→x86_64"]
    NoSplit --> Compile["Java/Kotlin 编译与脱糖"]
    MapArch --> Compile
    Compile --> Native["外部 NDK + CMake 构建"]
    Native --> Package["打包 APK/AAB"]
```

**图表来源**
- [FCL/build.gradle.kts:88-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L88-L190)

**小节来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

### local.properties 中的 arch 回退机制

`FCL/build.gradle.kts` 首先检查项目根目录下的 `local.properties`；若存在则加载。当命令行没有传入 `-Darch` 且文件中 `arch` 等于 `arm64` 时，脚本通过 `System.setProperty("arch", "arm64")` 设置系统属性。也就是说：

1. `-Darch=xxx` 具有最高优先级。
2. 其次才回退到 `local.properties`。
3. 如果两者都没有，`System.getProperty("arch", "all")` 返回 `all`。
4. 此时 `splits` 分支直接跳过，输出全 ABI 产物。

本地开发常用方式是只在 `local.properties` 写 `arch=arm64`，避免每次都要输入参数。

**小节来源**
- [FCL/build.gradle.kts:37-61](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L37-L61)
- [FCL/build.gradle.kts:181-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L181-L200)

### filterJreAssets：按架构过滤 JRE 资产

`FilterJreAssets` 继承 `Sync`，从 `src/main/jreAssets` 同步产出目录。当 `arch` 不为 `all` 时，它排除形如 `bin-*` 的资源，只保留 `bin-<当前架构>.tar.xz`。

这段逻辑的关键在于显式声明输入：

- `from(layout.projectDirectory.dir("src/main/jreAssets"))` 提供目录输入。
- `inputs.property("arch", arch)` 把构建参数加入增量构建输入图。
- `@get:OutputDirectory val outputDir` 定义任务输出。

如果不声明 `inputs.property("arch", arch)`，Gradle 的 up-to-date 检查只感知文件内容，不会感知系统属性变化。切换 `-Darch=arm64` 后再次构建时，Gradle 可能认为任务仍为最新，从而遗漏旧 ABI 的 JRE 包或残留其他架构包。

```mermaid
flowchart TD
    Reg["注册 filterJreAssets"] --> ReadProp["读取 System.getProperty(#quot;arch#quot;, #quot;all#quot;)"]
    ReadProp --> ArchAll{"arch 是否等于 all"}
    ArchAll -->|是| SyncFull["同步 jreAssets 全部目录"]
    ArchAll -->|否| ExcludeBin["排除 bin-* 且仅保留 bin-<arch>.tar.xz"]
    SyncFull --> Output["写入 outputDir"]
    ExcludeBin --> Output
```

**图表来源**
- [FCL/build.gradle.kts:193-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L193-L207)

**小节来源**
- [FCL/build.gradle.kts:193-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L193-L207)

### updateBuiltinJarSha1：无输出任务的特殊设计

该任务读取 `src/main/assets/game` 下的 `MioLibPatcher.jar` 与 `MioLaunchWrapper.jar`，计算小写十六进制 SHA-1，并把结果写入同目录下的 `.sha1` 文件。运行时程序会比对本地已释放 jar 的哈希，避免重复解包。

任务定义中没有声明 `outputs`，这是刻意为之的设计：

- `.sha1` 位于 `src/main/assets`，属于资源源集。
- 如果任务声明输出，Gradle 会把 `.sha1` 视为构建产物。
- 某些隐式消费方（例如 `lintVitalAnalyze`）会把 `assets` 下的文件当作不可变资源参与检查。
- 由于这些消费方并未声明对任务产出的直接依赖，Gradle 会在依赖图中抛出异常。
- 因此改为无输出任务：每次构建都会执行，但如果 `.sha1` 内容与 jar 哈希一致，就不会落盘重写文件。

这一设计牺牲了一点构建时间，换来了与 Android 资源/ lint 验证流程的稳定兼容。

```mermaid
flowchart TD
    Start(["执行 updateBuiltinJarSha1"]) --> ReadJar["读取 MioLibPatcher.jar 与 MioLaunchWrapper.jar"]
    ReadJar --> Digest["计算 SHA-1"]
    Digest --> Compare{".sha1 内容与新哈希是否相同"}
    Compare -->|相同| Skip["不覆盖现有文件"]
    Compare -->|不同| Write["写入 .sha1"]
    Skip --> End(["结束"])
    Write --> End
```

**图表来源**
- [FCL/build.gradle.kts:209-237](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L209-L237)

**小节来源**
- [FCL/build.gradle.kts:209-237](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L209-L237)

### checkstyle 集成

`FCL/build.gradle.kts` 应用了 Gradle 内置的 `checkstyle` 插件，并手动创建名为 `checkstyle` 的任务。相关配置含义如下：

| 配置 | 含义 |
|---|---|
| `toolVersion = "10.12.5"` | 锁定 Checkstyle 主版本，保证多人环境行为一致 |
| `configFile` | 指向根目录 `config/checkstyle/checkstyle.xml` |
| `source(layout.projectDirectory.dir("src/main/java"))` | 检查入口为 FCL 主 Java 源码目录 |
| `include("**/*.java")` | 只检查 Java 文件 |
| `classpath = files()` | 空 classpath，表明不依赖外部类路径即可运行检查 |
| `maxErrors = 0` | 出现错误时终止验证 |
| `maxWarnings = 0` | 出现警告时也终止验证 |

需要特别注意的是，Android Gradle Plugin 不提供标准的 Java `SourceSetContainer`，因此 checkstyle 插件不会自动注册任务。脚本通过 `tasks.register<Checkstyle>("checkstyle")` 完成显式注册，并把任务归入 `verification` 分组，便于与常规验证任务一起执行。

**小节来源**
- [FCL/build.gradle.kts:20-37](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L20-L37)

### libs.versions.toml 的版本集中管理

版本库采用三段结构：

1. `[versions]`：集中声明原始版本号。
2. `[libraries]`：把 group/name/version 包装成可读的依赖别名。
3. `[plugins]`：把插件 id 与版本包装成插件别名。

常用版本速览如下：

| 类别 | 别名或 key | 用途 |
|---|---|---|
| AGP | `agp = "8.13.2"` | Android Gradle Plugin |
| Kotlin | `kotlin = "2.4.10"` | Kotlin 编译器与 Android Kotlin 插件 |
| compileSdk | `compileSdk = "35"` | 编译目标 API |
| targetSdk | `targetSdk = "34"` | 目标运行时 API |
| minSdk | `minSdk = "26"` | 最低设备 API |
| Desugar | `desugarJdkLibs = "2.1.5"` | 核心库脱糖实现 |
| KSP | `ksp = "2.3.12"` | Kotlin Symbol Processing |
| Room | `room = "2.8.5"` | 数据库注解处理与运行时 |
| AppCompat | `appcompat = "1.7.0"` | AndroidX 兼容性 UI |
| Material | `material = "1.12.0"` | 官方 Material 主题 |
| Glide | `glide = "4.16.0"` | 图片加载 |
| Coroutine | `coroutines = "1.9.0"` | Kotlin 协程 |
| Gson | `gson = "2.10.1"` | JSON 序列化 |
| ByteHook | `bytehook = "1.0.10"` | 动态字节码 Hook |
| XZ | `xz = "1.9"` | 压缩流 |
| Commons Compress | `commonsCompress = "1.26.0"` | 通用压缩工具 |

**小节来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

### LWJGL 子模块的合并策略

`LWJGL/build.gradle.kts` 定义 `buildLwjgl` 任务，依赖 `:LWJGL:lwjgl-3.3.3:jar` 与 `:LWJGL:lwjgl-3.4.1:jar`，用于一次性构建两个 LWJGL 版本。

两个具体版本脚本结构相似，都：

- 创建 `lwjglModules` configuration。
- 引入共享 JSound 源码。
- 把除 excluded modules 外的 jar 合并为目标产物。
- 忽略重复 META-INF。
- 写入当前时间戳作为 `version` 文件。
- 启用可重现构建。

差异包括：

| 对比维度 | 3.3.3 | 3.4.1 |
|---|---|---|
| Java sourceCompatibility | Java 8 | Java 17 |
| toolchain languageVersion | 8 | 17 |
| jsr305 处理 | 排除后单独收集 | 通过 `implementation(libs.jspecify)` |
| outputs 声明 | 未显式声明部分 excluded module | 额外把 excluded modules 加入 outputs |
| 输出目录 | `FCL/src/main/assets/app_runtime/lwjgl/3.3.3` | `FCL/src/main/assets/app_runtime/lwjgl/3.4.1` |

3.3.3 使用 Java 8，因此共享源码也必须保持 Java 8 兼容；3.4.1 使用 Java 17。这也是为什么两处都有“公共代码必须保持 Java 8 兼容”的注释。

**小节来源**
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

## 依赖关系分析

Gradle 依赖由三部分构成：插件依赖、Gradle 工具依赖和资源/原生依赖。

```mermaid
graph TB
    Gradle["Gradle 8.14.4"]
    AGP["Android Gradle Plugin 8.13.2"]
    Kotlin["Kotlin 2.4.10"]
    KSP["KSP 2.3.12"]
    R8["R8 9.4.17"]
    Ndk["NDK 27.0.12077973"]
    Cmake["CMake"]
    Checkstyle["Checkstyle 10.12.5"]

    Gradle --> AGP
    Gradle --> Kotlin
    Gradle --> KSP
    Gradle --> Checkstyle
    AGP --> R8
    AGP --> Ndk
    AGP --> Cmake
```

**图表来源**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:20-37](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L20-L37)
- [FCL/build.gradle.kts:140-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L140-L160)

依赖特点：

1. 第三方依赖统一通过 `libs.versions.toml` 引用，避免散落版本号。
2. R8 不再走 AGP 默认绑定，而是通过顶层 `buildscript classpath` 提升。
3. JNI 头文件与源代码位于 `FCL/src/main/jni`，由 CMake 驱动。
4. 资源产物被写入 `FCL/src/main/assets`，被 Android resource 流程消费。
5. LWJGL 合并产物同样进入 `assets/app_runtime`，供运行时加载。

**小节来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:1-237](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L237)

## 构建命令速查

下列命令均基于仓库根目录执行。

| 场景 | 命令 | 说明 |
|---|---|---|
| Debug 构建 | `./gradlew :FCL:assembleDebug` | 使用 debug 构建类型 |
| 指定 arm64 ABI | `./gradlew :FCL:assembleDebug -Darch=arm64` | 仅生成 arm64-v8a |
| Debug fordebug | `./gradlew :FCL:assembleFordebug` | 含 `.debug` 后缀的调试构建 |
| Release 构建 | `./gradlew :FCL:assembleRelease` | 使用 FCLKey 签名配置 |
| 清理 | `./gradlew clean` | 删除构建输出 |
| 代码风格检查 | `./gradlew checkstyle` | 仅检查 `src/main/java/**/*.java` |
| 过滤 JRE 资产 | `./gradlew filterJreAssets` | 根据当前 `arch` 生成目标 JRE |
| 更新内置 jar 校验 | `./gradlew updateBuiltinJarSha1` | 重新生成 `.sha1` |
| 构建全部 LWJGL | `./gradlew :LWJGL:buildLwjgl` | 同时构建 3.3.3 与 3.4.1 |
| 查看帮助 | `./gradlew tasks --all` | 列出全部任务及分组 |

关于 `assemblefordebug`：`FCL/build.gradle.kts` 中的 `create("fordebug")` 会以 debug 为基准创建该类型，因此常见调用形式是 `assembleFordebug`。若 gradle task 显示名称不同，应改用 `./gradlew :FCL:build --info` 观察实际大小写。

**小节来源**
- [FCL/build.gradle.kts:90-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L90-L135)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

## 性能与增量构建优化

| 优化项 | 当前做法 | 建议 |
|---|---|---|
| Gradle Daemon | Wrapper 默认启用 | 本地构建保留 Daemon；CI 可结合 `--no-daemon` 控制隔离性 |
| JVM 堆内存 | `-Xmx2048m` | 大型增量构建可提高至 3072m~4096m，但仍需关注 OOM |
| parallel | `gradle.properties` 默认关闭 | 仅在确认模块无横切状态时使用 `org.gradle.parallel=true` |
| 增量构建 | `filterJreAssets.inputs.property` | 不要移除 `inputs.property("arch", ...)`，否则架构切换会误判 UP-TO-DATE |
| 可重现构建 | LWJGL 合并使用 `isReproducibleFileOrder = true` | 保持该配置可减少无关变更 |
| 检查范围 | checkstyle 只扫描 `src/main/java` | 扩展前请同步 `include("**/*.java")` |
| 资源检查 | 非 Transitive R 类 | `android.nonTransitiveRClass=true` 可降低 R 类体积 |
| JNI | NDK 与 STL 固定版本 | CI 也应固定 NDK，防止主机环境漂移 |
| Task 输出 | `updateBuiltinJarSha1` 未声明输出 | 如需更强增量语义，应在不影响 lint 的前提下补充受控输出 |

对于初学者，最需要记住的是：

1. 始终使用 `./gradlew`，不要用全局 `gradlew`。
2. 用 JDK 17 或更高版本运行 Gradle。
3. 首次构建失败先看 `./gradlew :FCL:assembleDebug --info`。
4. 修改 `libs.versions.toml` 后要重新进入 Sync。
5. 切换 ABI 要显式传 `-Darch=`。

对于有经验开发者，推荐在 `gradle.properties` 或用户级 `gradle.properties` 中增加：

- `org.gradle.parallel=true`：模块级并行。
- `org.gradle.caching=true`：开启构建缓存。
- `org.gradle.jvmargs=-Xmx4096m -XX:+UseParallelGC -Dfile.encoding=UTF-8`：提高内存上限并稳定编码。
- `org.gradle.logging.level=warn`：日常构建减少日志噪音。
- 在 CI 使用离线缓存目录并持久化 Gradle cache。

此外，如果需要缩短检查周期，可以为 `updateBuiltinJarSha1` 补充安全的 `outputs.file(...)`，但必须先确认 `lintVitalAnalyze` 不再报依赖图异常。

## 常见问题排查

| 问题现象 | 可能原因 | 排查步骤 |
|---|---|---|
| Kotlin 版本不匹配 | Kotlin 插件与 KSP、Compiler 版本不一致，或未使用 Wrapper | 核对 `kotlin` 与 `ksp` 版本；始终使用 `./gradlew` |
| R8 崩溃 | AGP 默认 R8 版本低于 Kotlin 2.4 所需版本 | 确认顶层 `buildscript classpath` 声明了 `com.android.tools:r8:9.4.17` |
| ABI 拆分未生效 | 没有传入 `-Darch=`，或其值为 `all` | 使用 `./gradlew :FCL:assembleDebug -Darch=arm64` |
| 切换架构产物残留 | 忘记显式声明 `inputs.property("arch", arch)` | 不要修改 `filterJreAssets` 的输入声明 |
| JNI 头文件缺失 | NDK 或 CMake 未正确配置 | 检查 `ndkVersion`、`externalNativeBuild.path` 与 `CMakeLists.txt` |
| 资源解析失败 | lint 消费了被任务动态产出的资源 | 确认 `updateBuiltinJarSha1` 不向 Gradle 输出未知文件 |
| Checkstyle 报找不到类 | classpath 配置不正确 | 当前 `classpath = files()`，仅检查 Java 源码 |
| 依赖来源不一致 | 子模块使用了自身 `repositories` | 因 `FAIL_ON_PROJECT_REPOS`，必须移到根级仓库 |
| LWJGL 构建后版本号未更新 | excluded module jar 未纳入 inputs | 确认 `inputs.files(configurations["lwjglModules"])` |
| Android Studio 无法识别 LWJGL 子模块 | 模块名以数字开头 | 已在 `settings.gradle.kts` 中使用合法名称并重定向 `projectDir` |

R8 相关问题尤其要注意：即使编译通过，若 R8 仍引用 AGP 内置的 8.13.19，仍然可能在混淆或精简阶段崩溃。因此顶层 `buildscript { classpath("com.android.tools:r8:9.4.17") }` 是关键修复点。

ABI 拆分未生效最常见的直接原因是命令行未传入 `-Darch`。此时 Gradle 会按 `all` 分支跳过 `splits`，最终包中包含全部 ABI。

**小节来源**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [settings.gradle.kts:9-13](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L9-L13)
- [FCL/build.gradle.kts:37-61](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L37-L61)
- [FCL/build.gradle.kts:181-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L181-L207)
- [FCL/build.gradle.kts:209-237](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L209-L237)
- [LWJGL/3.3.3/build.gradle.kts:34-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L34-L45)

## 结论

FoldCraftLauncher 的构建系统围绕 Gradle 8.14.4、Android Gradle Plugin 8.13.2、Kotlin 2.4.10 与 NDK 27.0.12077973 组织而成。其核心技术点包括：

1. 通过顶层 `buildscript classpath` 覆盖 AGP 内置 R8，解决 Kotlin 2.4 与 R8 兼容性问题。
2. 使用 `apply false` 让插件延迟生效，降低顶层脚本副作用。
3. 通过 `settings.gradle.kts` 集中管理插件仓库、强制依赖仓库模式，并用合法模块名适配版本号开头的目录结构。
4. 以 `libs.versions.toml` 集中管理版本，减少散落的硬编码字符串。
5. 用 `splits { abi }`、`-Darch=` 与 `local.properties.arch` 共同组成 ABI 选择链路。
6. 用 `filterJreAssets` 的 `inputs.property("arch", arch)` 保障架构切换时的增量构建正确性。
7. 用无输出任务规避 `lintVitalAnalyze` 的资源依赖冲突。
8. 用 Checkstyle 10.12.5 配合空的 classpath 专门检查 Java 源码。
9. 用 `gradle.properties` 统一 JVM、AndroidX 与非传递 R 类行为。

对于初学者，建议先从 `./gradlew :FCL:assembleDebug` 开始，再逐步理解 `-Darch=`、`filterJreAssets`、`updateBuiltinJarSha1` 与 `libs.versions.toml`。对于有经验的开发者，建议在 CI 中固定 Gradle、JDK、SDK、NDK、R8 与 Checkstyle 版本，并为 `updateBuiltinJarSha1`、`filterJreAssets`、LWJGL 合并任务建立明确的输入输出契约。