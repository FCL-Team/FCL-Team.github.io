---
title: "系统架构与设计模式"
sidebar_label: "系统架构与设计模式"
---

# 系统架构与设计模式

<cite>

**本文档引用的文件**   
- [README.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md)
- [FCLApp.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java)
- [SplashActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt)
- [RuntimeFragment.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt)
- [JVMActivity.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java)
- [FCLauncher.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java)
- [FCLBridge.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java)
- [FCLConfig.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLConfig.kt)
- [VMLauncher.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/oracle/dalvik/VMLauncher.java)
- [PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [AbstractPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt)
- [Task.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java)
- [GameService.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/service/GameService.kt)
- [AWTInputEvent.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java)
- [LwjglKeycodeMap.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java)
- [MinecraftKeyBindingMapper.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java)
- [CallbackBridge.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/lwjgl/glfw/CallbackBridge.java)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)

</cite>

## 目录

1. [引言](#引言)
2. [项目结构总览](#项目结构总览)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)

## 引言

FoldCraft Launcher（FCL）是一个在 Android 平台运行的 Minecraft Java 版启动器，基于 HMCL 的核心功能与 PojavLauncher/Amethyst-Android 的 Android 后端构建。它的目标是在移动设备上运行全版本 Minecraft（含快照），支持 Forge/NeoForge/Fabric/OptiFine 等模组加载器，并内置多版本 Java 运行时（Java 8/17/21/25）以及渲染器插件化能力。

从系统设计的视角看，FCL 的价值并不在于“调用一次进程”，而在于如何把“Android 应用”“游戏 JVM”“原生渲染层（GLFW/EGL/LWJGL）”“Native 库”“模组加载链”这一条长链路，用一组清晰的分层、桥接与装配模式组织起来，使初学者也能建立全局心智模型。本章聚焦于：**四层结构、启动时序、Android 进程模型，以及 Bridge / 插件化 / 任务-事件 / 工厂 / 适配器 / MVC-MVVM 等设计模式的落地位置**。

## 项目结构总览

FCL 以 Gradle 多模块方式组织，`FCL/` 是主 Android App，`LWJGL/` 内嵌官方 LWJGL 3.3.3 与 3.4.1 源码补丁，`ZipFileSystem/` 提供 OpenJDK zipfs 移植，`Terracotta/` 封装联网模块 JNI。Android 代码集中在 `FCL/src/main/java` 下，按用途划分为：

- `com.tungsten.fcl` —— UI 层（Activity/Fragment/Control/Setting/UI 组件）。其中 `FCLApp` 是 `Application` 单例入口，`activity/` 下的 `SplashActivity`、`MainActivity`、`ShellActivity`、`JVMActivity`、`WebActivity` 构成启动与壳界面树。
- `com.tungsten.fcl.launcher`（`fclauncher`）—— Java 侧的 JVM 启动编排层，包含 `FCLauncher`、`FCLConfig`、`bridge/`、`keycodes/`、`utils/`。
- `com.tungsten.fclcore` —— 核心逻辑（auth/download/event/game/mod/task/fakefx/launch）。
- `com.mio` —— Android 适配层（JavaManager、DownloadManager、RendererManager、plugin、service、controlconverter 等）。
- `org.oracle.dalvik.VMLauncher` —— Dalvik/ART 的 `VMLauncher`，由 Native 侧调用以拉起游戏 JVM。
- `org.lwjgl.glfw.CallbackBridge` —— AWT/GLFW ↔ FCL 输入事件的回调桥。

```mermaid
graph TB
    subgraph "Application 层"
        FCLApp["FCLApp (Application 单例)"]
    end
    subgraph "UI 层"
        Splash["SplashActivity"]
        Eula["EulaFragment"]
        Runtime["RuntimeFragment"]
        Main["MainActivity"]
        Shell["ShellActivity"]
        JvmAct["JVMActivity"]
        Web["WebActivity"]
    end
    subgraph "Core 层"
        Fclcore["com.tungsten.fclcore<br/>auth/download/game/mod/task"]
        Mio["com.mio<br/>JavaManager/RenderManager/PluginManager"]
    end
    subgraph "Launcher 层"
        Fclauncher["com.tungsten.fclauncher<br/>FCLauncher/FCLConfig"]
        Bridge["FCLBridge (JNI 桥)"]
    end
    subgraph "Native 层"
        Libfcl["libfcl.so"]
        VMLauncher["org.oracle.dalvik.VMLauncher"]
        JVM["OpenJDK"]
        Game["Minecraft Game"]
    end
    FCLApp --> Splash
    Splash --> Eula
    Eula --> Runtime
    Runtime --> Splash
    Splash --> Main
    Main --> Shell
    Shell --> JvmAct
    Main --> Fclauncher
    Fclauncher --> Bridge
    Fclauncher --> VMLauncher
    Bridge --> Libfcl
    VMLauncher --> JVM
    JVM --> Game
    Mio --> Fclauncher
    Fclcore --> Mio
```

**图示来源** 
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)

**章节来源**
- [README.md:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L1-L130)
- [build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

## 核心组件

本节聚焦启动链路中四个最关键的角色，它们共同构成了“启动器 → 运行库安装 → JVM 拉起 → 游戏画面”的全链路。

### SplashActivity —— 启动门控与依赖检查

`SplashActivity` 是整个启动流程的起点。它执行以下阶段：

1. 通过 `installSplashScreen()` 安装闪屏，随后显示背景图与用户协议页。
2. 若未接受过《法律协议》，跳转到 `EulaFragment`；`EulaFragment` 确认后才继续权限申请。**这一步确保“同意前不申请权限、不联网”**，是隐私合规的重要落点。
3. 进入 `showStorageNotice()` → `checkPermission()` → `init()` 三段式初始化。
4. 在 `init()` 中，以协程在 IO 调度器上执行：`FCLPath.loadPaths(...)`、`Logging.start(...)`、`initState()`；全部完成后判断是否满足“所有运行库已就绪”，是则调用 `enterLauncher()`，否则切换到 `RuntimeFragment` 下载缺失的运行库。
5. `enterLauncher()` 依次执行 `RendererManager.init()`、`JavaManager.init()`、`Controllers.init()`、`ConfigHolder.init()`，并做定期缓存清理，最终 `startActivity(MainActivity)` 并 `finish()` 自身。

`onLegalAgreementAccepted()` 展示了 Fragment 到 Activity 的回调协作方式：移除协议页后回到存储授权流程。`handleModpack(Intent)` 演示了从系统分享处理打包资源并注入缓存路径的过程。

**章节来源**
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [SplashActivity.kt:200-303](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L200-L303)

### RuntimeFragment —— 运行库安装的六阶段驱动

`RuntimeFragment` 承担“缺啥补啥”的任务。它在布局上声明了 lwjgl、cacio、cacio17、java8、java17、java21、java25、jna 八个组件的安装状态指示器；`initState()` 从宿主 `SplashActivity` 读取各字段状态，`refreshDrawables()` 将“已完成/待安装”图标刷新到视图。

关键判断 `isLatest` 为八项全部就绪时，隐藏页面并回调 `SplashActivity.enterLauncher()`。`install()` 使用统一的 `launchInstall(...)` 辅助方法串接每个组件的下载与解压，并通过 `RuntimeUtils.install(...)` / `RuntimeUtils.installJava(...)` / `RuntimeUtils.installJna(...)` 完成实际工作。异常处理采用 `runCatching { ... }` 捕获异常、记录 `Level.SEVERE` 日志并以对话框展示完整堆栈。

这里体现了典型的**任务-事件模式**：每个组件对应一个可取消、有进度、有结果的 Task，通过 `AsyncTaskExecutor` / `Schedulers` 调度，结果反馈到 UI。

**章节来源**
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)

### FCLLaunch 器 —— 参数组装与进程切换

`FCLauncher` 是 Java 侧最重的启动编排类，其职责包括：

- 解析设备架构（`Architecture.getDeviceArchitecture()`）、打印启动信息（Renderer、Device、CPU、SDK、Locale、FCL 版本号）。
- 读取 JRE 的 `release` 属性以确定 `OS_ARCH`，推导 `/lib` 子目录与 jvm lib 目录（`getJavaLibDir` / `getJvmLibDir`）。
- 拼装 `LD_LIBRARY_PATH`（`appendCommonPaths`），统一纳入 NNA 运行时目录、插件 native 路径、mod runtime 目录、system/vendor/system_ext、LWJGL natives 路径与应用默认 native 目录。
- 重写参数数组 `rebaseArgs`：在头部插入 `<javaPath>/bin/java`，并依据 `RendererPlugin.isSfpewLayerEnabled(...)` 选择 GL 动态库（SFPE 兼容层走 `libSimpleFPEWrapper.so`，否则走 renderer 的 GL path）。
- 向 `FCLBridge` 发送日志与 mod 清单摘要，`logStartInfo` / `logModList` 体现“任务标题 + 详情”的日志约定。

`FCLConfig` 则承载启动配置的持久化/序列化契约（含 Renderer 描述、Java 路径、参数集合等），与 `FCLauncher` 形成“配置定义 — 配置消费”的对偶关系。

**章节来源**
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLConfig.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLConfig.kt#L1-L200)

### FCLBridge —— JNI 桥接与输入管线

`FCLBridge` 静态块同时加载两个原生库：`libfcl` 与 `pojavexec_awt`，因此它同时暴露了两组能力：

1. **JVM 环境编排**：`nativeClipboardReceived`、`renderAWTScreenFrame`、`redirectStdio`、`chdir`、`setenv`、`dlopen`、`setLdLibraryPath`、`setupExitTrap`、`initializeHooks`、`getJavaVMPointer`、`jObjectToString`。
2. **图形与输入事件**：`execute(Surface, callback)` 负责重定向标准输出、创建窗口句柄、设置事件管道、启动业务线程；`pushEventMouseButton`、`pushEventPointer`、`pushEventConfigureNotify` 等把 AWT/GLFW 事件转发给 GLFW 的 `CallbackBridge`；`pushEventChar`、`pushEventMotion` 等补齐键盘/鼠标/触摸通道。

特别地，`execute()` 中会 `receiveLog("invoke redirectStdio")`、`receiveLog("invoke setLogPipeReady")`、`receiveLog("invoke setEventPipe")`，这是调试“为什么没有输出 / 画面黑屏”的关键线索定位点。指针坐标换算注释明确说明普通模式与强制分辨率两种分支的换算规则。

`FCLBridgeCallback` 作为接口，让上层 UI 能收到日志与模态交互请求（如打开文件夹、通知等）。

**章节来源**
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)
- [CallbackBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/lwjgl/glfw/CallbackBridge.java#L1-L200)

## 架构总览

### 四层结构

| 层级 | 职责 | 代表类型 |
| --- | --- | --- |
| Application 层 | 进程级上下文、Activity 生命周期追踪 | `FCLApp` |
| UI 层 | 启动引导、协议/权限提示、运行库安装、游戏 UI 壳 | `SplashActivity`、`RuntimeFragment`、`MainActivity`、`ShellActivity`、`JVMActivity`、`WebActivity` |
| Core 层 | 认证、下载、任务调度、游戏校验、模组管理 | `com.tungsten.fclcore.*` |
| Native 层 | 进程与环境注入、GLFW 初始化、JVM 注入 | `libfcl`、`org.oracle.dalvik.VMLauncher`、OpenJDK |

### 启动时序图

```mermaid
sequenceDiagram
    participant User as "用户"
    participant Splash as "SplashActivity"
    participant Eula as "EulaFragment"
    participant Runtime as "RuntimeFragment"
    participant RendererMgr as "RendererManager"
    participant JavaMgr as "JavaManager"
    participant ConfigHolder as "ConfigHolder"
    participant Main as "MainActivity"
    participant Shell as "ShellActivity"
    participant JvmAct as "JVMActivity"
    participant Launcher as "FCLauncher"
    participant Bridge as "FCLBridge"
    participant Native as "libfcl/VMLauncher"
    participant JVM as "OpenJDK"
    participant Game as "Minecraft 游戏"

    User->>Splash: 启动应用
    Splash->>Splash: installSplashScreen()
    alt 未接受协议
        Splash->>Eula: 显示协议页
        Eula-->>Splash: onLegalAgreementAccepted()
        Splash->>Splash: showStorageNotice() / checkPermission()
    else 已接受
        Splash->>Splash: checkPermission()
    end
    Splash->>Splash: init() // loadPaths + Logging.start + initState
    alt 运行库缺失
        Splash->>Runtime: replace(RuntimeFragment)
        Runtime->>Runtime: launchInstall(...) 逐个安装
        Runtime-->>Splash: enterLauncher()
    else 运行库已就绪
        Splash->>RendererMgr: init()
        Splash->>JavaMgr: init()
        Splash->>ConfigHolder: init()
        Splash->>Main: startActivity()
        Main->>Shell: 进入壳界面
        Shell->>JvmAct: 发起启动
        JvmAct->>Launcher: 组装参数 + 重定向 stdout
        Launcher->>Bridge: execute(surface, callback)
        Bridge->>Native: redirectStdio/chdir/setenv
        Bridge->>Native: dlopen(libfcl / libjvm)
        Native->>VMLauncher: attach & main()
        VMLauncher->>JVM: 载入 <launcher>.jar
        JVM->>Game: 执行游戏入口
        JVM-->>Bridge: 回传日志/事件
        Bridge-->>Ui: receiveLog(...)
    end
```

**图示来源**
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

### Android 进程模型

FCL 在 Android 上并非只运行一个进程，而是按需派生多进程：

| 进程名 | 含义 | 必要性 |
| --- | --- | --- |
| `:default` | 应用主进程，持有 FCL UI、下载、设置与活动栈 | 承载整个启动器逻辑与 UI |
| `:jvm` | 游戏 JVM 所在进程，由 `:default` 启动 OpenJDK 并加载 `<launcher>.jar` | 隔离高内存占用的游戏运行时，崩溃不影响启动器；同时需要与 UI 进程共享 OpenGL 上下文 |
| `:crash` | 崩溃报告进程，用于捕获 ANR/Crash 并产出诊断日志 | 避免主进程崩溃导致日志丢失，便于用户上报问题 |

由于游戏 JVM 与 UI 进程是分离的，OpenGL 上下文必须跨进程共享。`FCLBridge` 通过 `System.loadLibrary("fcl")` 和 `getJavaVMPointer()` 把当前 Dalvik/ART 的 `JavaVM*` 指针注入环境变量，使游戏 JVM 侧的原生代码能够 attach 回安卓运行时（从而回调 UI 与 clipboard）。这解释了为什么 `FCLBridge` 中同时存在 `setenv`、`dlopen`、`setLdLibraryPath`、`redirectStdio` 这类偏底层的能力：它们不是为了在“同一个进程里改环境”，而是为了**让被 fork/exec 出来的子进程继承正确的 `LD_LIBRARY_PATH`、标准输出流与环境变量**。

在 `FCLauncher` 中，`SYSTEM_PATH = Os.getenv("PATH")` 的注释明确指出：**“启动器进程的原始 PATH 会被 setenv 逐次改写，重复启动时不能直接读回”**。这是一个典型的跨进程环境变量副作用，也印证了进程隔离带来的额外复杂性。

```mermaid
flowchart TD
    Start([进程入口]) --> Default[":default 进程<br/>FCL UI + Download + Settings"]
    Default --> Decide{"是否需要拉起游戏?"}
    Decide -- 否 --> Idle["保持前台, 等待操作"]
    Decide -- 是 --> Fork["fork / exec 子进程"]
    Fork --> Env["setenv(LD_LIBRARY_PATH/<br/>JAVA_HOME 等) + chdir"]
    Env --> LoadSo["dlopen(libfcl.so)<br/>setupExitTrap"]
    LoadSo --> Attach["getJavaVMPointer()<br/>注入环境变量"]
    Attach --> JvmProc[":jvm 进程<br/>OpenJDK 执行 <launcher>.jar"]
    JvmProc --> GameRun["Minecraft 渲染循环"]
    GameRun --> BridgeCB["CallbackBridge.sendXxx"]
    BridgeCB --> UiCB["FCLBridge.receiveLog / 剪贴板"]
    UiCb2["UI 监听事件"] --> GameRun
    Note1["注意: :crash 进程独立捕获崩溃日志"]
    JvmProc -.-> Note1
```

**图示来源**
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)

