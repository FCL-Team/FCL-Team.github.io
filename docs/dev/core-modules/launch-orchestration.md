---
title: "启动编排与 fclauncher"
sidebar_label: "启动编排与 fclauncher"
---

# 启动编排与 fclauncher

<cite>

**本文档引用的文件**   
- [FCLauncher.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java)
- [VMLauncher.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/oracle/dalvik/VMLauncher.java)
- [Architecture.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java)
- [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java)
- [FCLBridge.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java)
- [FCLBridgeCallback.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridgeCallback.java)
- [DefaultLauncher.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java)
- [LauncherHelper.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt)
- [SDLActivity.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/libsdl/app/SDLActivity.java)
- [CallbackBridge.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/lwjgl/glfw/CallbackBridge.java)
- [egl_bridge.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/egl_bridge.c)
- [jre_launcher.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c)

</cite>

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [依赖关系分析](#依赖关系分析)
5. [性能考量](#性能考量)
6. [故障排查指南](#故障排查指南)
7. [结论](#结论)

## 引言

本章聚焦 FoldCraft Launcher（FCL）从「用户点击启动」到「游戏 JVM 实际运行」这一整条启动链路的实现细节，核心围绕三个层面展开：

- **任务编排层**：`com.tungsten.fcl.game.LauncherHelper` 以协程串联版本解析、模组扫描、依赖补全、登录与启动前检查；真正的启动动作委托给 `DefaultLauncher.generateCommandLine()` 组装命令行，再交给原生桥接层 `FCLLaunch` 侧的 `FCLauncher.launchMinecraft()`。
- **运行时环境装配层**：`Architecture.archAsString` / `archAsInt` 把 Android 设备 ABI 推导为 Java 可读的架构字符串；`FCLPath` 集中管理运行时目录常量并负责初始化所有子目录。
- **进程内 JNI 桥接层**：`FCLBridge` 通过 `System.loadLibrary` 加载原生库，暴露 `setenv`、`redirectStdio`、`chdir`、`setLdLibraryPath` 等能力供上层调用，并最终在 `execute(...)` 中重定向日志、安装窗口事件管道、启动引导线程执行 `VMLauncher.launchJVM(args)`。

此外，文档还覆盖 SDL 嵌入式改造（`org.libsdl.app` 移植）、`LD_LIBRARY_PATH` 与 `LIBRARY_PATH` 装配规则、以及常见 ABI 不匹配 / 缺失 `/system/lib*/hw` / JNI 符号解析失败等问题的排查方法。

[本节为概念性介绍，不直接分析具体源码文件]

## 项目结构

FCL 的启动相关代码分布在多个模块中，职责划分清晰：

| 包 / 路径 | 职责 |
| --- | --- |
| `com.tungsten.fcl.game` | 启动编排：`LauncherHelper`，维护 `launchStages` 阶段列表、弹窗、协程生命周期 |
| `com.tungsten.fclcore.launch` | 命令行生成：`DefaultLauncher.generateCommandLine()`、`launch()` |
| `com.tungsten.fclauncher` | JVM 引导：`FCLauncher`（含 `getLibraryPath`、`appendCommonPaths`、`rebaseArgs`、`getJavaLibDir`、`getJvmLibDir`） |
| `com.tungsten.fclauncher.utils` | 运行时常量与环境探测：`FCLPath`、`Architecture` |
| `com.tungsten.fclauncher.bridge` | JNI 对外 API：`FCLBridge`、`FCLBridgeCallback` |
| `org.libsdl.app` | SDL 在 Android 上的活动入口与输入/音频/传感器接入 |
| `org.lwjgl.glfw` | LWJGL GLFW 适配桥（`CallbackBridge`、Android 分支） |
| `com.oracle.dalvik` | 对 Dalvik/ART 的 `VMLauncher.launchJVM(String[])` 本地入口 |
| `jni/*` | 原生代码：`jre_launcher.c`、`egl_bridge.c`、`global_state.h`、`utils.*` |

```mermaid
graph TB
    subgraph "UI 层"
        MainActivity["MainActivity"]
        JVMActivity["JVMActivity"]
        TaskDialog["TaskDialog<br/>任务列表弹窗"]
    end

    subgraph "编排层 (Kotlin)"
        LauncherHelper["LauncherHelper<br/>协程 + 阶段编排"]
    end

    subgraph "核心启动层"
        DefaultLauncher["DefaultLauncher<br/>generateCommandLine / launch"]
        FCLConfig["FCLConfig"]
    end

    subgraph "JVM 引导层"
        FCLauncher["FCLauncher<br/>getLibraryPath / appendCommonPaths"]
        VMLauncher["VMLauncher.launchJVM"]
    end

    subgraph "JNI 桥接层"
        FCLBridge["FCLBridge<br/>redirectStdio / setenv / chdir / setLdLibraryPath"]
        egl_bridge["egl_bridge.c"]
        jre_launcher["jre_launcher.c"]
    end

    subgraph "运行时常量"
        Architecture["Architecture<br/>archAsString / archAsInt"]
        FCLPath["FCLPath<br/>RUNTIME_DIR / MOD_RUNTIME_DIR / FILES_DIR ..."]
    end

    MainActivity --> LauncherHelper
    LauncherHelper --> TaskDialog
    LauncherHelper --> DefaultLauncher
    LauncherHelper --> FCLBridge
    DefaultLauncher --> FCLConfig
    DefaultLauncher --> Architecture
    DefaultLauncher --> FCLPath
    DefaultLauncher --> FCLauncher
    FCLauncher --> Architecture
    FCLauncher --> FCLPath
    FCLauncher --> VMLauncher
    VMLauncher --> egl_bridge
    VMLauncher --> jre_launcher
    FCLBridge --> egl_bridge
```

**图表来源**
- [LauncherHelper.kt:1-100](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L1-L100)
- [DefaultLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLBridge.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L120)
- [Architecture.java:1-111](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java#L1-L111)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

**小节来源**
- [LauncherHelper.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L1-L200)
- [DefaultLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [Architecture.java:1-111](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java#L1-L111)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

## 核心组件

本节逐一梳理启动链路中的关键类及其相互关系。

### FCLauncher —— 原生引导与 Library Path 装配

`FCLauncher` 是 JVM 进程的实际入口，承担以下职责：

- **环境信息记录**：`logStartInfo()` 写入 Renderer、Device、Architecture、CPU、SDK Int、Language 及 FCL Version Code。
- **JRE 路径发现**：`getJavaLibDir(javaPath)` 读取 JRE 的 `release` 文件，取得 `OS_ARCH`；对于 x86 统一映射为 `i386/i486/i586`，然后按 `<javaPath>/lib/<arch>` 枚举找到存在的真实 lib 目录，否则抛 `IOException("Unsupported architecture!")`。
- **JVM 选择**：`getJvmLibDir(javaPath)` 先判定 JDK8（有 `/jre` 前缀），再寻找 `server/libjvm.so` 是否存在来决定 `/server` 还是 `/client`。
- **Library Path 拼接**：`getLibraryPath(Context, javaPath, pluginLibPath, lwjglVersion)` 与重载版配合 `appendCommonPaths`，依次追加：
  - JRE 的 `lib`、`lib/jli`；
  - JDK8 场景下的 `/jre` 前缀路径；
  - 应用自带 `runtime/jna`；
  - 插件目录 `pluginLibPath`（若合法）；
  - `NativeLibPlugin.getPaths(split)`；
  - `FCLPath.MOD_RUNTIME_DIR`；
  - `/system/lib`、`/system/lib64`、`/vendor/lib*`、`/vendor/lib*/hw`、`/system_ext/lib*`；
  - LWJGL natives：`<FCLPath.LWJGL_DIR>/<lwjglVersion>/natives/<archAsStringAndroid>`；
  - 最后附加 `ApplicationInfo.nativeLibraryDir`。
- **ABI 检测辅助**：`isValidPathString(path)` 用于避免传入 `"null"` 空串污染最终 PATH/LD_LIBRARY_PATH。
- **参数重写**：`rebaseArgs(config, libraryPath)` 把第一个参数替换为 `${javaPath}/bin/java`，并在启用 SFPEW 兼容层时把 GL 库改为 `NATIVE_LIB_DIR/libSimpleFPEWrapper.so`。

```mermaid
flowchart TD
    Start(["getLibraryPath(...)"]) --> GetJavaLib["getJavaLibDir(javaPath)<br/>读 release.OS_ARCH"]
    GetJavaLib --> CheckArch{"OS_ARCH 是否可用?"}
    CheckArch -->|"否"| ThrowErr["抛出 IOException: Unsupported architecture!"]
    CheckArch -->|"是"| AddJavaLib["拼入 <javaPath>/lib 与 /lib/jli"]
    AddJavaLib --> IsJDK8{"是否 JDK8?"}
    IsJDK8 -->|"是"| AppendJre["追加 /jre/<lib>/<jvm-lib>"]
    IsJDK8 -->|"否"| SkipJre["跳过 /jre 前缀"]
    AppendJre --> AppendCommon["appendCommonPaths(...)"]
    SkipJre --> AppendCommon
    AppendCommon --> NativDir["拼入 runtime/jna"]
    NativDir --> PluginPath{"pluginLibPath 合法?"}
    PluginPath -->|"是"| AddPlugin["追加 pluginLibPath"]
    PluginPath -->|"否"| NativeLibPaths["追加 NativeLibPlugin.getPaths()"]
    AddPlugin --> NativeLibPaths
    NativeLibPaths --> ModRuntime["追加 MOD_RUNTIME_DIR"]
    ModRuntime --> SysPaths["追加 /system/lib* /vendor/lib* hw /system_ext/lib*"]
    SysPaths --> LwjglNatives["追加 LWJGL natives/<arch>"]
    LwjglNatives --> AppNatives["追加 ApplicationInfo.nativeLibraryDir"]
    AppNatives --> Return(["返回完整 LIBRARY_PATH 字符串"])
    ThrowErr --> End(["退出"])
    Return --> End
```

**图表来源**
- [FCLauncher.java:100-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L100-L200)
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)

**小节来源**
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)

### Architecture —— 设备架构字符串推导

`Architecture` 提供一组基于 `Build.SUPPORTED_32_BIT_ABIS` / `Build.SUPPORTED_64_BIT_ABIS` 的抽象：

- **常量位图**：`ARCH_ARM64 = 0x1`、`ARCH_ARM = 0x2`、`ARCH_X86 = 0x4`、`ARCH_X86_64 = 0x8`。
- **64/32 位判定**：`is64BitsDevice()` 直接判断 `Build.SUPPORTED_64_BIT_ABIS.length != 0`，`is32BitsDevice()` 取反。
- **主架构识别**：`getDeviceArchitecture()` 先查 x86，再回退 ARM，且区分 64/32 位分支。
- **ABI 集合遍历**：`isx86Device()` 在完整 ABI 数组中寻找匹配项（处理华硕 ZenFone 把 arm 排在前面这类边界情况）。
- **类型转换**：
  - `archAsInt(String arch)` 小写并去空白后做字符串包含匹配：`arm64/aarch64 → ARCH_ARM64`、`arm/aarch32 → ARCH_ARM`、`x86_64/amd64 → ARCH_X86_64`、`x86 或 i?86 → ARCH_X86`，否则返回 `UNSUPPORTED_ARCH`。
  - `archAsString(int arch)` 输出 `arm64 / arm / x86_64 / x86 / UNSUPPORTED_ARCH`。
  - `archAsStringAndroid(int arch)` 输出 Android 包名风格：`arm64-v8a / armeabi-v7a / x86_64 / x86 / UNSUPPORTED_ARCH`。

该类被 `VersionCore`、`FCLPath`（间接通过 `FCLauncher.appendCommonPaths` 拼接 LWJGL 路径）、`DefaultLauncher`（设置 `-Dorg.lwjgl.freetype.libname` 与 `-Dorg.lwjgl.librarypath`）广泛依赖。

```mermaid
flowchart TD
    Entry([archAsString / archAsInt]) --> Parse["字符串转 int：archAsInt"]
    Parse --> Arm64{"含 arm64 或 == aarch64?"}
    Arm64 -->|"是"| R64["返回 ARCH_ARM64"]
    Arm64 -->|"否"| Arm{"含 arm 或 == aarch32?"}
    Arm -->|"是"| RA["返回 ARCH_ARM"]
    Arm -->|"否"| X64{"含 x86_64 或 amd64?"}
    X64 -->|"是"| RX64["返回 ARCH_X86_64"]
    X64 -->|"否"| X86{"含 x86 或 i?86?"}
    X86 -->|"是"| RX86["返回 ARCH_X86"]
    X86 -->|"否"| UN["返回 UNSUPPORTED_ARCH"]
    R64 --> ToStr["archAsString / archAsStringAndroid 输出名称"]
    RA --> ToStr
    RX64 --> ToStr
    RX86 --> ToStr
    UN --> ToStr
```

**图表来源**
- [Architecture.java:1-111](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java#L1-L111)

**小节来源**
- [Architecture.java:1-111](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java#L1-L111)

### FCLPath —— 运行时路径常量集中管理

`FCLPath` 使用静态字段统一管理 FCL 在 Android 上的运行时路径，核心常量及其含义如下：

| 常量 | 路径来源 | 用途 |
| --- | --- | --- |
| `NATIVE_LIB_DIR` | `Context.getApplicationInfo().nativeLibraryDir` | 本机 so 库所在目录 |
| `LOG_DIR` | 外部存储根 + `/FCL/log` | 游戏运行日志输出 |
| `CACHE_DIR` | `context.getCacheDir()/fclauncher` | LWJGL/JNA 临时抽取目录 |
| `RUNTIME_DIR` | `context.getDir("runtime", 0)` | 应用私有沙盒下的运行时根 |
| `MOD_RUNTIME_DIR` | `context.getDir("runtime_mod", 0)` | 模组运行时专用目录 |
| `JAVA_8/17/21/25_PATH` | `<RUNTIME_DIR>/java/jre{8,17,21,25}` | 各内置 JRE 路径 |
| `JNA_PATH` | `<RUNTIME_DIR>/jna` | JNA native 目录 |
| `LWJGL_DIR` | `<RUNTIME_DIR>/lwjgl` | LWJGL jar/natives 宿主目录 |
| `FILES_DIR` | `context.getFilesDir()` | 应用内部数据根（含 plugins、ffmpeg_bin、background、skin） |
| `PLUGIN_DIR` | `FILES_DIR/plugins` | 插件目录 |
| `FFMPEG_BIN_DIR` | `FILES_DIR/ffmpeg_bin` | FFmpeg 命令符号链接目录 |
| `CONTROLLER_DIR` | 外部存储根 + `/FCL/control` | 控制器配置 |
| `SHARE_DIR` | 外部存储根 + `/FCL/share` | 共享内容 |
| `PRIVATE_COMMON_DIR` | `context.getExternalFilesDir(null)/.minecraft` 或手动兜底 | 私密通用数据 |
| `SHARED_COMMON_DIR` | 外部存储根 + `/FCL/.minecraft` | 跨版本共享 Minecraft 数据 |
| `AUTHLIB_INJECTOR_PATH` | `PLUGIN_DIR/authlib-injector.jar` | 登录注入器 |
| `LIB_PATCHER_PATH` | `PLUGIN_DIR/MioLibPatcher.jar` | 原生库补丁加载器 |
| `MIO_LAUNCH_WRAPPER` | `PLUGIN_DIR/MioLaunchWrapper.jar` | Mojang wrapper |
| `LT_BACKGROUND_PATH` / `DK_BACKGROUND_PATH` / `LIVE_BACKGROUND_PATH` | `BACKGROUND_DIR/*.png / *.mp4` | 背景资源 |

`loadPaths(Context)` 在赋值后批量调用私有 `init(path)`，对每个不存在的目录执行 `mkdirs()`，确保运行时不会出现路径为空导致 `NullPointerException`。

需要注意 Android 存储分区差异：`LOG_DIR`、`CONTROLLER_DIR`、`SHARE_DIR`、`SHARED_COMMON_DIR` 落在外部存储（`Environment.getExternalStorageDirectory()`），而 `RUNTIME_DIR`、`CACHE_DIR`、`FILES_DIR`、`PLUGIN_DIR` 属于应用私有沙盒（不可由其他应用访问），这是保证隐私数据安全但需要特殊权限才能跨应用读写的权衡设计。

```mermaid
graph LR
    RUNTIME["RUNTIME_DIR<br/>application runtime"] --> JAVA8["JAVA_8_PATH"]
    RUNTIME --> JAVA17["JAVA_17_PATH"]
    RUNTIME --> JAVA21["JAVA_21_PATH"]
    RUNTIME --> JAVA25["JAVA_25_PATH"]
    RUNTIME --> JNA["JNA_PATH"]
    RUNTIME --> LWJGL["LWJGL_DIR"]
    RUNTIME --> CACIO8["CACIOCAVALLO_8_DIR"]
    RUNTIME --> CACIO17["CACIOCAVALLO_17_DIR"]
    RUNTIME --> MODR["MOD_RUNTIME_DIR"]
    FILES["FILES_DIR"] --> PLUGIN["PLUGIN_DIR"]
    FILES --> FFMPEG["FFMPEG_BIN_DIR"]
    FILES --> BG["BACKGROUND_DIR"]
    FILES --> SKIN["SKIN_DIR"]
    EXT["外部存储"] --> LOG["LOG_DIR"]
    EXT --> CTRL["CONTROLLER_DIR"]
    EXT --> SHARE["SHARE_DIR"]
    EXT --> SHARED["SHARED_COMMON_DIR"]
    EXTF["externalFilesDir"] --> PRIV["PRIVATE_COMMON_DIR"]
```

**图表来源**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

**小节来源**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

### FCLBridge —— JNI 对外门面

`FCLBridge` 是唯一暴露给 Kotlin/Kotlink 与 Activity 层的桥接对象，主要职责：

- **静态块**：`System.loadLibrary("fcl")` 与 `System.loadLibrary("pojavexec_awt")`。
- **本地方法集合**：`nativeClipboardReceived`、`renderAWTScreenFrame`、`nativeSendData`、`nativeMoveWindow`、`redirectStdio`、`chdir`、`setenv`、`dlopen`、`setLdLibraryPath`、`initializeHooks`、`getJavaVMPointer`、`jObjectToString`。
- **执行入口**：`execute(Surface, FCLBridgeCallback)` 保存 Handler、Callback、Surface，打印 `Before Start` 日志，调用 `redirectStdio(getLogPath())` 将 stdout/stderr 重定向到日志文件；若 Surface 非空则 `handleWindow()`；随后在独立线程上运行启动流程。
- **坐标系换算**：`pushEventPointer(x, y)` 统一在 float 层收敛普通模式与强制分辨率（`FORCE_RESOLUTION`）两种坐标换算，取整交由 native 侧处理。
- **Cleanroom 标记**：`cleanroomActive` 随 `execute` 同步进 `CallbackBridge.setCleanroomActive(cleanroomActive)`。

**小节来源**
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

### DefaultLauncher —— 命令行组装

`DefaultLauncher.generateCommandLine()` 是完整的 Java 命令行构造器，其行为可归纳为：

1. **Cacio 参数**：`getCacioJavaArgs(res, version, options)` 插入宽高与 Nimbus LookAndFeel 等信息。
2. **通用 JVM 参数**：`options.getJavaArguments()` 排除 `noXmx`，再补充 `-Xmx`、`-Xms`。
3. **字符编码**：根据 Java 版本选择 `sun.stdout.encoding`/`sun.stderr.encoding`（\<19）或 `stdout.encoding`/`stderr.encoding`（≥19），默认 `COMPAT`。
4. **安全加固**：固定设置 log4j2 RCE 防护参数。
5. **Minecraft 专有属性**：`-Dminecraft.client.jar`、`-Dext.net.resolvPath`、`-Djava.io.tmpdir=FCLPath.CACHE_DIR`、`-Dos.name=Linux`、`-Dos.version=Android-{RELEASE}`。
6. **LWJGL 库名注入**：`-Dorg.lwjgl.opengl.libname=${gl_lib_name}`、`-Dorg.lwjgl.egl.libname=${egl_lib_name}`、`-Dorg.lwjgl.openal.libname=.../libopenal.so`、`-Dorg.lwjgl.freetype.libname=.../{arch}/libfreetype.so`、`-Dorg.lwjgl.librarypath=.../{arch}`、`-Dorg.lwjgl.system.allocator=system`、`-Dorg.lwjgl.vulkan.libname=libvulkan.so`、`-Dorg.lwjgl.spvc.libname=spirv-cross-c-shared`。
7. **平台与区域**：`-Duser.home`、`-Duser.language`、`-Duser.country`、`-Duser.timezone`，并复制 `NativeLibPlugin.getJVMEnv()`。
8. **JNA 与 LibPatcher**：当 `MioLibPatcherManager.isEnabled()` 时插入 `-javaagent:`。
9. **Classpath**：`addLWJGLClassPath()` 加入 lwjgl.jar、可选 lwjgl-lwjglx.jar、同目录下其它 jar，再追加 `FCLPath.MIO_LAUNCH_WRAPPER` 与版本主 Jar。
10. **变量模板替换**：`${classpath}`、`${game_assets}`、`${assets_root}`、`${natives_directory}`（会进一步回退到 `FCLPath.CACHE_DIR`）。
11. **主类拼接**：始终添加 `mio.Wrapper` 与版本主类，之后是游戏参数与认证方参数（含服务端地址解析 `--server/--quickPlayMultiplayer`）。
12. **清理禁止项**：移除 `forbiddens`（如 `-Xincgc`，在新版 JDK 下禁用）。

其 `launch()` 方法会先校验命令行不含空段，按需抽取 log4j2 配置，再用 `LibraryAnalyzer` 检测模组加载器，构建 `FCLConfig` 并委托 `FCLauncher.launchMinecraft(config)`。

```mermaid
sequenceDiagram
    participant DH as "DefaultLauncher.launch()"
    participant DB as "CommandBuilder"
    participant LA as "LibraryAnalyzer"
    participant FC as "FCLConfig"
    participant FL as "FCLauncher.launchMinecraft()"

    DH->>DB: generateCommandLine()
    DB->>DB: getCacioJavaArgs(...)
    DB->>DB: 填充 -Xmx/-Xms、编码、log4j2 防护
    DB->>DB: 填充 -Dos.name=Linux、-Dos.version=Android-*
    DB->>DB: 填充 LWJGL libname 与 librarypath
    DB->>DB: addLWJGLClassPath()
    DB->>DB: 解析 ${classpath}/${natives_directory} 等模板
    DB->>DB: 追加 mio.Wrapper 与主类
    DB-->>DH: CommandBuilder
    DH->>LA: analyze(version, gameVersion)
    LA-->>DH: 模组加载器检测结果
    DH->>FC: new FCLConfig(context, logDir, javaPath, gameDir, renderer, args)
    DH->>FL: FCLauncher.launchMinecraft(config)
```

**图表来源**
- [DefaultLauncher.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L60-L200)
- [DefaultLauncher.java:200-490](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L200-L490)

**小节来源**
- [DefaultLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L1-L200)
- [DefaultLauncher.java:200-490](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L200-L490)

### LauncherHelper —— 五个人工确认点

`LauncherHelper` 是当前主要的启动编排类，它用协程代替旧的 `Task` 任务链，并通过 `TaskDialog` 展示阶段进度。其 `launchStages` 定义了六个可见阶段：

| 阶段键 | 对应中文文案资源 | 触发时机 |
| --- | --- | --- |
| `launch.state.version` | 版本维护/解析 | 首次进入，调用 `MaintainTask.maintain(...)` |
| `launch.state.mods` | 模组扫描 | 全量扫描，用于 lwjgl3ify、modloader 与渲染器检查 |
| `launch.state.java` | Java 检查 | 调用 `checkGameState(...)`，即 Java 版本校验 |
| `launch.state.dependencies` | 依赖补全 | `completeDependencies(...)`（可通过 `isNotCheckGame` 跳过） |
| `launch.state.logging_in` | 登录 | `logIn()` |
| `launch.state.waiting_launching` | 等待启动 | `prepareLaunch` + `runPreLaunchChecks` + `startGame` |

五个典型的人工确认点及其行为如下：

1. **完整性检查 — 路径有效性**：`checkPathValid()` 校验版本 Jar 绝对路径的字符合法性；非法时弹出 `message_check_path_valid` 对话框，点击“取消”（POSITIVE）抛出 `CancellationException` 终止启动。
2. **完整性检查 — 整合包文件缺失**：`completeDependencies()` 中若检测到整合包缺失文件超过 20 个会折叠提示，弹出 `modpack_completion_confirm`；按钮语义为 `POSITIVE=跳过（skip）`、`NEGATIVE=继续（continue）`、`NEUTRAL=关闭自动恢复（disable）`。
3. **Java 版本校验**：`checkGameState(versionRef.get())` 决定使用内置哪个 JRE；此时 POSITIVE 按钮通常指向自动选择而非“取消”，因此调用方可通过自定义正文本改写语义。
4. **登录失败**：`logIn()` 可能抛出 `AuthenticationException`、`CredentialExpiredException`、`CharacterDeletedException` 等；在捕获后弹出 `loginStageText` 对应的重试/离线/取消选择框（`LoginChoice.RETRY / SKIP_OFFLINE / CANCEL`）。
5. **LaunchOptions 组装与 generateCommandLine**：`prepareLaunch()` 通过 `repository.getLaunchOptions(selectedVersion, javaVersion, profile.gameDir, scaleFactor, cursorOffset)` 拿到 `LaunchOptions`，再交 `FCLGameLauncher(...).launch()`；此阶段若缺少 JNA/Native Library 也会现场补齐（`JnaNatives.ensureNativeLibrary`）并对 LWJGL 版本做最高值选取。

`awaitChoice(message, positiveText, negativeText, neutralText)` 是所有弹窗的统一封装：`setCancelable(false)`，取消事件会通过 `cont.invokeOnCancellation { dialog.dismiss() }` 一并收掉界面，保证不会残留悬空 Dialog。

```mermaid
stateDiagram-v2
    [*] --> VERSION : enterStage("version")
    VERSION --> MODS : maintain + scanMods
    MODS --> JAVA : checkGameState
    JAVA --> DEPS : completeDependencies(可跳过)
    DEPS --> LOGIN : unpackBuiltinJars + GameVerificationFixTask
    LOGIN --> WAITING : prepareLaunch
    WAITING --> RUNNING : runPreLaunchChecks + startGame
    WAITING --> FAILED : showLaunchErrorMessage
    RUNNING --> [*]
    FAILED --> [*]
```

**图表来源**
- [LauncherHelper.kt:120-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L120-L260)
- [LauncherHelper.kt:260-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L260-L500)
- [LauncherHelper.kt:500-700](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L500-L700)

**小节来源**
- [LauncherHelper.kt:120-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L120-L500)

### ConfirmDialog 与 TaskDialog 的配合

`LauncherHelper` 使用 `TaskDialog(context, TaskCancellationAction.NORMAL)` 承载阶段列表，并通过 `TaskDialog.setStages(launchStages)` 注册阶段；每个阶段的完成由 `succeedStage(stage)`、`beginStage(stage)`、`failStage(stage)` 驱动。

两者配合要点：

- **阶段打勾策略**：`enterStage(stage)` 先对上一阶段调用 `succeedStage`，再 `beginStage(current)`，从而保证“正在进行的”阶段高亮、“已完成的”阶段打勾。
- **取消级联**：`TaskDialog.setCancel(TaskCancellationAction(Runnable { launchJob?.cancel() }))` 让点击取消同时取消协程；反过来 `awaitChoice` 里监听 `invokeOnCancellation` 关掉自身弹窗。
- **异常收尾**：外层 try/catch 的 `finally` 中 `mainScope.cancel()` 防止常驻 scope 泄漏；错误分支在 `NonCancellable + Main` 上下文中调用 `failStage` 再 dismiss，避免 Job 取消导致的挂起。

```mermaid
flowchart TD
    Show["launch() 显示 TaskDialog"] --> SetStages["setStages(launchStages)"]
    SetStages --> Begin["beginStage(first)"]
    Begin --> Running{"任务进行中?"}
    Running -->|"成功"| Succeed["succeedStage(stage)"]
    Running -->|"失败"| Fail["failStage(stage)"]
    Running -->|"取消"| Cancel["dismiss() + cancel()"]
    Succeed --> Next["enterStage(next)"]
    Fail --> Error["showLaunchErrorMessage(e)"]
    Cancel --> End(["结束"])
    Error --> End
    Next --> Running
```

**图表来源**
- [LauncherHelper.kt:140-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L140-L220)

**小节来源**
- [LauncherHelper.kt:140-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L140-L220)

### LD_LIBRARY_PATH 与 LIBRARY_PATH 装配

在 Linux 族系统中，动态链接器查找 `.so` 的顺序由环境变量控制：`LD_LIBRARY_PATH` 优先级最高，`/etc/ld.so.conf`，再退到系统默认路径 `/lib`、`/usr/lib`。FCL 通过在 `FCLauncher.appendCommonPaths` 与 `FCLBridge.setLdLibraryPath` 两侧共同注入：

- **前置注入顺序**：
  1. JRE lib 目录（`/lib`、`/lib/jli`）；
  2. JDK8 下的 `/jre` 前缀；
  3. 应用 `runtime/jna`；
  4. 插件库目录 `pluginLibPath`；
  5. `NativeLibPlugin.getPaths(split)` 返回的各插件 so 目录；
  6. `FCLPath.MOD_RUNTIME_DIR`（模组自身的 so）；
  7. `/system/lib`、`/system/lib64`、`/vendor/lib*`、`/vendor/lib*/hw`、`/system_ext/lib*` —— 这些才是 OpenGL/EGL 驱动真正所在的位置；
  8. `<LWJGL_DIR>/<version>/natives/<arch>` —— 存放 `libglnativemalloc.so`、`libjemalloc.so`、`libOpenAL.so`、`libfreetype.so` 等；
  9. `ApplicationInfo.nativeLibraryDir` —— 打包进来的 apkm 解包出的 so。

- **哪些库需前置注入**：
  - `libjogl_egl.so`：OpenGL/EGL 桥接层，必须在 `/vendor/lib*/hw` 之前解析失败时由 LWJGL 回退路径接管；
  - `libjinput_linux.so`：纯 Linux 输入后端，Android 上应由 AOSP/SDL 输入路径覆盖；
  - GLFW 依赖（`libglfw.so` 系列）：位于 LWJGL natives 目录，必须早于系统 lib 搜索，否则可能加载到系统旧版。
- **fail-fast 错误提示**：当 `redirectStdio(logPath)` 返回非 0 时，`FCLBridge.execute` 立即输出 `Can't exec redirectStdio! Error code: <code>`；`FCLauncher` 在 `getJavaLibDir` 找不到有效架构时直接抛 `IOException("Unsupported architecture!")`。

```mermaid
flowchart TD
    Start(["装载 so 之前"]) --> SetEnv["setenv(LD_LIBRARY_PATH, ...)"]
    SetEnv --> Search1["1. JRE lib / jli"]
    Search1 --> Search2["2. runtime/jna"]
    Search2 --> Search3["3. pluginLibPath / NativeLibPlugin"]
    Search3 --> Search4["4. MOD_RUNTIME_DIR"]
    Search4 --> Search5["5. system/lib* & vendor/lib* hw"]
    Search5 --> Search6["6. LWJGL natives/<arch>"]
    Search6 --> Search7["7. ApplicationInfo.nativeLibraryDir"]
    Search7 --> Found{"库找到?"}
    Found -->|"是"| RunOK["正常启动"]
    Found -->|"否"| FailFast["输出 Can't exec redirectStdio / Unsupported architecture"]
```

**图表来源**
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)
- [FCLBridge.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L120-L200)

**小节来源**
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)
- [FCLBridge.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L120-L200)

### SDL 嵌入式改造

FCL 引入了 SDL 作为 Android 图形与输入桥的基础：

- **`org.libsdl.app` 移植实现**：以 `SDLActivity` 为核心，实现 `onSurfaceTextureAvailable` 的回调，向 `com.tungsten.fclauncher.bridge.FCLBridge` 暴露屏幕帧采集（`renderAWTScreenFrame`）与事件投递通道；同时提供 HID 设备管理（HIDDevice、HIDDeviceBLESteamController、HIDDeviceUSB、HIDDeviceManager）、音频（SDLAudioManager）、控制器（SDLControllerManager）、传感器（SDLSensorManager）、输入法（SdlImeController）、触摸编辑（SDLDummyEdit）、输入连接（SDLInputConnection）等全套子系统。
- **`org.lwjgl.glfw` 对 Android 的特殊分支**：
  - `GlfwMonitor` / `GlfwWindow`：把 SDL 提供的 Surface/SurfaceTexture 映射成 GLFW 的 Monitor/Window 句柄，避免 JVM 侧直接依赖 Android View。
  - `GLFWImpl/android/*`：放置针对 Android 的原生绑定与 EGL 上下文创建逻辑。
  - `CallbackBridge`：集中保存 `FCLBridge` 全局引用，并在 JNI 回调到达时被转发到 Kotlin 层（如滚动事件 `sendScroll`、鼠标按键 `sendMouseButton`）。
- **与原生层 `egl_bridge` 的配合**：原生 `egl_bridge.c` 负责 EGL Display/Context/SwapBuffer 的生命周期，`FCLBridge.nativeSendData(...)` 与 `nativeMoveWindow(...)` 经由 C++ 层与 Java 层交换事件与窗口位置；`renderAWTScreenFrame` 在 AWT Headless 模式下采样当前帧回传 UI。

```mermaid
graph TB
    SDLActivity["SDLActivity<br/>onSurfaceTextureAvailable"] --> Bridge["FCLBridge<br/>renderAWTScreenFrame / nativeSendData"]
    SDLActivity --> CallbackBridge["CallbackBridge<br/>全局持有 FCLBridge"]
    CallbackBridge --> SendMB["sendMouseButton"]
    CallbackBridge --> SendScroll["sendScroll"]
    Bridge --> EGL["egl_bridge.c<br/>EGL Context / SwapBuffer"]
    EGL --> JNI["FCL 原生层"]
    JNI --> JNI["游戏 JVM 侧原生代码"]
```

**图表来源**
- [SDLActivity.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/libsdl/app/SDLActivity.java#L1-L200)
- [FCLBridge.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L120)

**小节来源**
- [SDLActivity.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/libsdl/app/SDLActivity.java#L1-L200)
- [FCLBridge.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L120)

## 依赖关系分析

下面的图展示了启动链路中的关键依赖方向与耦合点。

```mermaid
graph TB
    LH["LauncherHelper"] --> DL["DefaultLauncher"]
    LH --> FB["FCLBridge"]
    DL --> FCP["FCLPath"]
    DL --> ARC["Architecture"]
    DL --> FC["FCLConfig"]
    DL --> VM["VMLauncher"]
    FC["FCLConfig"] --> FA["FCLauncher"]
    FA --> ARC
    FA --> FCP
    FA --> VM
    VM --> EB["egl_bridge.c"]
    VM --> JL["jre_launcher.c"]
    FB --> EB
    FB --> CB["CallbackBridge"]
    SDL["SDLActivity"] --> FB
```

**图表来源**
- [LauncherHelper.kt:200-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L200-L500)
- [DefaultLauncher.java:200-490](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L200-L490)
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

### 耦合点说明

| 依赖边 | 耦合方式 | 风险点 |
| --- | --- | --- |
| `LauncherHelper → DefaultLauncher` | 通过 `FCLGameLauncher(context, repository, version, authInfo, launchOptions, setting)` 构造并调用 `launch()` | 版本号/Java 版本不一致可能导致 classpath 失效 |
| `DefaultLauncher → FCLPath` | 大量 `-Dxxx=` 参数拼接路径 | 未调用 `FCLPath.loadPaths` 会导致 `NullPointerException` |
| `DefaultLauncher → Architecture` | `archAsStringAndroid` 拼接 freetype/librarypath | ABI 误判会造成 GL 符号找不到 |
| `FCLauncher → Architecture` | `archAsString` / `archAsInt` 决定 lib 后缀 | 老旧 ROM 的 ABI 列表不完整 |
| `FCLBridge → egl_bridge` | static loadLibrary | so 缺失则直接 `UnsatisfiedLinkError` |
| `SDLActivity → FCLBridge` | `setFCLBridge` 与 `CallbackBridge` 全局引用 | Activity 重建会导致引用丢失 |

**小节来源**
- [LauncherHelper.kt:300-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L300-L500)
- [DefaultLauncher.java:200-490](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L200-L490)
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)

## 性能考量

- **阶段懒加载**：`LauncherHelper` 仅在 `launchStages` 中列出真正需要进度的阶段；`dependencies` 与 `logging_in` 之间无额外阻塞。
- **单次模组扫描**：`scanMods()` 只扫一次，结果同时传给 lwjgl3ify、modloader 与渲染器检查，避免重复 IO。
- **内存合并清单**：GTNH/lwjgl3ify 场景下直接把 RFB 启动清单合并进内存，不落盘，减少磁盘压力。
- **异步补全**：`completeDependencies` 使用 `dependencyManager.checkGameCompletionAsync(...)` 与 Modpack 补全并行执行，进度统一挂在 `TaskDialog`。
- **JVM 栈大小优化**：`DefaultLauncher` 对 32 位设备设置 `-Xss1m`，规避 Minecraft 1.13 在 32 位 JVM 下因默认栈过小而触发的 `StackOverflowError`。
- **LWJGL 版本收敛**：`setLwjglVersion` 取新旧 LWJGL 声明中的最大版本，避免多套 natives 共存带来的冲突开销。

[本节为一般性指导，不直接分析特定源码行]

## 故障排查指南

### 常见构建与启动失败原因

| 现象 | 常见原因 | 排查步骤 |
| --- | --- | --- |
| `java.lang.UnsatisfiedLinkError: no fcl in java.library.path` | 当前 APK 未包含对应 ABI 的 so | 确认 `build.gradle.kts` 的 `ndk.abiFilters` 包含目标 ABI；检查 `FCLPath.NATIVE_LIB_DIR` 所指向的 so 是否存在 |
| `No Vulkan devices found` 或崩溃在 EGL 初始化 | GL 驱动 so 不在 `LD_LIBRARY_PATH` | 检查 `/vendor/lib*/hw` 与 `/system/lib*` 是否已在 `appendCommonPaths` 中加入；确认设备内核是否加载了相应驱动 |
| 游戏闪退并提示 `Can't exec redirectStdio! Error code: <n>` | 日志重定向 I/O 失败（路径无效/无写权限） | 核对 `FCLBridge.redirectStdio(getLogPath())` 返回值；检查 `FCL.LOG_DIR` 是否为外部存储可写路径 |
| `Unsupported architecture!` | JRE 的 `release` 文件中没有 `OS_ARCH` 或解析失败 | 查看 `getJavaLibDir()` 返回的 `OS_ARCH`；确认 `Architecture.archAsInt` 能否命中四个已知分支 |
| `UnsatisfiedLinkError`（GLFW / OpenAL） | `org.lwjgl.librarypath` 未指向正确的 `<arch>/` 子目录 | 核对 `DefaultLauncher` 中 `-Dorg.lwjgl.librarypath` 拼接的 `archAsStringAndroid(...)` |
| 画面黑屏或分辨率异常 | SDL Surface 未就绪或 `FORCE_RESOLUTION` 参数错位 | 检查 `SDLActivity.onSurfaceTextureAvailable` 是否调用、`FCLBridge.pushEventPointer` 是否开启强制分辨率 |
| 启动后被系统杀掉（OOM） | 内存分配过小 | 检查 `DefaultLauncher` 中的 `-Xmx`/`-Xms`；32 位设备务必保留 `-Xss1m` |

### ABI 不匹配的专项排查

1. 确认 `Architecture.is64BitsDevice()` 的结果是否与 CPU 一致；
2. 确认 `FCLauncher` 中 `is64BitsDevice() ? "lib64" : "lib"` 选择是否正确；
3. 确认 LWJGL natives 目录存在 `<arch>` 子目录，其中包含所需 so（例如 `arm64-v8a` 下应有 `libfreetype.so`）；
4. 若设备返回 `UNSUPPORTED_ARCH`，检查 ABI 列表是否被厂商 ROM 裁剪。

### JNI 符号解析失败的专项排查

- 确认 `FCLBridge` 的 static 块确实调用了 `System.loadLibrary("fcl")` 和 `"pojavexec_awt"`；
- 确认 `FCLBridge.initializeHooks()` 与 `setupExitTrap` 在 `execute` 中被调用；
- 确认 `getJavaVMPointer()` 与 `jObjectToString` 能够把 Dalvik/ART 的 `JavaVM` 指针稳定地注入环境变量供游戏 JVM 侧 attach。

### 登录与完整性检查卡住的排查

- 观察 `TaskDialog` 的阶段行停留在哪一个 stage：停留在 `logging_in` 多为网络/账号凭证过期（`CredentialExpiredException`），点击重试或切离线即可；停留在 `waiting_launching` 多为 `FCLConfig` 构造或 `FCLauncher.launchMinecraft` 抛错。
- 若是 `launch.state.dependencies` 迟迟未完成，打开对应阶段的下载日志，定位是哪一条 `library download` 失败。

**小节来源**
- [FCLBridge.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L120-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [DefaultLauncher.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L60-L200)
- [LauncherHelper.kt:120-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L120-L500)

## 结论

FoldCraft Launcher 的启动链路是一个典型的「上层协程编排 → 核心命令行组装 → 原生引导注入 → 游戏 JVM 运行」四层模型：

- `LauncherHelper` 以显式的六阶段状态机串联全部前置工作，并把所有需要人工介入的检查收敛到统一的 `awaitChoice` 对话框；
- `DefaultLauncher.generateCommandLine()` 成为唯一的命令行契约点，把 Java 版本、字符编码、log4j2 安全开关、LWJGL 库名注入、classpath 与游戏参数整合为一份可验证的命令数组；
- `FCLauncher` 通过 `getJavaLibDir` / `getJvmLibDir` / `getLibraryPath` / `appendCommonPaths` 完成 JRE、JVM、插件、MOD、系统库、LWJGL、apkm so 的一体化 `LD_LIBRARY_PATH` 注入，并以 fail-fast 的方式尽早暴露环境缺陷；
- `Architecture` 与 `FCLPath` 分别解决「机器是什么架构」「文件在哪两个维度上组织」这两个最基础的运行时问题，是整个链路能被复用的前提；
- SDL 与 GLFW 的 Android 特化层把 Android 的 Surface/SurfaceTexture 透明地转换成 LWJGL 的 Window/Monitor，并由 `egl_bridge` 完成真正的 EGL 上下文切换。

掌握以上七个环节，就足以在遇到 ABI 不匹配、`LD_LIBRARY_PATH` 缺失、JNI 符号解析失败等各类问题时快速定位责任模块并给出修复方案。

[本节为总结性内容，不直接分析具体源码文件]