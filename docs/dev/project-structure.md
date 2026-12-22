---
title: "项目结构与模块划分"
sidebar_label: "项目结构与模块划分"
---

# 项目结构与模块划分

<cite>

**本文档引用的文件**
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [Terracotta/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts)
- [ZipFileSystem/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [LWJGL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts)
- [LWJGL/3.3.3/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts)
- [LWJGL/3.4.1/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts)
- [FCL/src/main/AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)

</cite>

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)

## 引言

FoldCraftLauncher 是基于 Gradle 的多模块 Android 工程。顶层应用由 `FCL` 模块负责，其余子模块分别承担原生资源合并、网络代理与 ZIP 文件系统实现等职责。Gradle 通过 `settings.gradle.kts` 集中注册子模块，并通过 `gradle/libs.versions.toml` 统一管理库版本。本文聚焦工程目录职责、模块划分规则、依赖方向、`FCL/build.gradle.kts` 关键构建配置以及 Android 四大组件的注册总览。

## 项目结构

| 顶级目录 | 职责说明 | 主要产出物 |
|---|---|---|
| `FCL/` | Android 应用程序模块；包含界面 Activity、Service、Provider、原生 JNI、游戏运行时 JRE 资产、国际化资源及主清单。 | 可安装 APK、内置 JRE、LWJGL 运行包、JNI 库、应用资源。 |
| `LWJGL/` | 多版 LWJGL 编译单元；将官方 LWJGL 模块 Jar 合并并复制排除模块，输出到 `FCL/src/main/assets/app_runtime/lwjgl/<版本>`。 | `lwjgl-3.3.3`、`lwjgl-3.4.1` 两个子任务产物。 |
| `Terracotta/` | Android 库模块，提供 Terracotta 相关 Android API 和对应平台原生库。 | AAR 库，包含 `net.burningtnt.terracotta` 命名空间与 JNI 原生库。 |
| `ZipFileSystem/` | Android 库模块，实现 `java.nio.file.spi.FileSystemProvider` 的 ZIP 访问能力。 | AAR 库，暴露 `com.sun.nio.zipfs` 类与 `META-INF/services/java.nio.file.spi.FileSystemProvider` 服务提供者。 |
| `config/checkstyle/` | Checkstyle 规则配置文件所在目录。 | Checkstyle 校验规则和检查约束。 |
| `docs/source-reading/` | 源码阅读文档集合，解释 FCL、fclcore、UI、控制器、第三方类等源码组织。 | Markdown 源码阅读文档。 |
| `gradle/wrapper/` | Gradle Wrapper 配置。 | 固定版本的 Gradle 下载与分发配置。 |
| `scripts/fetch-jna.sh` | JNA 相关脚本。 | 辅助生成或拉取 JNA 资源的脚本。 |
| `.github/` | GitHub Actions、Issue Template 与相关脚本。 | CI 工作流、模板与辅助脚本。 |
| `.dsh-meow/sessions/` | Meow 工具会话状态数据。 | JSON 会话文件。 |

```mermaid
graph TB
    Root["根工程<br/>Fold Craft Launcher"] --> FCL["FCL<br/>Android 应用模块"]
    Root --> Terracotta["Terracotta<br/>Android 库"]
    Root --> ZipFileSystem["ZipFileSystem<br/>Android 库"]
    Root --> LWJGL["LWJGL<br/>Java 聚合任务"]

    LWJGL --> Lwjgl333["lwjgl-3.3.3"]
    LWJGL --> Lwjgl341["lwjgl-3.4.1"]

    Lwjgl333 --> Assets["assets/app_runtime/lwjgl/3.3.3"]
    Lwjgl341 --> Assets2["assets/app_runtime/lwjgl/3.4.1"]

    FCL --> Assets
    FCL --> Jni["jniLibs<br/>arm64-v8a armeabi-v7a x86 x86_64"]
    FCL --> Res["res 与 assets"]
```

**图表数据来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