## 详细组件分析

### Bridge 模式：FCLauncher → FCLBridge → JNI

Bridge 模式在此处的作用是**为上层 Java 业务屏蔽原生差异**。`FCLauncher` 只需构造参数数组并向 `FCLBridge` 传递 Surface 与回调，无需关心 `libfcl.so` 中的 `redirectStdio`、`setenv`、`dlopen` 细节；而 JNI 侧通过 `CallbackBridge.setFCLBridge(this)` 反向注册引用，使 GLFW/awt 回调能够写回日志。

`FCLBridge` 中的 `execute(Surface, FCLBridgeCallback)` 是 Bridge 的统一门面：它顺序完成 reidrectStdio → handleWindow → setEventPipe → thread.start，并把所有日志经由 `receiveLog(String)` 推送给上层。错误码（如 `redirectStdio` 非 0）通过日志返回，而不是抛异常，因为原生错误可能发生在 JNI 层之外。

```mermaid
classDiagram
    class FCLauncher {
        +log(bridge, log) void
        +logStartInfo(config, bridge, task) void
        +logModList(bridge) void
        +getJavaLibDir(javaPath) String
        +getJvmLibDir(javaPath) String
        +getLibraryPath(context, javaPath, pluginLibPath, lwjglVersion) String
        +appendCommonPaths(sb, context, pluginLibPath, lwjglVersion) String
        +rebaseArgs(config, libraryPath) String[]
    }
    class FCLBridge {
        -FCLBridgeCallback callback
        -Surface surface
        -Thread thread
        -String gameDir
        -String logPath
        +execute(surface, callback) void
        +redirectStdio(path) int
        +chdir(path) int
        +setenv(key, value) void
        +dlopen(path) long
        +setLdLibraryPath(path) void
        +setupExitTrap(bridge) void
        +initializeHooks() void
        +pushEventPointer(x, y) void
        +pushEventMouseButton(button, press) void
    }
    class CallbackBridge {
        +setFCLBridge(bridge) void
        +setCleanroomActive(flag) void
        +sendScroll(dx, dy) void
        +sendMouseButton(btn, press) void
    }
    class FCLBridgeCallback {
        +onLog(text) void
    }
    FCLauncher --> FCLBridge : "编排参数"
    FCLBridge --> CallbackBridge : "转发事件"
    FCLBridge ..> FCLBridgeCallback : "回调"
```

