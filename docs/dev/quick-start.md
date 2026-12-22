---
title: "快速开始"
sidebar_label: "快速开始"
---

# 快速开始

<cite>

**本文档引用的文件**   
- [README.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [gradle/wrapper/gradle-wrapper.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [FCL/src/main/AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)
- [.github/workflows/build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [docs/source-reading/12-build-manifest-jni-res.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md)

</cite>

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能注意事项](#性能注意事项)
8. [故障排除指南](#故障排除指南)
9. [结语](#结语)

## 引言

FoldCraft Launcher（简称 FCL）是一个在 Android 平台上运行 Minecraft Java 版（Java Edition）的启动器，基于 HMCL 的核心功能、使用 Amethyst-Android（PojavLauncher 的 Android 分支）后端开发。它支持全版本 Minecraft、Forge/NeoForge/LiteLoader/OptiFine/Fabric/Quilt/Cleanroom 等模组加载器，内置多版本 Java 运行时（Java 8 / 17 / 21 / 25），并提供虚拟鼠标、自定义按键映射、光影支持与动态资源管理。

对首次克隆源码的开发者而言，「快速开始」的目标是在 **10 分钟内**完成：安装前置环境 → 克隆并打开工程 → 编写 `local.properties` → 执行一次 Debug 构建并安装到设备。本文档将围绕这些目标展开。

## 项目结构

仓库采用 Gradle 多模块组织方式，顶层 `build.gradle.kts` 仅注册插件并覆盖 R8 版本，真正的 Android 应用逻辑位于 `FCL` 子模块，另有若干辅助模块。

```mermaid
graph TB
    subgraph "根项目"
        Root["build.gradle.kts<br/>聚合配置 + R8 覆盖"]
        Wrapper["gradle/wrapper/gradle-wrapper.properties<br/>Gradle 8.14.4"]
        Versions["gradle/libs.versions.toml<br/>统一版本号"]
        Props["gradle.properties<br/>JVM 参数 + AndroidX"]
    end

    subgraph "子模块"
        FCL["FCL<br/>主应用 (com.tungsten.fcl)"]
        Terracotta["Terracotta<br/>联机方案 JNI 封装"]
        ZipFS["ZipFileSystem<br/>OpenJDK zipfs 移植"]
        LWJGL["LWJGL<br/>3.3.3 / 3.4.1 两套适配"]
    end

    subgraph "外部资源"
        CI[".github/workflows/build.yml<br/>CI 签名密钥注入"]
        Docs["docs/source-reading/*<br/>源码阅读文档"]
    end

    Root --> FCL
    Root --> Terracotta
    Root --> ZipFS
    Root --> LWJGL
    Wrapper --> Root
    Versions --> Root
    Props --> Root
    CI --> Root
    Docs --> Root
```

**图表来源**  
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

各子模块通过 `settings.gradle.kts` 声明引入，其中 `LWJGL` 因目录名以数字开头无法被 IDE 正确解析模块依赖，因此使用了合法名称并重定向 `projectDir` 的技巧。

**章节来源**  
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [README.md:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L1-L40)

## 核心组件

本节聚焦与构建和首次运行直接相关的几个关键配置点。

| 配置项 | 位置 | 作用 |
|---|---|---|
| AGP | [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20) | Android Gradle Plugin 8.13.2，指定编译 SDK、min/targetSdk 等 |
| Kotlin | [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20) | Kotlin 2.4.10；需要匹配上层 R8 版本 |
| NDK | [FCL/build.gradle.kts:170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L170) | NDK 27.0.12077973，CMake 原生代码编译 |
| Gradle Wrapper | [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8) | Gradle 8.14.4，自动下载 |
| JVM 参数 | [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22) | `-Xmx2048m -Dfile.encoding=UTF-8` |
| 包名 | [FCL/build.gradle.kts:30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L30)、[FCL/src/main/AndroidManifest.xml:55](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L55) | `com.tungsten.fcl` |
| ABI 分片 | [FCL/build.gradle.kts:148-165](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L165) | 通过 `-Darch` 或 `local.properties` 的 `arch` 过滤 |
| 签名 | [FCL/build.gradle.kts:38-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L38-L70) | `key-store.jks`（正式）、`debug-key.jks`（调试） |
| API Key | [FCL/build.gradle.kts:44-46](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L44-L46) | Curse/OAuth API Key，注入为 `resValue` |

**章节来源**  
- [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20)
- [FCL/build.gradle.kts:30-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L30-L170)
- [FCL/src/main/AndroidManifest.xml:55-65](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L55-L65)

## 架构总览

从构建产物角度看，FCL 的工程架构图如下：

```mermaid
graph LR
    A["开发者本机<br/>Android Studio / JDK / NDK"] --> B["Gradle 8.14.4<br/>Wrapper 自动下载"]
    B --> C["AGP 8.13.2"]
    C --> D["Kotlin 2.4.10"]
    C --> E["R8 9.4.17<br/>覆盖 AGP 捆绑版本"]
    C --> F["NDK 27.0.12077973<br/>CMake"]
    C --> G["AAPT2 / desugar_jdk_libs"]
    F --> H["native/*.so"]
    D --> I["com.tungsten.fcl<br/>主 APK"]
    E --> I
    G --> I
    H --> I
    I --> J["设备安装与运行"]
```

**图表来源**  
- [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20)
- [build.gradle.kts:8-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L8-L16)
- [FCL/build.gradle.kts:140-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L140-L170)

## 详细组件分析

### 环境准备：前置条件

在克隆源码之前，请先确认本地已具备以下组件。它们决定了能否成功解析 Gradle 依赖、调用 AGP、以及编译 Native 层。

| 必需组件 | 要求 | 说明 |
|---|---|---|
| Android Studio | 最新稳定版（内含 AGP 8.13.2） | 提供 IDE 集成、SDK/NDK 管理面板 |
| JDK | 17+ | `compileOptions.sourceCompatibility` 与 `targetCompatibility` 均为 Java 17 |
| Gradle Wrapper | 随仓库自带 | Gradle 8.14.4，由 `gradle/wrapper` 自动下载 |
| NDK | 27.0.12077973 | 与 `ndkVersion` 严格一致，用于 `jni/CMakeLists.txt` |
| SDK build-tools / platform | compileSdk = 35 | `libs.versions.toml` 中定义 |
| Git | — | 用于克隆源码 |

> 提示：NDK 可通过 Android Studio 的 SDK Manager → SDK Tools 勾选 `NDK (Side by side)` 并选择 `27.0.12077973` 进行安装。

**章节来源**  
- [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20)
- [FCL/build.gradle.kts:148-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L170)
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)

### 获取源码与打开工程

1. **克隆源码**
   ```bash
   git clone https://github.com/FCL-Team/FoldCraftLauncher.git
   cd FoldCraftLauncher
   ```

2. **用 Android Studio 打开工程**
   - 打开 Android Studio → `File → Open` → 选中仓库根目录（即包含 `settings.gradle.kts` 的目录）。
   - IDE 会自动识别 Gradle 项目并开始同步。此时如果 `local.properties` 不存在，构建会失败（见下一节）。

3. **同步完成后**，确认 `External Libraries` 中能解析到 `com.android.application` 插件（AGP 8.13.2）以及 Kotlin 2.4.10。

### local.properties 配置与 keystore

`local.properties` 是开发者在**本地机器**上配置的私有信息，不会被提交到 Git（已被 `.gitignore` 忽略）。它在构建中的作用有两类：

#### （1）定位 SDK 与 NDK

`FCL/build.gradle.kts` 会从 `${rootDir}/local.properties` 中读取属性（若存在），但**不会直接使用其中的值**。真正决定构建行为的是：
- 命令行传入的 `-Darch`（优先）；
- 其次才是 `local.properties` 中的 `arch`（默认 `all`），当为 `arm64` 时会将系统属性置为 `arm64`。

因此，为了让 CMake 能找到 NDK，你需要保证 `ndk.dir` 指向已安装的 NDK，或直接让 AGP 从 SDK Manager 管理的路径自动解析；同样地，`sdk.dir` 指向 Android SDK 安装目录即可让 Gradle 定位平台。

`local.properties` 典型内容要点：
- `sdk.dir` → Android SDK 路径
- `ndk.dir` → NDK 27.0.12077973 路径（例如 `.../ndk/27.0.12077973`）

#### （2）keystore 与密码

签名相关密码的读取顺序为：**环境变量 `FCL_KEYSTORE_PASSWORD` 优先，回退到 `local.properties` 中的 `pwd`**。密码用于两个签名配置：
- `FCLKey` → 使用 `../key-store.jks`，别名 `FCL-Key`；
- `FCLDebugKey` → 使用 `../debug-key.jks`，别名 `FCL-API`，密码固定为 `FCL-Debug`。

注意：`release` 与 `debug` 两个变体都绑定 `FCLKey`，而测试专用的 `fordebug` 变体绑定 `FCLDebugKey`。此外，所有签名均启用 v2 + v3（v1 关闭）。

除了密码，`local.properties` 还可以提供：
- `curse.api.key` → 对应 CI 变量 `CURSE_API_KEY`；
- `oauth.api.key` → 对应 CI 变量 `OAUTH_API_KEY`；
- `arch=arm64` → 仅打包 `arm64-v8a`，显著减小 APK 体积。

API Key 会被注入为 `resValue`（`curse_api_key`、`oauth_api_key`），并在每个变体中生效。

```mermaid
flowchart TD
    Start(["读取 local.properties"]) --> HasFile{"文件是否存在?"}
    HasFile -->|否| Empty["properties 为空"]
    HasFile -->|是| Load["Properties.load()"]
    Load --> ReadPwd["读取 pwd"]
    Load --> ReadCurse["读取 curse.api.key"]
    Load --> ReadOAuth["读取 oauth.api.key"]
    Load --> ReadArch["读取 arch (默认 all)"]
    ReadArch --> ArchCheck{"arch == arm64 ?"}
    ArchCheck -->|是| SetProp["System.setProperty('arch','arm64')"]
    ArchCheck -->|否| Skip["保持默认 all"]
    SetProp --> Done(["构建阶段可用"])
    Skip --> Done
    ReadPwd --> EnvCheck{"存在环境变量 FCL_KEYSTORE_PASSWORD?"}
    EnvCheck -->|是| UseEnv["使用环境变量密码"]
    EnvCheck -->|否| UseLocal["使用 local.properties.pwd"]
    UseEnv --> Done
    UseLocal --> Done
```

**图表来源**  
- [FCL/build.gradle.kts:32-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L32-L70)

**章节来源**  
- [FCL/build.gradle.kts:32-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L32-L70)
- [.github/workflows/build.yml:23](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L23)
- [docs/source-reading/12-build-manifest-jni-res.md:7](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L7)

### 常见构建命令

所有命令都在**仓库根目录**执行（通过 Gradle Wrapper 保证环境一致性）。

| 场景 | 命令 | 说明 |
|---|---|---|
| 清理缓存 | `./gradlew clean` | 删除 `app/build` |
| Debug 全 ABI | `./gradlew :FCL:assembleDebug` | 打包全部 ABI |
| Debug 指定 ABI | `./gradlew :FCL:assembleDebug -Parch=arm64-v8a` | 实际生效参数是 `-Darch=arm64`，见下 |
| Release 全 ABI | `./gradlew :FCL:assembleRelease` | 需要 `FCL_KEYSTORE_PASSWORD` 或 `local.properties.pwd` |
| 指定 ABI 后生成 release | `./gradlew :FCL:assembleRelease -Darch=arm64-v8a` | ABI 切片 |
| 只检查格式 | `./gradlew :FCL:checkstyle` | Checkstyle 规则位于 `config/checkstyle/checkstyle.xml` |

> 关于 ABI：`splits` 中读取的是 `System.getProperty("arch", "all")`。`local.properties.arch` 仅在未通过命令行传入 `-Darch` 时才生效，且值为 `arm64` 时才切换。因此推荐的 ABI 限定写法是传 `-Darch`（如 `arm64`、`arm`、`x86`、`x86_64`），而非只写 `-Parch`；`-Parch` 会在构建时转为系统属性，最终由 `System.getProperty("arch")` 取到。

ABI 开关对应的映射为：`arm → armeabi-v7a`、`arm64 → arm64-v8a`、`x86 → x86`、`x86_64 → x86_64`。

另外，`filterJreAssets` 任务会根据 `arch` 过滤内置 JRE 压缩包（保留 `version`、`universal` 和当前架构的 `bin-<arch>.tar.xz`），非 `all` 构建可显著减少 APK 体积。

**章节来源**  
- [FCL/build.gradle.kts:32-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L32-L70)
- [FCL/build.gradle.kts:148-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L200)

### 首次运行流程

应用入口为 `SplashActivity`，它在清单中被声明为 `LAUNCHER` 入口活动（`android:exported="true"`），屏幕方向固定为横屏 `sensorLandscape`。

首次运行的典型流程如下：

```mermaid
sequenceDiagram
    participant U as "用户"
    participant Splash as "SplashActivity"
    participant App as "FCLApp"
    participant Provider as "Storage/Permission"
    participant Main as "MainActivity"

    U->>Splash: 点击桌面图标
    Splash->>Splash: 启动引导/显示 Logo
    Splash->>App: 初始化全局上下文
    App->>Provider: 申请存储/网络/通知等权限
    Provider-->>App: 授予结果
    App->>App: 解压/校验内置 JRE 与 Assets
    App->>Main: 跳转到主界面
    Main-->>U: 展示游戏列表、可安装版本
```

**图表来源**  
- [FCL/src/main/AndroidManifest.xml:55-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L55-L90)
- [FCL/src/main/AndroidManifest.xml:95-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L95-L140)

关键要点：
- 清单声明了大量运行时所需权限，包括 `INTERNET`、`MANAGE_EXTERNAL_STORAGE`、`POST_NOTIFICATIONS`、`REQUEST_INSTALL_PACKAGES`、`FOREGROUND_SERVICE_*` 系列、`RECORD_AUDIO` 等。
- 应用名为 `FCLApp`，通过 `android:name=".FCLApp"` 注册。
- 除主入口外，还注册了 `ImportActivity`（支持通过 `file:`/`content:` 导入 zip/mrpack/7z 整合包）、`WebView` 页面 `WebActivity`、手柄配置 `ControllerActivity`、Shell 终端 `ShellActivity`、JVM 运行 `JVMActivity` 以及崩溃捕获页 `JVMCrashActivity`。
- 提供了多个前台服务（`ProcessService`、`DownloadService`、`GameService`、`TerracottaVPNService`）。

**章节来源**  
- [FCL/src/main/AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

### 如何安装第一个版本并启动游戏的最小可用路径

1. 确保已通过 `./gradlew :FCL:assembleDebug` 或 `-Darch` 版本构建出 APK。
2. 连接设备（开启 USB 调试）并授权。
3. 通过 `adb install <apk-path>` 或在 Android Studio 中直接 Run。
4. 首次启动会进入 `SplashActivity` 并完成权限授予、协议同意等流程。
5. 程序会检测内置 JRE 资产，按 `filterJreAssets` 的规则过滤后的 JRE 包进行解压与校验（内置 jar 会生成 `sha1` 文件用于增量解压判断）。
6. 进入 `MainActivity` 后，你可以在列表中选择一个 Minecraft 版本，FCL 会自动下载所需的 Java 运行时与游戏本体，随后通过 `JVMActivity` 启动。
7. 若需联机，可通过 `TerracottaVPNService`（`BIND_VPN_SERVICE`）建立局域网联机通道。

> 说明：内置 JRE 资产的架构过滤逻辑见 `FilterJreAssets` 任务；内置 jar（`MioLibPatcher.jar`、`MioLaunchWrapper.jar`）会生成同名 `.sha1` 校验文件，用于在运行时比对并跳过重复解包。

**章节来源**  
- [FCL/build.gradle.kts:148-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L200)
- [FCL/src/main/AndroidManifest.xml:130-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L130-L207)

## 依赖分析

根工程的模块依赖关系非常扁平：`settings.gradle.kts` 集中声明了四个子模块及其别名重定向。

```mermaid
graph TB
    Root["根 project<br/>settings.gradle.kts"]
    FCL[":FCL"]
    TERR[":Terracotta"]
    ZIP[":ZipFileSystem"]
    LWJ33[":LWJGL:lwjgl-3.3.3"]
    LWJ34[":LWJGL:lwjgl-3.4.1"]

    Root --> FCL
    Root --> TERR
    Root --> ZIP
    Root --> LWJ33
    Root --> LWJ34

    Note["LWJGL 模块目录名为数字开头<br/>→ 通过 projectDir 重定向至 LWJGL/3.x.y"]
    Note -.-> LWJ33
    Note -.-> LWJ34
```

**图表来源**  
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

依赖解析方面，`dependencyResolutionManagement` 设置了 `FAIL_ON_PROJECT_REPOS`，意味着任何子模块都不得再自行声明 `repositories { }`，所有仓库统一由根配置提供（`google()`、`mavenCentral()`、`jitpack.io`）。

插件版本统一通过 `gradle/libs.versions.toml` 的 `[plugins]` 段引用（`android-application`、`android-library`、`kotlin-android`、`kotlin-serialization`、`ksp`），避免硬编码版本号。

**章节来源**  
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [gradle/libs.versions.toml:70-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L70-L88)

## 性能注意事项

- **Gradle Daemon 内存**：`gradle.properties` 设置 `org.gradle.jvmargs=-Xmx2048m`，若本地内存充足可调高该值以减少重新索引时间。
- **并行构建**：`org.gradle.parallel` 被注释掉，建议仅在确认无状态冲突的项目中启用。
- **ABIs 与 APK 体积**：每次构建默认产出全部 ABI，`filterJreAssets` 也会复制全部 JRE 包。建议按需通过 `-Darch` 缩小产物，尤其在频繁迭代时。
- **资源 RClass 命名空间**：`android.nonTransitiveRClass=true` 会隔离各模块 R 类，有利于减小 R 类体积，但需要保证资源引用不跨模块依赖。
- **desugaring**：启用了 `coreLibraryDesugaringEnabled`（`desugar_jdk_libs`）以在 minSdk 26 上使用 java.time 等高级 API。
- **JNI 打包策略**：`packaging.useLegacyPackaging = true` 并声明 `pickFirsts += "**/libbytehook.so"`，避免多个 native 库产生重复条目导致打包报错。

## 故障排除指南

| 问题 | 可能原因 | 解决方案 |
|---|---|---|
| 签名配置失败（找不到 `key-store.jks`） | 未准备证书文件或密码为空 | 在 `../key-store.jks` 放置密钥库，并通过环境变量 `FCL_KEYSTORE_PASSWORD` 或 `local.properties` 的 `pwd` 提供密码 |
| 签名配置失败（fordebug 变体异常） | `testBuildType` 使用 `fordebug` 变体 | 该变体使用 `debug-key.jks` 且密码固定为 `FCL-Debug`；检查 `applicationIdSuffix` 与 `file_browser_provider` resValue 是否与 FileProvider authority 一致 |
| R8 版本不匹配（Kotlin 2.4 产物构建失败） | AGP 8.13 捆绑的 D8/R8 8.13.19 只支持到 Kotlin 2.3 | 根 `build.gradle.kts` 已通过 `buildscript` classpath 显式升级为 `com.android.tools:r8:9.4.17`，请确保使用该根配置 |
| ABI 缺失 so（`UnsatisfiedLinkError` 或安装失败） | 构建时未包含目标 ABI 的 native 库 | 使用 `-Darch=<目标架构>` 构建；若使用 `local.properties.arch` 请确认其值为 `arm64` |
| NDK 版本不一致（CMake 报错） | 本地安装的 NDK 与 `ndkVersion = "27.0.12077973"` 不一致 | 使用 SDK Manager 精确安装 27.0.12077973，或在 `local.properties.ndk.dir` 指向该版本 |
| CI 环境下构建失败（签名缺失） | CI 未注入 keystore 密码 | CI 工作流通过 `FCL_KEYSTORE_PASSWORD` 环境变量注入（见 `.github/workflows/build.yml`） |
| 构建时报库仓库错误 | 子模块自行声明了 `repositories {}` | `settings.gradle.kts` 已启用 `RepositoriesMode.FAIL_ON_PROJECT_REPOS`，移除子模块中的仓库声明 |
| 首次运行闪退于权限/存储 | Android 13+ 的运行时权限模型 | 确保授予存储与通知权限，清单中已声明 `POST_NOTIFICATIONS` 等权限 |

### R8 版本匹配的特别说明

根 `build.gradle.kts` 中明确记录了 AGP 8.13 与 Kotlin 2.4 的版本约束关系：AGP 捆绑的 R8 8.13.19 只能处理 Kotlin 2.3 的产物，升级到 Kotlin 2.4 需要将 R8 提升到 9.1.29+。工程中已将 R8 锁定为 `9.4.17`，这是 Kotlin 2.4 产物的最低兼容要求之一。

### ABI 与 asset 过滤的联动

当 `-Darch` 不为 `all` 时，`splits.abi` 仅保留对应架构；同时 `filterJreAssets` 会排除其他架构的 `bin-*.tar.xz`，并把当前架构作为任务的输入以保证架构切换后重建。这意味着如果你发现切换 ABI 后产物仍残留旧架构 JRE，请检查 `-Darch` 是否正确传入而非仅依赖 `-Parch`。

**章节来源**  
- [build.gradle.kts:8-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L8-L16)
- [FCL/build.gradle.kts:32-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L32-L70)
- [FCL/build.gradle.kts:148-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L200)
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [.github/workflows/build.yml:23](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L23)

## 结语

通过以上步骤，你应在 10 分钟内完成 FCL 源码的本地构建与首次安装：准备好 Android Studio / JDK 17+ / NDK 27.0.12077973，克隆仓库后用 Android Studio 打开工程，填写 `local.properties` 的 `sdk.dir`、`ndk.dir` 以及 keystore 密码（或直接设置 `FCL_KEYSTORE_PASSWORD`），随后执行一次带 `-Darch` 的 Debug 构建即可安装到设备。遇到签名、R8 版本、ABI 或缺失 so 等问题时，对照本文「故障排除指南」逐项排查。

对于希望深入源码的读者，`docs/source-reading/` 目录下提供了事件驱动任务链、FakeFX、UI、控制布局转换、CMake/资源构建流程等专题文档，可作为后续阅读的起点。