**章节数据来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

## 核心组件

`settings.gradle.kts` 是模块注册中心。它声明插件仓库、启用 foojay Toolchain 解析器，并通过 `include(...)` 引入四个一级子模块：`:FCL`、`:Terracotta`、`:ZipFileSystem`、`:LWJGL`。随后再注册两个以数字开头的 LWJGL 版本模块：

- `:LWJGL:lwjgl-3.3.3`
- `:LWJGL:lwjgl-3.4.1`

由于 Gradle 模块标识符不允许以纯数字开头，而 IntelliJ IDEA 与 Android Studio 对数字前缀模块解析较差，因此采用合法字符串项目名配合 `project(...).projectDir` 重定向实际目录。该注释明确记录了这一兼容性动机：版本号仍保留在磁盘目录 `LWJGL/3.3.3` 与 `LWJGL/3.4.1` 中，但模块名称保持字母前缀。

`LWJGL/build.gradle.kts` 只定义 Java 插件和一个名为 `buildLwjgl` 的任务；该任务依赖两个版本模块各自生成的 JAR 归档。每个版本模块使用各自的 `libs/<版本>` 本地 Jar 集合，并将合并后的 LWJGL 类包输出到 `FCL/src/main/assets/app_runtime/lwjgl/<版本>`。

**章节数据来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

## 架构总览

从功能角度看，`FCL` 是最终装配点。Terracotta 与 ZipFileSystem 以库形式被依赖；LWJGL 各版本不直接参与 APK 依赖树，而是作为构建期任务将 LWJGL 类与二进制资产写入 `FCL` 的资源目录。`FCL` 同时通过 CMake 构建 JNI 层，并在运行时启动 JVM 和游戏流程。

```mermaid
graph LR
    User["用户与应用入口"] --> SplashActivity["SplashActivity"]
    SplashActivity --> MainActivity["MainActivity"]
    MainActivity --> ControllerActivity["ControllerActivity / ControllersActivity"]
    MainActivity --> ShellActivity["ShellActivity"]
    MainActivity --> WebActivity["WebActivity"]
    ControllerActivity --> JVMActivity["JVMActivity"]
    JVMActivity --> DownloadService["DownloadService / ProcessService"]
    JVMActivity --> GameService["GameService"]
    JVMActivity --> VpnService["Terracotta VPN Service"]
    FileBrowserActivity["FileBrowserActivity"] --> FolderProvider["FolderProvider"]
    CrashActivity["CrashReportActivity / JVMCrashActivity"] --> Provider["FileProvider"]
    VpnService --> Terracotta["Terracotta 库"]
    FileSystemAccess["ZIP 文件系统访问"] --> ZipFS["ZipFileSystem 库"]
    GraphicsRuntime["图形与音频运行时"] --> Lwjgl333["LWJGL 3.3.3 资源"]
    GraphicsRuntime --> Lwjgl341["LWJGL 3.4.1 资源"]
```

**图表数据来源**
- [FCL/src/main/AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)
- [LWJGL/3.3.3/build.gradle.kts:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L60-L110)
- [LWJGL/3.4.1/build.gradle.kts:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L60-L110)

## 详细组件分析

### 一级子模块职责矩阵