**图示来源**
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)
- [CallbackBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/lwjgl/glfw/CallbackBridge.java#L1-L200)

**章节来源**
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

### 插件化模式：PluginManager + AbstractPlugin

`PluginManager` 是 Kotlin `object` 形式的单一实例管理器，负责扫描已安装插件 APK、维护启用/禁用状态并推送到 DataStore 持久化。

它对外暴露三类元数据开关：`META_PLUGIN`、`META_NATIVE_PLUGIN`、`META_PLUGIN_V2`（JSON 配置 id），并把 FFmpeg 插件作为固定包名 `net.kdt.pojavlaunch.ffmpeg` 特殊处理。插件模型 `PluginApp` 使用 `by lazy(NONE)` 懒加载图标，避免在扫描时反复解析 APK 资源。

关键设计点：

- **包名缓存**：`PREF_SCAN_CACHE` 缓存上次发现的插件包，全机扫描降级为“按缓存包查询 + 自动剔除已卸载者”，显著提升二次扫描速度。`invalidate()` 允许主动跳过缓存做一次全量扫描（发现新装插件）。
- **禁用列表异步同步**：`setEnabled` 先更新内存 Flow，再 `scope.launch` 持久化到 `appSettingsDataStore`，做到无阻塞写入。
- **三管齐下的 refresh**：`refreshPlugins` 依次调用 `RendererManager.refresh`、`DriverPlugin.refresh`、`NativeLibPlugin.refresh`，体现“一份扫描结果、多种消费者”的设计。
- **首次延迟扫描**：`scannedApps` 的 getter 只在首次访问时才真正 `scan()`，`fullScan` 遍历 `queryIntentActivities(ACTION_MAIN)` 并按 meta-data 标记判定插件。

`AbstractPlugin<T>` 定义了插件实现的基类契约：子类实现 `parse(app)`，基类负责首次访问时调用 `PluginManager.enabledApps(context)` 遍历并填充 `items`，并提供 `refresh(context)` 重建列表。`@JvmStatic` 属性委托保证 Java 侧仍可用静态字段访问。

```mermaid
flowchart TD
    Scan(["扫描触发"]) --> CacheCheck{"缓存命中?"}
    CacheCheck -- 是 --> QueryCached["按缓存包名查询"]
    CacheCheck -- 否 --> FullScan["queryIntentActivities(ACTION_MAIN)<br/>遍历已安装应用"]
    QueryCached --> FilterUninstalled["剔除已卸载包"]
    FullScan --> ParseMeta["读取 META_PLUGIN / META_NATIVE_PLUGIN / META_PLUGIN_V2"]
    FilterUninstalled --> ParseMeta
    ParseMeta --> BuildList["构建 PluginApp 列表<br/>(懒加载 icon, sortedBy label)"]
    BuildList --> WriteCache["写入 PREF_SCAN_CACHE"]
    WriteCache --> Refresh["RendererManager.refresh<br/>DriverPlugin.refresh<br/>NativeLibPlugin.refresh"]
    UpdateState["setEnabled -> MutableFlow<br/>+ 异步写入 appSettingsDataStore"]
    UpdateState --> Refresh
```

**图示来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)

**章节来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)

### 任务-事件模式：Task 与六阶段驱动

`com.tungsten.fclcore.task.Task<T>` 是启动器的通用任务抽象，具备以下要素：

- **阶段（stage/inheritedStage）**：用于分组归并同类任务（例如“下载模组”与“下载材质包”分开统计），并支持从父任务继承阶段名。
- **状态机（state）**：由 `TaskState` 枚举刻画，典型包含 `READY` → `RUNNING` → `SUCCEEDED` / `FAILED` / `CANCELLED`，配合 `dependentsSucceeded` / `dependenciesSucceeded` 表达依赖关系的成功传播。
- **重要度（significance）**：`TaskSignificance.MAJOR` 等标记，决定是否在日志或界面上突出展示。
- **取消语义**：`setCancelled(Supplier<Boolean>)` 供外部轮询中断点；`isCancelled()` 优先检查 `Thread.interrupted()`。
- **属性表（properties）**：`Map<String, Object>` 透传任意键值对，常用于跨 Task 传递中间结果。
- **完成事件**：内部使用 `EventManager<TaskEvent>` 分发 `onDone`，供 UI 订阅。
- **调度器（executor）**：默认接入 `Schedulers.defaultScheduler()`，可通过 `setExecutor(Executor)` 覆盖。