| 子模块 | Gradle 身份 | 类型 | 命名空间 | 最小系统版本 | 构建期或运行时作用 |
|---|---|---|---|---|---|
| `:FCL` | `:FCL` | Android 应用 | `com.tungsten.fcl` | `minSdk` 由 `libs.versions.toml` 提供 | 主应用、界面、下载进程、VPN 服务、JVM 运行时入口、JNI 与资源汇总。 |
| `:Terracotta` | `:Terracotta` | Android 库 | `net.burningtnt.terracotta` | `minSdk` 由公共版本表提供 | 导出 Android API 与原生库，供 VPN 及网络连接逻辑使用。 |
| `:ZipFileSystem` | `:ZipFileSystem` | Android 库 | `com.sun.nio.zipfs` | `minSdk` 由公共版本表提供 | 注册 `java.nio.file.spi.FileSystemProvider`，支持 ZIP/JAR 虚拟文件系统。 |
| `:LWJGL:lwjgl-3.3.3` | `:LWJGL:lwjgl-3.3.3` | Java 任务包装 | 无 Android 命名空间 | 不适用 | 合并并复制 LWJGL 3.3.3 模块，输出到 `assets/app_runtime/lwjgl/3.3.3`。 |
| `:LWJGL:lwjgl-3.4.1` | `:LWJGL:lwjgl-3.4.1` | Java 任务包装 | 无 Android 命名空间 | 不适用 | 合并并复制 LWJGL 3.4.1 模块，输出到 `assets/app_runtime/lwjgl/3.4.1`。 |

```mermaid
flowchart TD
    Settings["settings.gradle.kts 注册模块"] --> App[":FCL"]
    Settings --> LibraryA[":Terracotta"]
    Settings --> LibraryB[":ZipFileSystem"]
    Settings --> LwjglRoot[":LWJGL"]
    LwjglRoot --> VersionA[":LWJGL:lwjgl-3.3.3"]
    LwjglRoot --> VersionB[":LWJGL:lwjgl-3.4.1"]

    VersionA --> ArtifactsA["assets/app_runtime/lwjgl/3.3.3"]
    VersionB --> ArtifactsB["assets/app_runtime/lwjgl/3.4.1"]

    ArtifactsA --> App
    ArtifactsB --> App
```

**图表数据来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/3.3.3/build.gradle.kts:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L60-L110)
- [LWJGL/3.4.1/build.gradle.kts:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L60-L110)