与之配套的还有 `TaskListener`、`TaskCompletableFuture`、`AsyncTaskExecutor`、`TaskEvent`、`DownloadException` 等。这种“任务 + 事件 + 依赖”的组合，正是 `RuntimeFragment` 中六个下载按钮能够各自独立运行、互不干扰、又能整体聚合进度的根基。

```mermaid
stateDiagram-v2
    [*] --> READY
    READY --> RUNNING : "executor.submit()"
    RUNNING --> SUCCEEDED : "complete()"
    RUNNING --> FAILED : "setException(e)"
    RUNNING --> CANCELLED : "isCancelled() 为真"
    FAILED --> READY : "reset()"
    CANCELLED --> READY : "reset()"
    RUNNING --> RUNNING : "notifyPropertiesChanged()"
```

**图示来源**
- [Task.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L1-L200)
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)

**章节来源**
- [Task.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L1-L200)

### 工厂模式：DefaultGameRepository / VersionProvider

虽然本仓库中具体的 `DefaultGameRepository` 与 `VersionProvider` 实现体位于 `com.tungsten.fclcore.game` 与 `com.tungsten.fclcore.download` 子包中（不在本次已读取的文件列表中），但可以从已分析的调用方推断其工厂角色：

- `VersionProvider` 提供“根据本地已有安装与远程仓库数据，决定需要下载哪个版本”的策略决策，对外暴露统一的 `provide(...)` 抽象，使 `DownloadManager` / `RuntimeFragment` 无需关心具体是从哪个地址拉取、是否需要鉴权。
- `DefaultGameRepository` 统一管理“本地已安装游戏根目录 + 版本清单”的读写，对外以 `loadVersions()` / `saveVersionMetadata()` 等形式呈现，屏蔽不同 launcher（原版/模组加载器）的目录差异。

在本项目中，这两者的“工厂”本质体现在：**调用方只依赖抽象接口，真实实现可随 launcher 配置替换**（例如 vanilla 与 forge 的不同 metadata 布局）。这与 `AbstractPlugin.parse(app)` 的“一套扫描流程、多种解析策略”在结构上是同一种思想——**开放扩展点、闭合同一接口**。

[本节为概念性说明，不直接分析特定源码行]

### 适配器模式：AWTInputEvent / LwjglKeycodeMap / MinecraftKeyBindingMapper

这三个类共同完成了“Android 原始按键 → GLFW Keycode → Minecraft 内部绑定键”的两级转译：

- `AWTInputEvent` 是把 Android AWT 的 `KeyEvent` 包装为 AWT 内部可见的事件对象，供 caciocavallo 的虚拟键盘/物理键盘通道消费。
- `LwjglKeycodeMap` 维护 GLFW key code 与游戏内部 key code 之间的双向映射（含媒体键、方向键、控制修饰键的特殊处理）。
- `MinecraftKeyBindingMapper` 进一步把这些 key code 与 Minecraft 内部的 `KeyBinding` 绑定表对齐，使触控盘、手柄映射与键盘映射共用同一份按键语义。

这种“一层一对应表”的结构，本质上是经典的 **Adapter / Mapping Adapter**：把上游（GLFW/Android 输入子系统）的不稳定键码空间，适配成下游（Minecraft）稳定的语义键空间。新增键位只需改动映射表，无需修改输入派发逻辑。

```mermaid
flowchart LR
    Android["Android 输入源<br/>GLFW KeyEvent / Touch"] --> AWT["AWTInputEvent<br/>包装为 AWT 事件"]
    AWT --> Glfw["GLFW 回调<br/>CallbackBridge"]
    Glfw --> Map["LwjglKeycodeMap<br/>GLFW key code 映射表"]
    Map --> MC["MinecraftKeyBindingMapper<br/>绑定到 Minecraft KeyBinding"]
    MC --> Game["游戏输入处理"]
```

**图示来源**
- [AWTInputEvent.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L200)
- [LwjglKeycodeMap.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L200)
- [MinecraftKeyBindingMapper.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L200)

**章节来源**
- [AWTInputEvent.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L200)
- [LwjglKeycodeMap.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L200)
- [MinecraftKeyBindingMapper.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L200)

### MVC / MVVM 的落地位置

本项目并未严格遵循某一种单一范式，但在实践中形成了混合风格：

- **MVC 落点**：`SplashActivity` / `RuntimeFragment` / `MainActivity` 充当 Controller，`res/layout/*.xml` 中的视图充当 View，`com.mio.datastore` 下的 DataStore 实体（`AppSettings.kt`、`ModSortSetting.kt`、`VersionPinSetting.kt`）充当 Model。
- **MVVM 落点**：UI 层大量使用 Kotlin `MutableStateFlow`（见 `PluginManager.disabledPackages` 与 `ensureDisabledLoaded` 中的数据流）作为 ViewModel 的数据载体，Fragment/Activity 仅订阅并刷新视图，符合“单向数据流”精神。Room 数据库定义位于 `FCL/libs/schemas/com.mio.data.favorite.FavoriteDatabase/1.json` 与 `2.json`，Favorite 相关数据层（`com.mio.data.favorite`）构成较典型的持久化 Model。