**章节数据来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [Terracotta/build.gradle.kts:1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [ZipFileSystem/build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

### LWJGL 数字命名模块重定向机制

`LWJGL/3.3.3/build.gradle.kts` 与 `LWJGL/3.4.1/build.gradle.kts` 的行为高度一致，差异主要体现在 Java 编译版本与 `jsr305`/`jspecify` 处理上：

- `3.3.3` 使用 Java 8 工具链，并以 `compileOnly` 读取 `../compileOnly` 下的预编译 Jar，避免把非运行时注解打包进发布包。
- `3.4.1` 使用 Java 17 工具链，额外引入 `jspecify` 作为 LWJGL 3.4.1 所需的 JSR-305 替代依赖。

两个模块都会：

1. 创建 `lwjglModules` 可解析配置。
2. 列出不应参与类合并的“排除模块”。
3. 先读取 `lwjgl.jar`，再以有序方式合并其他模块类。
4. 设置 `isPreserveFileTimestamps = false` 与 `isReproducibleFileOrder = true`，使产物更稳定。
5. 在 `doLast` 中复制被排除模块，并写入 `version` 时间戳。
6. 将输出目标指向 `FCL/src/main/assets/app_runtime/lwjgl/<版本>`。

```mermaid
sequenceDiagram
    participant Build as "Gradle buildLwjgl"
    participant Module333 as "lwjgl-3.3.3 任务"
    participant Module341 as "lwjgl-3.4.1 任务"
    participant AssetDir as "FCL assets/app_runtime/lwjgl"

    Build->>Module333: 执行 jar 任务
    Module333->>AssetDir: 输出 lwjgl-3.3.3 合并模块与排除模块
    Build->>Module341: 执行 jar 任务
    Module341->>AssetDir: 输出 lwjgl-3.4.1 合并模块与排除模块
    AssetDir-->>Build: 构建完成，FCL 可在运行时加载对应版本
```

**图表数据来源**
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

**章节数据来源**
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

### FCL 构建关键设置

`FCL/build.gradle.kts` 定义了应用的核心构建行为，包括命名空间、SDK 版本、NDK 版本、ABI 拆分、JRE 资产过滤、内置 JAR SHA1 更新任务和 Checkstyle 检查。

#### 关键版本与命名空间

| 配置项 | 值来源 | 用途 |
|---|---|---|
| `namespace` | 硬编码为 `com.tungsten.fcl` | 与 `applicationId` 保持一致的库/应用命名空间。 |
| `compileSdk` | `libs.versions.compileSdk`，当前为 `35` | 控制编译可用的 Android API。 |
| `minSdk` | `libs.versions.minSdk`，当前为 `26` | 最低可用系统版本。 |
| `targetSdk` | `libs.versions.targetSdk`，当前为 `34` | 目标系统版本与权限提示策略参考。 |
| `ndkVersion` | 硬编码为 `27.0.12077973` | 指定外部 Native 构建使用的 NDK 版本。 |
| `signingConfigs.FCLKey` | 引用 `../key-store.jks` | Release 与 Debug 共用签名配置。 |
| `signingConfigs.FCLDebugKey` | 引用 `../debug-key.jks` | 调试专用测试变体签名。 |

#### ABI 分割

`splits.abi` 根据 `-Darch` 系统属性决定是否拆分 ABI。默认 `all` 不进行拆分；当指定 `arm`、`arm64`、`x86`、`x86_64` 时，仅包含对应 ABI 列表。注意此处使用的是 AGP 的 `splits` API，且通过 `reset()` 清理默认组合后按条件 `include(...)` 精确选择。

#### filterJreAssets

`filterJreAssets` 自定义 Sync 任务，用于按目标架构筛选 `src/main/jreAssets` 中的 JRE 压缩包：

- 输入显式声明 `arch` 属性，防止切换架构时误判任务为最新。
- 默认拷贝全部资产。
- 当 `arch != all` 时，排除除 `bin-<arch>.tar.xz` 以外的所有 `bin-*` 压缩包。

该任务是按需裁剪 JRE 资源的重要环节。

#### updateBuiltinJarSha1

`updateBuiltinJarSha1` 是一个简单 Task，负责为 `assets/game` 下的内置 JAR 生成同名 `.sha1` 文件：

- 扫描 `MioLibPatcher.jar` 与 `MioLaunchWrapper.jar`。
- 使用 SHA-1 计算小写十六进制哈希。
- 若已有 `.sha1` 内容与当前哈希不一致，则重写文件。
- 任务未声明 Gradle 输入与输出目录，从而避免 lint 消费者触发隐式依赖错误。

#### Checkstyle

`FCL/build.gradle.kts` 启用了标准 `checkstyle` 插件，并指向根目录 `config/checkstyle/checkstyle.xml`。由于 AGP 不提供 Java 的 SourceSetContainer，构建脚本手动注册一个 `checkstyle` 验证任务，仅扫描 `src/main/java` 下的 Java 文件，同时将最大错误数与警告数都设为 `0`，即任何不符合规则的代码都会导致构建失败。

```mermaid
flowchart TD
    Start(["FCL 构建开始"]) --> ReadProperties["读取 local.properties 与环境变量"]
    ReadProperties --> Ndk["配置 ndkVersion 与 externalNativeBuild"]
    Ndk --> Sdk["读取 compileSdk/minSdk/targetSdk"]
    Sdk --> Sign["配置签名方案与 v2/v3 签名"]
    Sign --> Split{"-Darch 是否为 all"}
    Split -->|"是"| PackAll["打包全部 ABI"]
    Split -->|"否"| PickAbi["按 arch 选择 armeabi-v7a/arm64-v8a/x86/x86_64"]
    PackAll --> FilterJre["filterJreAssets 过滤 JRE"]
    PickAbi --> FilterJre
    FilterJre --> Sha1["updateBuiltinJarSha1 更新内置 JAR 校验值"]
    Sha1 --> Verify["checkstyle 校验 Java 源码"]
    Verify --> End(["构建结束"])
```

**图表数据来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

**章节数据来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

### 包名与命名空间约定

项目在代码与 Gradle 中采用了以下命名约定：

| 包名或命名空间 | 归属位置 | 用途 |
|---|---|---|
| `com.tungsten.fcl` | `FCL/build.gradle.kts` 与 `AndroidManifest.xml` | 应用命名空间与应用主体包根。 |
| `com.mio` | `FCL/src/main/java/com/mio` | Mio 框架相关的数据、缓存与服务类。 |
| `com.oracle.dalvik` | 原生与 JVM 桥接目录 | 针对 Dalvik 与 ART 环境的特殊兼容实现。 |
| `org.lwjgl` | `LWJGL/3.3.3/src/main/java/org/lwjgl` 与 `LWJGL/3.4.1/src/main/java/org/lwjgl` | LWJGL 的 GLFW、OpenGL、SDL 等绑定层。 |
| `net.burningtnt.terracotta` | `Terracotta/build.gradle.kts` 与 `Terracotta/src/main/java` | Terracotta Android API 库命名空间。 |
| `com.sun.nio.zipfs` | `ZipFileSystem/build.gradle.kts` | ZIP 文件系统在 SPI 机制下暴露给 Java NIO 的路径访问层。 |

这些包名不仅出现在源码树中，也决定模块间的可见范围与 Android 资源隔离行为。`Terracotta` 与 `ZipFileSystem` 使用独立的 Android 库命名空间，避免与宿主应用类名冲突。

**章节数据来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [Terracotta/build.gradle.kts:1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [ZipFileSystem/build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [LWJGL/3.3.3/build.gradle.kts:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L20)
- [LWJGL/3.4.1/build.gradle.kts:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L20)

### AndroidManifest.xml 组件总览

`FCL/src/main/AndroidManifest.xml` 定义了应用权限、`Application` 全局属性和四类 Android 组件。

| 组件类型 | 注册组件 | 说明 |
|---|---|---|
| Activity | `SplashActivity` | 应用入口，监听 `MAIN` + `LAUNCHER`，横向锁定。 |
| Activity | `MainActivity` | 主界面活动。 |
| Activity | `WebActivity` | Web 展示界面。 |
| Activity | `ControllerActivity` | 控制器配置界面。 |
| Activity alias | `ImportActivity` | 别名形式接收 `zip`、`.mrpack`、`.7z` 等导入请求，转发至 `SplashActivity`。 |
| Activity | `ShellActivity` | 面向竖屏终端式交互界面。 |
| Activity | `JVMActivity` | 启动 JVM 与游戏主进程的核心活动。 |
| Activity | `JVMCrashActivity` | 在独立 `crash` 进程中显示崩溃信息。 |
| Activity | `com.tungsten.fcllibrary.browser.FileBrowserActivity` | 来自 `FCLLibrary` 的文件浏览界面。 |
| Activity | `com.tungsten.fcllibrary.crash.CrashReportActivity` | 来自 `FCLLibrary` 的崩溃报告界面。 |
| Service | `com.tungsten.fclcore.download.ProcessService` | 运行在 `:jvm` 进程的后台下载/处理服务。 |
| Service | `com.mio.download.DownloadService` | Mio 框架下载服务。 |
| Service | `com.mio.service.GameService` | 游戏期间维持前台服务的长生命任务服务。 |
| Service | `.terracotta.TerracottaVPNService` | 具备 `BIND_VPN_SERVICE` 权限的 VPN 服务。 |
| Provider | `.scoped.FolderProvider` | 公开 Document Provider，authority 由 `${applicationId}.document.provider` 决定。 |
| Provider | `androidx.core.content.FileProvider` | 常规 URI 共享 Provider，authority 由 `${applicationId}.provider` 决定。 |
| Provider | `com.tungsten.fcllibrary.crash.CrashReporterInitProvider` | 崩溃上报初始化 Provider。 |

```mermaid
classDiagram
    class 应用 {
        +"com.tungsten.fcl"
        +"splash、main、web、controller、shell、jvm 等活动"
        +"下载与游戏后台服务"
        +"VPN 服务"
        +"DocumentProvider 与 FileProvider"
    }

    class 登录与导入 {
        +"ImportActivity 别名"
        +"VIEW file/content"
        +"接受 zip 与压缩格式"
    }

    class 游戏运行时 {
        +"JVMActivity"
        +"ProcessService"
        :"JVM 与 NDK 资源"
        : "LWJGL 3.3.3 或 3.4.1"
    }

    class 网络代理 {
        :"TerracottaVPNService"
        : "Terracotta 库"
    }

    class 文件访问 {
        :"FolderProvider"
        :"FileProvider"
        :"ZipFileSystem 支持"
    }

    应用 --> 登录与导入
    应用 --> 游戏运行时
    应用 --> 网络代理
    应用 --> 文件访问
```

**图表数据来源**
- [FCL/src/main/AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

**章节数据来源**
- [FCL/src/main/AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

### 模块间调用关系简化图

综合 `settings.gradle.kts`、`LWJGL/*` 构建脚本与 `FCL/build.gradle.kts`，可以把模块依赖简化为：

```mermaid
graph LR
    FCL["FCL<br/>com.tungsten.fcl"] -->|间接获取资源| Lwjgl333["lwjgl-3.3.3<br/>assets 输出"]
    FCL -->|间接获取资源| Lwjgl341["lwjgl-3.4.1<br/>assets 输出"]
    FCL -->|运行时依赖| Terracotta["Terracotta<br/>net.burningtnt.terracotta"]
    FCL -->|运行时依赖| ZipFS["ZipFileSystem<br/>com.sun.nio.zipfs"]
    Lwjgl333 --> Runtime["app_runtime/lwjgl/3.3.3"]
    Lwjgl341 --> Runtime2["app_runtime/lwjgl/3.4.1"]
```

此关系强调两点：

1. `Terracotta` 与 `ZipFileSystem` 是真实 Android 库模块。
2. `:LWJGL:lwjgl-3.3.3` 与 `:LWJGL:lwjgl-3.4.1` 是通过构建期任务向 `FCL` 的 `assets/app_runtime/lwjgl` 注入运行时的资源组装点，而非典型 Gradle Jar 依赖。

**图表数据来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

## 依赖关系分析

| 方向 | 依赖方 | 被依赖方 | 依赖性质 |
|---|---|---|---|
| FCL → Terracotta | `FCL` | `Terracotta` | Android 库引用，使用 `net.burningtnt.terracotta` API 及 JNI。 |
| FCL → ZipFileSystem | `FCL` | `ZipFileSystem` | Android 库引用，使用 `com.sun.nio.zipfs.FileSystemProvider`。 |
| FCL → LWJGL 3.3.3 | `FCL` 构建产物 | `:LWJGL:lwjgl-3.3.3` | 构建期资源输出写入 `assets/app_runtime/lwjgl/3.3.3`。 |
| FCL → LWJGL 3.4.1 | `FCL` 构建产物 | `:LWJGL:lwjgl-3.4.1` | 构建期资源输出写入 `assets/app_runtime/lwjgl/3.4.1`。 |
| LWJGL 子模块 → FCL | `:LWJGL:lwjgl-3.3.3`、`:LWJGL:lwjgl-3.4.1` | `FCL/src/main/assets` | 反向写入路径，属于构建期约定式输出。 |

`gradle/libs.versions.toml` 集中管理 AndroidX、序列化、Room、Gson、Commons IO、ByteHook、JSoup 等依赖版本；根级 `build.gradle.kts` 通过 `buildscript classpath` 覆盖 R8 版本，以解决 AGP 捆绑编译器与新 Kotlin 版本之间的兼容问题。`gradle.properties` 中开启了 `android.useAndroidX=true` 与 `android.nonTransitiveRClass=true`，有助于减少资源体积并降低 R 类膨胀风险。

**章节数据来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

## 性能考虑

从模块划分角度看，本项目已经做出若干有利于构建与运行体验的设计：

- **模块化隔离**：Terracotta 与 ZipFileSystem 以独立 Android 库发布，避免把原生代码、资源和服务暴露到错误的包边界。
- **LWJGL 构建期合并**：把多个 LWJGL 模块一次性合并并固定输出路径，避免每次运行时重复解包或扫描。
- **JRE 资产裁剪**：`filterJreAssets` 只保留目标架构需要的 JRE 压缩包，减少 APK 中无用运行时的体积。
- **ABI 拆分**：通过 `-Darch` 控制 ABI 分组，适合快速制作单架构安装包和减小单包体积。
- **R8 版本覆盖**：根构建脚本显式升级 R8，可减少因 Kotlin 新字节码导致的 D8/R8 解析失败。
- **非传递 R 类**：开启 `android.nonTransitiveRClass` 可降低大工程的资源索引压力。

需要注意的风险点是：`filterJreAssets` 必须始终在切 ABI 构建前执行，否则可能残留上一架构 JRE 包；`updateBuiltinJarSha1` 不声明输出会每次都重新计算哈希，但好处是可以避免 lint 消费该任务的隐式依赖问题。Checkstyle 设置为零错误、零警告，有助于在合并源码时保证 Java 代码风格统一。

[本节为通用建议汇总，无需特定源文件分析]

## 故障排查指南

| 现象 | 可能原因 | 排查方向 |
|---|---|---|
| 模块依赖在 IntelliJ 或 Android Studio 无法解析 | LWJGL 子模块以数字开头 | 确认使用了 `:LWJGL:lwjgl-3.3.3` 与 `:LWJGL:lwjgl-3.4.1` 合法模块名，并检查 `project(...).projectDir` 是否正确映射到 `LWJGL/3.3.3` 与 `LWJGL/3.4.1`。 |
| 切换到 arm64 后仍有其它架构 JRE 包 | `filterJreAssets` 未检测到架构变化 | 检查是否传入 `-Darch=arm64`，并确保该任务输入中包含 `arch` 属性。 |
| 内置 JAR 未被正确复用 | 运行时发现 `*.sha1` 与实际 JAR 不同 | 执行 `updateBuiltinJarSha1`，确认 `assets/game/MioLibPatcher.jar.sha1` 与 `MioLaunchWrapper.jar.sha1` 已更新。 |
| Java 代码提交引发 CI 构建失败 | Checkstyle 配置为零错误零警告 | 检查 `config/checkstyle/checkstyle.xml` 与 `FCL/src/main/java` 是否符合规则。 |
| NDK 头文件或符号解析失败 | `ndkVersion` 与 CMake 环境不一致 | 核对 `27.0.12077973` 是否与本地 NDK 安装匹配。 |
| LWJGL 合并后出现 META-INF 冲突 | 模块合并顺序或排除模块未同步 | 查看 `LWJGL/*/build.gradle.kts` 中 `excludedModules` 与 `lwjglModules` 配置是否完整。 |

**章节数据来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

## 结论

FoldCraftLauncher 的项目结构清晰区分了应用层、库层与构建期资源层：`FCL` 作为最终装配应用，`Terracotta` 和 `ZipFileSystem` 提供独立库能力，`LWJGL` 则以两个版本化的 Java 任务形式向 `FCL` 的 asset 目录写入运行所需类包。`settings.gradle.kts` 中的四组模块注册加上 LWJGL 的数字命名重定向，既保留了历史目录版本语义，又兼顾了 IDE 的可识别性。`FCL/build.gradle.kts` 中的 `namespace`、SDK/NDK 版本、ABI 拆分、JRE 过滤、SHA1 更新与 Checkstyle 共同构成可复现、可校验、可扩展的构建基线。AndroidManifest 中围绕 Splash、导入、控制器、Shell、JVM、VPN 服务和两套 Provider 的组件布局，则体现了启动、加载、网络代理、文件访问与崩溃回退的典型移动端游戏 launcher 职责划分。

[本节为总结内容，无需特定源文件分析]