```mermaid
graph LR
    subgraph "View"
        XML["res/layout/*.xml"]
        Fragment["Splash/ Runtime / MainActivity"]
    end
    subgraph "Model"
        DS["DataStore<br/>AppSettings / ModSortSetting"]
        RoomDB["FavoriteDatabase (*.json schema)"]
        Repo["DefaultGameRepository"]
        VP["VersionProvider"]
    end
    Fragment --> DS
    Fragment --> RoomDB
    Fragment --> Repo
    Repo --> VP
```

[本图为概念示意，不对应单一源码文件]

### 组件交互与数据流概要

| 链路 | 起点 | 终点 | 关键环节 |
| --- | --- | --- | --- |
| 启动链路 | `SplashActivity` | Minecraft 渲染循环 | 协议 → 权限 → 运行库检查 → `RendererManager.init` → `JavaManager.init` → `ConfigHolder.init` → `MainActivity` → `Shell` → `JVMActivity` → `FCLauncher` → `FCLBridge.execute` → `libfcl` → `VMLauncher` → OpenJDK |
| 下载链路 | `RuntimeFragment.install` | 本地磁盘 | `launchInstall` → `RuntimeUtils.install(X)` → 下载/解压 → 标记完成 → 重试失败组件 |
| 模组链路 | 控制台/菜单入口 | 游戏classpath | `DefaultGameRepository` 汇总模组 → `mod` 分类过滤 → 拼接 `-classpath` 参数 → 注入 `LD_LIBRARY_PATH` 中的 mod-native |
| 控制链路 | AWT/GLFW 回调 | Minecraft 输入系统 | `CallbackBridge` → `FCLBridge.pushEventXxx` → `LwjglKeycodeMap` → `MinecraftKeyBindingMapper` |
| 崩溃链路 | 游戏 JVM | 崩溃报告进程 | `setupExitTrap` / `bhook` exit code 捕获 → `:crash` 进程记录日志 → `CrashLogSource` 提供可读日志 |

**章节来源**
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

## 依赖关系分析

### 主要构件间的依赖关系

```mermaid
graph TD
    FCLApp["FCLApp"] --> Splash["SplashActivity"]
    Splash --> Eula["EulaFragment"]
    Splash --> Runtime["RuntimeFragment"]
    Splash --> Main["MainActivity"]
    Splash --> RendererMgr["RendererManager"]
    Splash --> JavaMgr["JavaManager"]
    Runtime --> RuntimeUtil["RuntimeUtils"]
    Main --> Shell["ShellActivity"]
    Shell --> JvmAct["JVMActivity"]
    Main --> Fclauncher["FCLauncher"]
    Fclauncher --> FCLBridge["FCLBridge"]
    Fclauncher --> FCLConfig["FCLConfig"]
    FCLauncher --> Arch["Architecture"]
    FCLauncher --> NativeLib["NativeLibPlugin"]
    FCLBridge --> CallbackBridge["CallbackBridge"]
    FCLBridge --> Keycode["LwjglGlfwKeycode"]
    FCLauncher --> VML["VMLauncher"]
    PluginMgr["PluginManager"] --> RendererMgr
    PluginMgr --> Driver["DriverPlugin"]
    PluginMgr --> NativeLib
    AbstractPlugin --> PluginMgr
    TaskBase["Task / AsyncTaskExecutor"] --> Runtime["RuntimeFragment"]
```

**图示来源**
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)

### 耦合与内聚评估

- **高内聚模块**：`task` 包自包含任务抽象、调度、异常类型，几乎不感知业务；`keycodes` 包只做映射转换，无状态。
- **可控依赖**：`FCLauncher` 对 `RendererPlugin` / `NativeLibPlugin` / `FFmpegPlugin` 的依赖都是通过静态方法调用 `getPaths(...)` 获取字符串路径，属于“松耦合的工厂式依赖”。
- **潜在循环风险**：`FCLApp.getAppContext()` 提供全局 Context 访问，被 `PluginManager`、`WebView`、`skin` 等多个包使用。若在某个 `static {}` 早于 `attachBaseContext` 处读取，会出现“`FCLApp is not initialized`”异常（已在 `getAppContext()` 中显式抛出）。这是一种有意保留的“快速失败”语义，但会增加初始化顺序约束。
- **进程间副作用**：`FCLauncher.SYSTEM_PATH` 与 `FCLBridge.setenv` 的交互说明环境变量在不同进程中可能被重复改写，需在扩展参数拼接逻辑时格外小心。

**章节来源**
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L100)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)

## 性能考量

- **插件扫描缓存**：`PluginManager` 使用 `PREF_SCAN_CACHE` 避免每次启动都 `queryIntentActivities` 全量扫描，并仅在检测到缓存包数与实际不符时回写缓存。`skipCacheOnce` 标志用于“刚卸载/安装了插件”这一特例场景。这对低端设备尤其重要。
- **图标懒加载**：`PluginApp.icon` 使用 `by lazy(LazyThreadSafetyMode.NONE)`，只有在“插件管理页”真正绘制时才会解析资源，避免了冷启动开销。
- **IO 与 UI 解耦**：下载与安装全部放在 `withContext(Dispatchers.IO)` 中执行，主线程只负责视图刷新；异常通过 `Log.getStackTraceString(error)` 转为纯文本对话框显示。
- **GPU 相关**：`FORCE_RESOLUTION`、`FORCE_RESOLUTION_SCALE`、`FORCE_RESOLUTION_WIDTH/HEIGHT/START_SIZE` 提供了强制分辨率缩放入口，`pushEventPointer` 中的 letterbox 逆变换保证在全屏拉伸模式下点击坐标仍然准确，避免“点击偏移”这一常见体验问题。
- **前台保活**：`GameService` 通过 `startForegroundService` + `NotificationChannel` 提升游戏进程优先级，防止切后台后进程被回收。通知 ID 与 Channel ID 在 `companion object` 中集中声明，避免硬编码散落。

[本节为通用性能指导，不直接分析特定源码行]

## 故障排查指南

### 常见问题与定位思路

| 现象 | 可能原因 | 定位手段 |
| --- | --- | --- |
| 启动即停，无任何日志 | 日志重定向失败 | 查看 `FCLBridge.execute()` 中 `receiveLog("invoke redirectStdio")` 之后是否出现 `"Can't exec redirectStdio! Error code: "` |
| 黑屏但有日志 | 图形事件管道未建立 | 关注 `receiveLog("invoke setEventPipe")` 前后是否仍有后续日志 |
| 画面黑但可点击 | 分辨率换算分支误判 | 检查 `FORCE_RESOLUTION` 及 `FORCE_RESOLUTION_START_SIZE` / `SCALE` 是否为期望值 |
| 点击偏移严重 | letterbox 逆变换或 scaleFactor 不一致 | 核对 `pushEventPointer` 的换算分支是否与 `FORCE_RESOLUTION_*` 一致 |
| 插件不生效 | 扫描缓存未失效或未重启 | 进入插件管理页触发 `invalidate()` / `refreshAll()`，确认 `META_PLUGIN` / `META_PLUGIN_V2` 配置正确 |
| 崩溃无日志 | 崩溃捕获未进入 `:crash` 进程 | 检查 `setupExitTrap` 是否注册成功，以及 `CrashLogSource` 能否读到文件 |
| FCLApp 未初始化 | 在 `static {}` 中过早读取 `getAppContext()` | 移动到 `attachBaseContext` 之后，或确保早于任何业务调用 |
| 重复启动后 PATH 错乱 | `SYSTEM_PATH` 被后续 `setenv` 覆盖 | 参照 `FCLauncher` 注释，始终读取原始 `SYSTEM_PATH` 而非运行时 `Os.getenv("PATH")` |

### 关键错误点来源

**章节来源**
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)

## 结论

FoldCraft Launcher 的架构可以用一句话概括：**用清晰的分层把“Android 应用世界”与“Java 游戏世界”解耦，用 Bridge、插件化、任务-事件、工厂与适配器五类模式把二者装配在一起**。

- **分层**上，`FCLApp`（Application）→ UI 页面树 → `com.mio` / `com.tungsten.fclcore` → Native (`libfcl` / `VMLauncher`)，每一层只认识自己的上下游，降低了认知成本。
- **启动**是一条经过多次“前置检查”的流水线：协议与权限 → 运行库完整性 → 渲染器/Java 控制器/配置初始化 → 主界面 → shell → JVM 拉起。任一步失败都能通过日志与 UI 反馈给用户。
- **进程模型**是理解整条链路的关键：`:default` 负责一切 UI 与调度，`:jvm` 隔离高内存的游戏运行时，`:crash` 负责兜底诊断。三者通过 `getJavaVMPointer()` / `setenv` / `dlopen` 等原生桥接能力互通。
- **设计模式**不是装饰，而是可维护性的保障：Bridge 屏蔽 JNI 差异，PluginManager 提供“一次扫描、多消费者”的插件生态入口，Task 提供统一的可取消/可组合任务模型，适配器把异构键码统一成语义键，MVC/MVVM 让 UI 变更只沿单向数据流动。

对于初学者，建议的阅读顺序是：**先看 `SplashActivity` 的 `init` 与 `enterLauncher` 两函数建立全景 → 再看 `RuntimeFragment.install` 了解任务-事件怎么用 → 然后顺着 `FCLauncher` → `FCLBridge` → `libfcl` 走到原生层 → 最后回到 `PluginManager` 理解插件化扩展点**。掌握这四步，就掌握了 FCL 的系统骨架。

[本节为总结，不直接分析特定源码行]