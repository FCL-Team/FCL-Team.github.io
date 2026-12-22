---
title: "核心模块技术设计"
sidebar_label: "核心模块技术设计"
---

# 核心模块技术设计

<cite>

**本文引用的文件**   
- [01-fclcore-task-event-launch.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md)
- [04-fclcore-auth-download.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md)
- [05-fclcore-game-mod.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md)
- [06-fcl-ui.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md)
- [07-fcl-control.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md)
- [08-fcl-activity-game-setting.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md)
- [09-com-mio.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md)
- [10-fclauncher-sdl.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md)
- [README.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md)

</cite>

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [关键模块详解](#关键模块详解)
6. [依赖与引用关系](#依赖与引用关系)
7. [性能与并发要点](#性能与并发要点)
8. [常见问题排查指引](#常见问题排查指引)
9. [结论](#结论)

## 引言

本章节作为 FoldCraftLauncher（以下简称 FCL）的「核心模块技术设计」总领页，把源码通读报告中的 12 个侧向主题整合成统一视图：从应用启动、JVM 生命周期、启动编排，到任务系统、事件总线、版本与模组管理、认证与下载、组件库、UI 与悬浮控件层，以及 com.mio 新基础设施层。读者可先阅读本章建立整体心智模型，再进入各小节深入单模块；每个小节末尾链接其详细源读文档。

FCL 的核心思想是把 HMCL 的任务/事件/游戏/模组模型移植到 Android，同时把 Pojav 的 JVM 启动后端嵌入当前进程，并以 SDL3 作为 26.3+ 版本的渲染载体；上层 UI 则采用 ViewPager2 分页 + 独立 overlay 临时页栈的双栈并存模式，辅以 com.mio Kotlin 新代码层的 DataStore/Room/StateFlow 体系。

**Section sources**
- [README.md:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md#L1-L51)

## 项目结构

FCL 模块在 `FCL/src/main/java` 下按历史演进形成多个根包，职责边界如下：

```mermaid
graph TB
    A["FCLApp / SplashActivity / MainActivity"] --> B["fcl ui 包 UIManager<br/>ViewPager2 八页面"]
    A --> C["game 与 setting 包<br/>LauncherHelper / FCLGameRepository / ConfigHolder"]
    C --> D["fclcore 三件套<br/>task event launch"]
    D --> E["fclcore game 与 mod"]
    D --> F["fclcore auth 与 download"]
    C --> G["com.tungsten.fclauncher<br/>FCLauncher / FCLBridge / VMLauncher"]
    G --> H["org.libsdl.app SDL3 绑定"]
    G --> I["org.lwjgl glfw CallbackBridge"]
    A --> J["fcllibrary 组件库"]
    A --> K["com.mio 新代码层<br/>plugin / manager / data / ui / util"]
    K --> L["com.tungsten fcl control<br/>GameMenu 悬浮控件"]
```

**图表来源** 
- [08-fcl-activity-game-setting.md:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L45)
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)
- [06-fcl-ui.md:1-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L53)
- [09-com-mio.md:1-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L90)
- [07-fcl-control.md:1-56](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md#L1-L56)

模块分层可从启动链路反推：`FCLApp` → `SplashActivity` → `RuntimeFragment` → `MainActivity` → `UIManager`（8 主页）+ 各临时页；点击启动后由 `Versions.launch()` 进入 `fclcore/task & launch` 编排，最终经由 `fclauncher/FCLauncher` 在 Android 进程内拉起 OpenJDK，SDL/GLFW 负责输入输出桥接。

**Section sources**
- [README.md:18-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md#L18-L51)

## 核心组件

下表汇总 12 个核心模块的定位、关键类、重要接口与主要调用者，作为后续详述的导航索引。

| 模块 | 定位 | 关键类 | 重要接口 | 主要调用方 |
|---|---|---|---|---|
| 启动系统与 JVM 生命周期 | 入口 Activity 与游戏/Jar 执行器宿主 | `FCLApp`、`SplashActivity`、`RuntimeFragment`、`MainActivity`、`JVMActivity`、`JarExecutorHelper` | `MenuCallback`、`FCLBridgeCallback` | `Settings`、`LauncherHelper`、`SdlBridge` |
| fclauncher | JVM 启动与 JNI 桥 | `FCLauncher`、`FCLConfig`、`Architecture`、`FCLPath` | `launchMinecraft`/`launchJarExecutor`/`launchAPIInstaller` | `DefaultLauncher`、`JarExecutorLauncher` |
| fclcore task & event | 异步 DAG 任务与轻量同步事件总线 | `Task`、`AsyncTaskExecutor`、`FetchTask`、`EventBus`、`EventManager` | `Runnable`、`TaskListener`、`Event`、`Result` | `LauncherHelper`、`TaskDialog`、`DefaultGameRepository` |
| fclcore game | 版本模型与仓库 | `Version`、`Arguments`、`DownloadInfo`、`DefaultGameRepository`、`FCLGameRepository` | `GameRepository`、`VersionProvider`、`Argument` | `LauncherHelper`、`ModManager`、`Lwjgl3ifyPatcher` |
| fclcore mod | 模组与整合包解析安装 | `ModManager`、`LocalModFile`、`Curse*`、`Modrinth*`、`ModpackConfiguration` | `ModpackProvider`、`LocalModReader` | `ManageUI`、`ModListPage`、`ModpackInstaller` |
| fclcore auth | 账户认证 | `Account`、`OAuthAccount`、`YggdrasilAccount`、`MicrosoftAccount`、`OfflineAccount`、`AuthlibInjectorServer` | `AccountFactory`、`CharacterSelector`、`ProgressCallback` | `CreateAccountDialog`、`Accounts` |
| fclcore download | 镜像/版本列表/断点校验 | `ComponentVersionList`、`ComponentRemoteVersion`、`DownloadProvider`、`DownloadProviderWrapper`、`AutoDownloadProvider` | `InstallTask`、`ComponentVersionList.refreshAsync` | `DownloadUI`、`ManageUI` |
| fclibrary | 通用组件与页面基类 | `FCLBase`、`FCLPage`、`ThemeEngine`、`FileBrowserActivity`、`CrashReportActivity` | `FCLCommonUI`、`FCLMultiPageUI` | 全部 UI 页面 |
| fcl control | 游戏内悬浮控件系统 | `GameMenu`、`Controllers`、`ViewManager`、`TouchPad`、`ControlDirection` | `Controller`、`ControlViewGroup`、`ButtonEventData` | `JVMActivity`、`FCLBridge` |
| UI 层 | 主界面与下载面板 | `UIManager`、`DownloadUI`、`TaskDialog`、`FCLMultiPageUI` | `FCLCommonUI`、`FCLPage` | `MainActivity`、`ManageUI`、`VersionUI` |
| com.mio | Kotlin 新基础设施 | `PluginManager`、`RendererManager`、`FavoriteManager`、`DownloadManager`、`SkinViewer`、`TouchController` | `AbstractPlugin`、`Renderer`、`PluginApp` | 大量 Java 端调用 |

**Section sources**
- [01-fclcore-task-event-launch.md:1-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L106)
- [04-fclcore-auth-download.md:1-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L1-L118)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)
- [07-fcl-control.md:1-56](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md#L1-L56)
- [08-fcl-activity-game-setting.md:1-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L77)
- [09-com-mio.md:1-117](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L117)
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)

## 架构总览

下图给出从用户点击启动到画面出现的主链路，并标注涉及的核心模块与确认点。

```mermaid
sequenceDiagram
    participant User as "用户"
    participant UI as "VersionUI / UIManager"
    participant VH as "launcher LauncherHelper"
    participant Task as "fclcore Task 链"
    participant Repo as "FCLGameRepository"
    participant DL as "download DownloadProvider"
    participant Auth as "auth Account"
    participant Launch as "fclauncher FCLauncher"
    participant Bridge as "FCLBridge / VMLauncher"
    participant Game as "游戏 JVM"

    User->>UI: 点击启动
    UI->>VH: Versions.launch()
    VH->>Task: MaintainTask 六阶段链
    Task-->>VH: 维护完成
    VH->>Repo: getLaunchOptions()
    Repo-->>VH: LaunchOptions
    VH->>DL: 完整性校验/MioLibPatcher 释放
    DL-->>VH: 校验通过
    VH->>Auth: logIn()
    Auth-->>VH: AuthInfo 或异常
    VH->>VH: 五个人工确认点
    VH->>Launch: launchMinecraft(config)
    Launch->>Bridge: execute(surface, callback)
    Bridge->>Game: 同进程 dlopen jli/jvm 拉起
    Game-->>User: SDL/GLFW 渲染画面
```

**图表来源** 
- [08-fcl-activity-game-setting.md:25-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L25-L45)
- [01-fclcore-task-event-launch.md:78-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L78-L106)
- [10-fclauncher-sdl.md:45-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L45-L68)

## 关键模块详解

### 启动系统与 JVM 生命周期

**定位**：`FCLApp` 是轻量 `Application`，仅用 `WeakReference` 跟踪 `currentActivity`；真正初始化发生在 `SplashActivity` 与 `MainActivity`，且后者有 `ConfigHolder.isInit()` 兜底，以应对强杀进程不经过 Splash 的情况。`SplashActivity` 依次完成协议检查、存储权限、运行时就绪检测与解压，最后走 IO 协程顺序调用 `RendererManager.init`、`JavaManager.init`、`Controllers.init`、`ConfigHolder.init`，再跳转到 `MainActivity`。

`MainActivity` 装配垂直 `ViewPager2` 与 `UIManager`，注册返回键策略，并暴露 `launchVersion`——其中先检查 `Controllers.isInitialized()`，随后包装 `QuarkPromo.interceptLaunch`、刷新屏幕尺寸、构造参数后再调 `Versions.launch()`。

`JVMActivity` 是游戏与 Jar 执行器共用宿主：`onSurfaceTextureAvailable` 才首次 `fclBridge.execute(nativeSurface, menu.getCallbackBridge())`，之后 Surface 复活路径通过 `setSurfaceTexture + setupBridgeWindow` 重绑；它还处理软键盘上移、SDL 初始化、`setRequestedOrientation` 横向锁、音量键抽屉切换，并在 `onDestroy` 中清理 Terracotta、输入状态、SDL 与 TTS。崩溃则由 `GameMenu.onExit` 判断 `exitCode != 0`，跳转独立进程的 `JVMCrashActivity` 并 `Process.killProcess(myPid())`。Jar 执行器由 `JarExecutorHelper.start` 推断所需 Java 版本并生成 Cacio 命令行，固定 GL4ES 渲染器后同样经 `JVMActivity.setFCLBridge(..., MenuType.JAR_EXECUTOR)` 启动。

**调用关系**
- `SplashActivity.initState` → `RuntimeUtils.*` 探测/解压 → `enterLauncher()`
- `MainActivity.launchVersion` → `LauncherHelper` → `Versions.launch()`
- `JVMActivity.onSurfaceTextureAvailable` → `FCLBridge.execute` → native 侧 `VMLauncher`

**Section sources**
- [08-fcl-activity-game-setting.md:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L45)
- [README.md:18-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md#L18-L30)

### 启动编排 fclauncher

**定位**：`fclauncher` 是 Pojav 移植的 JVM 启动后端，本轮已精简为单类 `FCLauncher`。它接收 `FCLConfig.context/logDir/javaPath/workingDir/renderer/args`，把完整 java 命令行交给 `launchProcess`，由 `execute()` 重定向日志、设置窗口、dlopen 依赖后最终调用 `com.oracle.dalvik.VMLauncher.launchJVM(args)`——同一 Android 进程内拉起 OpenJDK。

关键工程细节：
- `Architecture.archAsStringAndroid` 产出 `arm64-v8a` 等 ABI，供拼 LWJGL natives 路径。
- `FCLPath.loadPaths` 统一创建 `RUNTIME_DIR` 下 `java/jre{8,17,21,25}`、`jna`、`lwjgl`、`caciocavallo(17)`、`MOD_RUNTIME_DIR`，并导出三个 jar 路径。
- 启动线程内按序 `addCommonEnv` → `addModLoaderEnv` → `addRendererEnv` → `addCustomEnv`（逐条写入进程 environ），再 `setUpJavaRuntime`：读取 JRE `release` 取 `OS_ARCH` 定位 `lib/<arch>`，dlopen `libjli→libjvm` 及其 `verify/java/net/nio/awt/fontmanager`，递归 `locateLibs` 加载目录下所有 `.so`，然后 `setupGraphicAndSoundEngine` 载入 openal 与插件渲染器的 `DLOPEN` 项，并把 `<R` 的设备把渲染句柄写入 `RENDERER_HANDLE` env。
- `LD_LIBRARY_PATH` 拼接顺序含 JRE lib/jli/jvm server/client、`jna`、插件渲染器路径、`NativeLibPlugin.getPaths`、`MOD_RUNTIME_DIR`、`/system|vendor lib64` 与 `LWJGL_DIR/<版本>/natives/<abi>`；`${natives_directory}` 会被强制替换。
- 环境变量亮点：`DALVIK_JAVAVM`、`DALVIK_APPLICATION`（十六进制指针）、`ALSOFT_DRIVERS=opensl`、`MOD_ANDROID_RUNTIME`、`XDG_DATA_HOME`（lwjgl3ify 实例兜底），以及 `env` 键每行 KEY=VALUE 的用户自定义环境。
- JNI 桥 `FCLBridge` 加载 `libfcl` 与 `pojavexec_awt`，提供 `redirectStdio/chdir/setenv/dlopen/setLdLibraryPath/setupExitTrap/initializeHooks/getJavaVMPointer/renderAWTScreenFrame/nativeSendData` 等能力，保留 X11 风格事件常量供 AWT 管道使用。
- 键码体系：`FCLKeycodes`(Linux evdev)、`LwjglGlfwKeycode`(GLFW 3.4)、`EfficientAndroidLWJGLKeycode`(二分查找 Android→GLFW)、`AndroidKeycodeMap`/`LwjglKeycodeMap`、`GamepadKeycodeMap`、`MinecraftKeyBindingMapper`，以及 `AWTInputEvent`。注意 `LwjglKeycodeMap` 中 `KEY_3` 重复添加为无害但易踩坑，且数组有序要求 binarySearch。

**SDL 嵌入式改造**：`org/libsdl/app` 共 13 个文件，全部基于 SDL3（3.4.12 android-project 模板）。最大改动是 `SDLActivity` 不再是一个 Activity，`onCreate` 直接抛异常，`main()/SDLMain` 被注释，改为由 `SdlBridge.externalInitialize` 注入 mSingleton/mLayout 与 SDLSurface，使 SDL 成为库嵌入，服务于 Minecraft 26.3+ 的 SDL 渲染后端。定制差异包括：JNI 触点加 `SdlEnabled()` 守卫、中文注释新增 `SdlImeController`（统一 GAME/LAUNCHER/BACK 的 IME 管理，300ms 延迟压制顽固输入法、HEIGHT_PADDING=15）、静态 `messageboxShowMessageBox` 在非 SDLActivity 时弹 MaterialAlertDialog 并用 CountDownLatch 阻塞、`SDLSurface.onTouch` 整段注释交由 control 包处理、全屏逻辑与 HID 轮询相关片段被注释掉、NPE 兜底覆盖 SDL issue #13306。

`org/lwjgl/glfw/CallbackBridge`（495 行）是 GLFW 输入桥 Java 端：静态加载 `pojavexec`，创建 direct gamepad 共享缓冲区，声明一组 `@CriticalNative` 上行事件写入输入队列，并提供 JVM→Java 反向回调入口；`sendKeycode` 里有 keydown 无字符时用 KeyCharacterMap 补发 char/charMods 的对齐补丁。

**Section sources**
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)
- [01-fclcore-task-event-launch.md:70-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L70-L106)

### 任务系统与事件总线 fclcore/task & event

**Task 抽象与组合器**：`Task<T>` 是 39KB 抽象泛型类，实现「模板方法 + 组合器 + 指挥者」。骨架为 `preExecute → dependents → execute → dependencies → postExecute → onDone`；子类型只需实现 `execute()`。组合器仿 `CompletableFuture` API：`thenApplyAsync`、`thenComposeAsync`、`allOf`、`whenComplete` 均通过内部类 `UniApply`、`UniCompose` 与匿名 `Task` 翻译成 dependents/dependencies 树；`withStage`/`withStagesHint`/`withCounter` 分别包 `StageTask`、`StagesHintTask`、`CountTask`。`significance` 控制日志与 UI 展示（MAJOR/MODERATE/MINOR），`supplyAsync` 默认降为 MODERATE。进度与消息通过 `InvocationDispatcher.runOn(Schedulers.androidUIThread(), ...)` 合并转发到主线程，另有 1000ms 节流；取消支持线程中断标志或执行器注入的 `cancelled` Supplier，为纯协作式。`run()` 是同步直跑路径，与 `AsyncTaskExecutor` 路径互斥。

**AsyncTaskExecutor** 是唯一引擎，约 346 行。`start()` 回调 `onStart` → `executeTasks(null, {firstTask})` → `onStop(success, this)`，最外层 `exceptionally` 交给 `Lang.handleUncaughtException`。`executeNormalTask` CF 流水线顺序为：检查取消→注入 cancelled→state=READY→stage 继承→注入 propertiesChanged→`onReady`→可选 `preExecute`；执行 dependents；`runAsync` 执行 `execute()`；执行 dependencies；可选 `postExecute`；完成后置 SUCCEEDED 或异常分支走 `resolveException`、`onDone(onFailed)/onFinished`。`executeCompletableFutureTask` 让 `CompletableFutureTask` 能在 CF 世界编排子任务。

**Schedulers** 提供 `io()`（懒加载 8 线程 IO 池，10s 存活）、`androidUIThread()`、`defaultScheduler()` 与退出时的 `shutdown()`。`FetchTask` 把所有网络抓取放在静态专用 Download 池（默认 `min(CPU*4, 64)`，可通过 `setDownloadExecutorConcurrency` 动态调整），ETag 三态（CHECK_E_TAG/NOT_CHECK_E_TAG/CACHED）中 CACHED 直接静默成功；重试序列 500ms/2s/5s；速度事件通过独立 EventBus 每秒派发 `SpeedEvent`。

**EventBus** 是轻量同步总线：`ConcurrentHashMap<Class, EventManager>` 按具体类分发（不做父类层级匹配）；`EventManager.fireEvent` 为 synchronized 并按 HIGHEST→HIGH→NORMAL→LOW→LOWEST 顺序同步执行 handler；`registerWeak` 以 `WeakReference` 惰性自摘，但因 WeakListener 与原 consumer 不是同一实例、`unregister(consumer)` 无法摘弱引用，所以 UI 层需用 `listenerHolder` 保强引用来防误回收。

**TaskDialog 六阶段状态机**：启动编排中六个 stage 分别为 `version/mods/java/dependencies/logging_in/waiting_launching`，对应弹窗阶段标签，由 `Task.withStage` 驱动；`onPropertiesUpdate` 与 `progressProperty/messageProperty` 共同刷新进度、速度、安装日志与任务列表。

```mermaid
flowchart TD
    Start(["Task.start"]) --> Ready["STATE_READY + onReady"]
    Ready --> Pre["可选 preExecute"]
    Pre --> Dependents["执行 dependents"]
    Dependents --> Run{"dependents 成功?"}
    Run -->|"否且 relyingOnDependents"| Fail["跳过 execute 与 dependencies"]
    Run -->|"是"| Exec["STATE_RUNNING + onRunning + execute()"]
    Exec --> Deps["执行 dependencies"]
    Deps --> Post["可选 postExecute"]
    Post --> Done["onDone → STATE_SUCCEEDED → onFinished"]
    Exec -->|异常| Catch["resolveException → onFailed → STATE_FAILED"]
    Done --> End(["结束"])
    Catch --> End
    Fail --> End
```

**图表来源** 
- [01-fclcore-task-event-launch.md:22-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L22-L70)

**Section sources**
- [01-fclcore-task-event-launch.md:1-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L106)

### 版本与游戏管理 fclcore/game

**Version 模型**：不可变对象，所有 setter 返回新实例。三种存在形态——完整 JSON、patch（双参构造、有 version/priority 无 root）、root（本地壳，真实内容在 patches）。`resolve(provider, resolvedSoFar)` 防循环依赖，成环仅告警；patches 按 priority 升序逐个 `merge(thisVersion, true)` 合并，因此优先级越高越能覆盖；`resolvePreservingPatches` 只转 patch 挂到 root，供编辑器和 `MaintainTask.maintainPreservingPatches` 使用；字段回退如 assetIndex 硬编码 SHA-1 表、无 client downloads 时拼默认地址。

**DefaultGameRepository** 约定 `versions/<id>/<id>.{json,jar}`；`refreshVersionsImpl` 并行扫描、容错纠正（仅一个 json 时自动改名、id 不符改目录名）、Classic 检测（`bin/` 下有 lwjgl/jinput/lwjgl_util 三 jar 插入 `ClassicVersion`）、按 `appliesToCurrentEnvironment()` 过滤后入表。`readVersionJson` 先试 TLauncherVersion，兼容 `"classifies"` 拼写。`getGameVersion` 用 `ConcurrentHashMap<File,Optional<String>>` 缓存，底层 `GameVersion.minecraftVersion` 尝试 jar 内 id、`net/minecraft/client/Minecraft.class` 常量池前缀、`MinecraftServer.class` 字符串启发式。`renameVersion` 与 `removeVersionFromDisk` 都做原子性补偿（先 `_removed`、先删 json 再删目录）。`getClasspath` 在 FCL 中被改动为硬编码跳过所有 `org.lwjgl` 库，因为 Android 端由宿主提供。

**Arguments 体系**：`StringArgument` 用正则 `${key}` 替换、未命中保留原文；`RuledArgument` 支持 `rules + value/values`；`Arguments` 分 `game` 与 `jvm` 两段，静态默认值含 `-Djava.library.path / -cp ${classpath}`；`CompatibilityRule.appliesToCurrentEnvironment` 最后一条可应用的规则生效；重大移植 quirks：`OSRestriction.allow()` **恒返回 false**，导致所有带 OS 规则的 library 一律不适用。

**GameComponentType** 是模组与 download 包的公共词汇（game/forge/fabric/quilt/neoforge/optifine/liteloader/cleanroom 等扩展）。`LaunchOptions` 被 FCL 特化，包含 `Renderer`、`vulkanDriverSystem`、`debugLog`。

**Section sources**
- [05-fclcore-game-mod.md:1-91](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L91)

### 模组与整合包 fclcore/mod

**ModManager**：`refreshMods(onScanned)` 先 `LibraryAnalyzer.analyze(resolvedPreservingPatchesVersion)` 获取 loader 集合，再对 mods 目录递归扫描（包括纯版本号目录），按扩展名选 READERS 表，失败降级为 UNKNOWN loader 的 LocalModFile；zip 损坏记录到 `brokenFiles` 而不炸列表；每项回调 `onScanned` 供 UI 增量刷新。后缀约定 `.disabled`/`.old`；`disableMod/enableMod/backupMod/restoreMod/rollback` 全用 `Files.move` 改名；Android 特化 `addMod(Activity, Uri, name)`；`hasSimpleMod` 同时检查启用名与 `.disabled` 名用于整合包补全判定。

**本地索引**：HMCL 原文件的 `LocalModRepository` 已被 Room 数据库 `RemoteModCache` 取代（表名仍为 `cache`），TTL 分级（指纹/单文件永久、详情 24h、版本列表 10 分钟、分类 7 天），`json=NULL` 表示负缓存；LRU 上限 300 条/10MB/单条 2MB。

**modinfo 解析器**：统一使用 kotlinx.serialization；`ForgeOldModMetadata` 兼容顶层数组与 `{modList:[...]}`、作者回退链；`ForgeNewModMetadata` 用 tomlj 转 JSON 后反序列化，`${file.jarVersion}` 从 Manifest 替换，无 toml 时解析嵌入模组，`analyzeLoader` 修正 loader 类型；`FabricModMetadata`、`QuiltModMetadata`、`LiteModMetadata`、`PackMcMeta` 各有约束；`ModLoaderType` 枚举拼写是 `NEO_FORGED` 而非 `NEO_FORGE`，且 FCL 加了 `CLEANROOM`。

**四种整合包格式**：统一骨架 `ModpackProvider → Modpack → InstallTask + CompletionTask → ModpackConfiguration → ModpackUpdateTask`。覆盖策略精髓：**新有旧无写、双方都有且用户删除保持缺失、哈希等于旧清单覆盖、用户改过则保留、旧有新无删除**。CurseForge 侧 `files` 无 URL 时拼 `edge.forgecdn.net/files/<id/1000>/<id%1000>/<fileName>`，`CurseCompletionTask` 用 API 反查文件名回写 manifest.json；`CurseForgeRemoteModRepository` 搜索结果本地重排（归一化全等 300 万 > 前缀 200 万 > Levenshtein + 词命中减分），指纹为剔除 `\x09\x0A\x0D\x20` 后 MurmurHash2，两遍流式扫描防 OOM。Modrinth 侧安装旧配置处曾 TypeToken 误用 `CurseManifest`，因 Gson 运行时擦除恰好无害但值得警惕。

**Section sources**
- [05-fclcore-game-mod.md:50-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L50-L102)

### 账户认证 fclcore/auth

**继承体系**：根 `Account`（实现 fakefx `Observable`）定义 `getUsername/getCharacter/getUUID/logIn/playOffline/toStorage/getIdentifier` 与 `invalidate()/clearCache()/getTextures()`；`ClassicAccount` 增加密码重登；`OAuthAccount` 增加浏览器重新授权与 `WrongAccountException(expected, actual)`。具体分支为 `yggdrasil/YggdrasilAccount` → `authlib-injector/AuthlibInjectorAccount`、`microsoft/MicrosoftAccount`、`offline/OfflineAccount`。工厂侧 `AccountFactory<T>` 定义 `AccountLoginType` 与 `create/fromStorage`；FCL 增改引入 `ProgressCallback`（HMCL 原版无此参数）与 `CharacterSelector`。

**微软登录全流程**：`MicrosoftService.authenticate()` 走 `OAuth.GrantFlow.DEVICE`，scope 为 `XboxLive.signin offline_access`，串行五段：XBL（RpsTicket=`d=<msToken>`，错误码 BANNED/MISSING_XBOX_ACCOUNT/COUNTRY_UNAVAILABLE/ADD_FAMILY 封装为 `XboxAuthorizationException`）→ XSTS（校验 uhs 一致）→ MC（`login_with_xbox`，记录 `notAfter`）→ 所有权 `/entitlements/mcstore`（必须 200）→ 档案 `/minecraft/profile`；404 时再查 `/entitlements/license` 区分无 Java 版许可与有许可没建档案，这是精细 UX。`refresh(oldSession)` 先 OAuth refresh_token 再完整重跑 XBL→XSTS→MC 链；`validate(notAfter, ...)` 未过期且 GET profile 200 即有效；档案缓存用 `ObservableOptionalCache`（专用 2~10s keepalive 线程池），皮肤/披风管理由 Kotlin `MinecraftSkinService.kt` 负责。

**设备码 OAuth**：`OAuth.java` 封装 login.live.com/oauth20_authorize.srf / oauth20_token.srf / login.microsoftonline.com/consumers/oauth2/v2.0/\{devicecode,token\}。**关键修复**：`IS_CANCELED` 是 `public static` 可变字段并已加 `volatile` 保证跨线程可见性；轮询阻塞调用线程，`authorization_pending`/`expired_token`/`slow_down(interval+=5s)` 处理，总上限 `min(expiresIn, 900)` 秒，`UnknownHostException` 直接 continue，`invalid_grant` + `AADSTS70000` 映射为 `CredentialExpiredException`。

**外置登录**：`AuthlibInjectorServer.locateServer(url)` 请求目标站，读响应头 `x-authlib-injector-api-location` 重定向到真 API root，拉元数据缓存（`meta.serverName/links/feature.non_email_login`），缓存带 `metadataRefreshed` 脏标记，`invalidateMetadataCache()` 触发表懒刷新；自定义 Gson Deserializer 支持持久化整个元数据；`AuthlibInjectorAccount.logIn()` 用**两个并行 CompletableFuture** 预取服务器元数据与 authlib-injector jar，与 yggdrasil 登录并发执行，最后注入 `-javaagent:<jar>=<serverUrl>`、`-Dauthlibinjector.side=client`、`-Dauthlibinjector.yggdrasil.prefetched=<Base64(元数据)>`；`playOffline()` 需 artifact 与 prefetched 元数据齐备。`AuthlibInjectorDownloader` 从 `authlib-injector.yushi.moe/artifact/latest.json` 比较 build_number，SHA-256 校验，`AtomicBoolean` 保证 checkUpdate 只跑一次，`synchronized` 防并发下载；本地 jar 靠 manifest 识别。两个工厂 `AuthlibInjectorAccountFactory` 与 `BoundAuthlibInjectorAccountFactory`。

**Yggdrasil 通用层与离线账户**：`YggdrasilService` 的 authenticate/refresh/validate 语义严格校验 clientToken 与 selectedProfile；`YggdrasilAccount.logIn()` 为 synchronized，validate 通过则复用；构造时把 `profileRepository.binding(uuid, true)` 的 binding 存为字段防 GC。`OfflineAccount` 用官方算法生成 UUID，logIn 随机 accessToken，若皮肤类型非 DEFAULT 则并行下载 authlib-injector jar；`offline/YggdrasilServer` 是完整本地 yggdrasil 实现，路由 `/status`、`/api/profiles/minecraft`、`hasJoined`、`join`、`profile/<uuid>`、`/textures/<hash>`，用随机 RSA 做 SHA1withRSA 签名 textures property。

**存储格式**：扁平 Map 序列化——Microsoft（uuid/displayName/tokenType/accessToken/refreshToken/notAfter/userid）、Yggdrasil（clientToken/accessToken/uuid/displayName/userProperties 及 username/profileProperties/serverBaseURL）、Offline（uuid/username/skin\{type/textureModel/localSkinPath/localSkinCape\}）。`AccountListItem.logIn` 的 Classic/OAuth 账户在后台线程用 CountDownLatch 阻塞等对话框结果；`ClassicAccountLoginDialog` 目前为空壳（只 super(context)，原实现回调永不触发）。

**Section sources**
- [04-fclcore-auth-download.md:1-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L1-L118)

### 下载与缓存 fclcore/download

**DownloadProvider 镜像机制**：接口 `getVersionListURLs/getVersionObjectCandidates/injectURL/injectURLWithCandidates/getVersionList(getConcurrency)`。核心是「URL 注入」改写，并产生候选 URL 链。`MojangDownloadProvider` 纯官方源；`BMCLAPIDownloadProvider` 主替换表覆盖 piston-meta/piston-data/launcher.mojang/libraries.minecraft.net 等，另有只在主表未命中时启用的 `fallbackReplacement`。`AutoDownloadProvider` 以两条独立 provider 候选链实现多源；`DownloadProviderWrapper` 用 volatile provider 热替换，**关键设计**是同一组件类型复用同一代理 `ComponentVersionList` 实例，否则刷新合并与读取会落在不同实例上。全局 `refreshAsync()` 抛 UnsupportedOperationException。

FCL 侧 `fcl/setting/DownloadProviders.java` 把 `versionListSource` 与 `fileDownloadSource` 拆为两个设置项，DEFAULT 时按 `RegionUtils.isChinaMainlandMachine()` 决定 BMCLAPI/Mojang 先后，并通过 `FXUtils.observeWeak` 监听变化触发 `PROVIDER_WRAPPER.setProvider(...)`，联动 `FetchTask.setDownloadExecutorConcurrency` 设置下载线程。

**VersionList 体系**：无名为 `VersionList` 的基类——HMCL 的 `VersionList/RemoteVersion` 在 FCL 中被重命名为 `ComponentVersionList` / `ComponentRemoteVersion`。`ComponentVersionList<V>` 是 `SimpleMultimap<gameVersion, TreeSet<V>> + ReentrantReadWriteLock`；`ComponentRemoteVersion` 有 componentType/gameVersion/selfVersion/releaseDate/urls/type(RELEASE/SNAPSHOT/OLD/PENDING/UNOBFUSCATED)，抽象 `getInstallTask(ddm, baseVersion)` 由子类多态分派到各 InstallTask——代码库中无独立的 DependencySequence 类。FCL 增强：`compareTo` 用静态 `ConcurrentHashMap` 缓存 `VersionNumber` 解析，排序约定 compareTo 反向以便 TreeSet 自然序。

**各实现要点**：
- `game/GameVersionList` 拉 version_manifest + 合并内置 unlisted-versions.json，恢复下架版本；`GameRemoteVersion` 排序按 releaseDate→GameVersionNumber。
- `forge/ForgeVersionList` 数据源是 hmcl.glavo.site 元数据，`ForgeBMCLVersionList` 不支持全量刷新，按游戏版本查 maven 双命名 + BMCLAPI download 三个候选 URL。
- `fabric/FabricVersionList` 是 meta.fabricmc.net v2 loader×game 笛卡尔积；`FabricInstallTask` 解析 launcherMeta，`FabricAPIVersionList` **直接以 Modrinth 为后端**。
- `quilt` 同 Fabric 结构；`legacyfabric` 带 normalizeVersion，与 Fabric 共用 loader 坐标、靠 net.legacyfabric 库区分归属。
- `neoforge/NeoForgeOfficialVersionList` 并行拉旧 `net/neoforged/forge` 与新 `net/neoforged/neoforge` 两个 API，对 `versions:null` 容错；`NeoForgeInstallTask.install` 识别两种 installer，profile=forge 且含 NEOFORGE.RSA/文本 neoforge 则复用 ForgeNewInstallTask 改 patch id，否则走 NeoForgeOldInstallTask。
- `optifine` 仅 BMCLAPI 列表，`OptiFineInstallTask` 把 installer 存为 optifine 库并删其中 mods.toml；若含 optifine.Patcher 则运行之生成 patched jar，Java 降级链 8→17→11→21；本地 installer 识别用 ConstantPoolScanner 扫 Config.class 常量池。
- `liteloader` 官方 versions.json（含 repoitory 拼写错误），snapshot 走 repo.mumfrey.com metadata.xml 并用 Jsoup 解析，`LiteLoaderInstallTask` patch priority 60000 且 setLogging(emptyMap) 防畸形日志崩溃。

**断点续传与 SHA1 校验**：`FetchTask` 重试序列为 500ms/2s/5s，`awaitRetryDelay` 分片 sleep 以便快速响应取消；`FileDownloadTask` 写到临时文件后可选 MessageDigest 边写边算，Context.close() 依次跑 `IntegrityCheckHandler`（ZIP_INTEGRITY_CHECK_HANDLER 用只读 zip 文件系统试探完整性）、删旧文件、建目录、move 到位、`performCheck` 校验和（不符抛 ChecksumMismatchException），再按 caching/ETag 写入 CacheRepository；shouldCheckETag：caching+有校验和时先查本地缓存命中则直接 copy 并返回 CACHED。

**并发修正**：`CacheRepository.storages` 改为 `ConcurrentHashMap` 以消除读锁内 computeIfAbsent 的写竞态；`DownloadManager` 注释明确要求不要在 `onStop` 里 removeTaskListener，因为 AsyncTaskExecutor 正并发遍历非线程安全 listener 列表会抛 CME。

```mermaid
flowchart TD
    Start(["FileDownloadTask.close"]) --> CleanTmp["失败删临时文件"]
    CleanTmp --> Integrity["IntegrityCheckHandler 试探 ZIP 完整性"]
    Integrity --> RemoveOld["删旧文件、建目录、move 到位"]
    RemoveOld --> Checksum{"performCheck 校验和相符?"}
    Checksum -->|"否"| Mismatch["抛出 ChecksumMismatchException"]
    Checksum -->|"是"| CacheWrite["按 caching/ETag 写入 CacheRepository"]
    CacheWrite --> End(["完成"])
    Mismatch --> End
```

**图表来源** 
- [04-fclcore-auth-download.md:77-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L77-L118)

**Section sources**
- [04-fclcore-auth-download.md:77-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L77-L118)

### 组件库 fclibrary

组件库提供 `FCLBase`、`FCLPage`、`ThemeEngine`、`FileBrowserActivity`、`CrashReportActivity`，是 ui 包页面的公共基类与基础行为。`FCLCommonUI` 承载内容容器，`FCLMultiPageUI` 提供 `showPage/showTempPage/dismissCurrentTempPage/dismissAllTempPages` 与临时页栈、`canReturn()`，各 UI 覆写 `createPage(position)` 与 `getPageCount()`。页 ID 常量集中在 150xx 段。UI 根下还有 `TaskDialog`（进度+速度+安装日志+任务列表，dismiss 时解除全部监听防泄漏）、`TaskListPane`（StageNode/ProgressListNode 两级列表，按 stage key 本地化安装阶段）、`InstallerItem` 与 `InstallerItemGroup`（内建互斥不兼容矩阵与按游戏版本筛选列表）。

**Section sources**
- [06-fcl-ui.md:1-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L53)

### UI 层 UIManager 与 FCLMultiPageUI

`UIManager` 是主界面骨架：垂直 `ViewPager2`（`ORIENTATION_VERTICAL`、禁滑、不保存位置、`offscreenPageLimit=DEFAULT`），内部 `UIAdapter` 是 RecyclerView.Adapter，8 个位置对应 8 个主 UI 工厂（MainUI→VersionUI）。核心机制是 `uiRegistry[8]` 缓存 UI 实例，`getUI(position)` 惰性创建并 `onCreate()`，`onViewRecycled` 时 `destroyUI(position)` 置空——**UI 实例随 ViewPager 创建/销毁、不保留状态**。`onBindViewHolder` 先把 contentView 从旧 parent remove 防御 GapWorker 预取导致的 child already has a parent；页面切换动画统一在 `onPageSelected` 做淡入 + 上移 30dp、250ms，用 `lastSelectedPosition` 过滤布局变化重复 dispatch；`switchUI()` 供跨页跳转。伴生对象 `UIManager.instance` 是全局静态入口。

**8 个主页 Page**：主页公告与皮肤预览（MainUI，皮肤预览用 SkinViewer+SkinRenderer 5f 缩放，双击弹 AnimationDialog，主题 isCloseSkinModel 为 true 时隐藏）、版本列表（VersionUI，1 页）、下载（DownloadUI，见下）、控件（ControllerRepoPage）、联机（Terracotta 入口）、设置（SettingUI）、账户（AccountUI）、版本列表页（VersionListPage）。

**DownloadUI 与 FCLMultiPageUI 双栈并存现状**：DownloadUI 是 FCLCommonUI 但自建三层内容（VersionInstallPage、共享 DownloadPage、FavoritePage），临时页用自维护 overlay 与 `tempPageStack`（不同于 FCLMultiPageUI 栈），TabLayout 7 个 tab，切换时 `dismissAllTempPages()` + 可见性切换 + `downloadPage.switchType(pageId)`。聚合搜索 `searchAggregated` 两源 CompletableFuture 并行交错合并、跨平台去重（slug/title 一致且更新时间差 ≤7 天才隐藏），翻译搜索、一键下载 `downloadWithDependencies` 与批量 `downloadModsBatch`。收藏体系 FavoriteManager 用 Room + StateFlow 双轨。版本安装走 VersionInstallInfoPage 组件勾选 → InstallerListPage(download)；整合包导入走 ModpackSelectionPage → 本地/远端 page → ModpackInstaller.installModpack；更新流程在 ManageUI 临时页显示。

```mermaid
graph LR
    VM["UIManager<br/>ViewPager2 八页"] --> P1["MainUI"]
    VM --> P2["VersionUI / VersionListPage"]
    VM --> P3["DownloadUI<br/>自维护 tempPageStack"]
    VM --> P4["ControllerRepoPage"]
    VM --> P5["Terracotta"]
    VM --> P6["SettingUI"]
    VM --> P7["AccountUI"]
    P2 --> FP["FCLMultiPageUI 临时页栈"]
    P3 --> TP["DownloadUI 临时页栈"]
```

**图表来源** 
- [06-fcl-ui.md:1-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L53)

**Section sources**
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)

### 控制与交互 fcl/control

control 包（47 个文件，Java+Kotlin 混编约 12000 行）是游戏内悬浮控件系统。根包（约 20 文件）含 `GameMenu`（1325 行）、`FCLInput/AWTInput`、陀螺仪、手势/菜单枚举、左右菜单适配器、编辑与功能对话框、`MultiplayerDialog`（Terracotta 联机）、`JarExecutorMenu`（Jar 执行器的简化菜单，走 AWT 事件通道）；data 子包为控件数据模型 + Gson 手写序列化器 + 样式/快捷文本注册表；view 子包为游戏内渲染层 ControlButton/ControlDirection/TouchPad/ViewManager/MenuView/GameItemBar/ControlEditBar/KeycodeView/LogWindow；keyboard 是软键盘字符通道 TouchCharInput；gamepad 基于 fr.spse gamepad_remapper 库；download 只服务在线布局下载页的数据类。

**JSON 持久化**：Controller → ControlViewGroup → ViewData → 控件数据，磁盘位置 `FCLPath.CONTROLLER_DIR/<controllerId>.json`；样式存 `styles/button_styles.json`、`styles/direction_styles.json`；快捷输入存 `input/input_text.json`；菜单设置存 `FILES_DIR/menu_setting.json`。关键字段含 `ControlButtonData.style` 存样式名字符串（兼容旧 `"name"` 对象内联解析）、`BaseInfoData.xPosition/yPosition` 为千分比（实际值×10，0–1000）、`DirectionEventData.up/down/left/rightKeycode` 四个数组、`swipable`、`movable`、`pointerFollow` 等。迁移与容错：controllerVersion 常量 21；ViewData 反序列化按 id 去重；JSON 损坏直接删除重建。

**轻量加载**：Controllers 列表启动时用 Controller.parseLightweight() 流式只读元数据和每组 id/name/visibility，viewData 留空并标记 dataLoaded=false；ViewManager 首次渲染或编辑时经 Controllers.loadViewGroup() 补全；保存前 ensureAllLoaded() 阻塞式补全所有组防止丢数据；saveToDisk() 用 dirty 标志 + AtomicBoolean 合并多次保存为一次 IO。

**输入注入链路**：`FCLInput.sendKeyEvent(keycode, press)` → 鼠标键映射（MOUSE_LEFT=1000→FCLBridge.Button1 等，滚轮走 CallbackBridge.sendScroll）→ 普通键 bridge.pushEventKey() → org.lwjgl.glfw.CallbackBridge.sendKeycode() → 游戏 JVM；指针 `setPointer(x,y)` 同时移动 CursorView 并 pushEventPointer(x×scaleFactor)。`sendChar()` 有个关键兼容：lwjglx 的 LWJGL2 兼容层把 keydown 暂存到 charMods，所以字符要成对补发 keydown/keyup。`sendBoundKeyEvent` 经 `MinecraftKeyBindingMapper` 读 options.txt 把 MC 绑定名映射成键码。物理键盘走 `FCLInput.handleKeyEvent`；`AWTInput` 是 jar 执行器的另一条通道，nativeSendData(EVENT_TYPE_KEY=1005/CHAR=1000/CURSOR_POS=1003/MOUSE_BUTTON=1006) 直传 JNI。

**触摸手势**：TouchPad 全屏底层，编辑模式下点空白清除选中；指针模式 CLICK 模式点哪指哪（Choreographer 延迟 33ms 发左键防误触）、SLIDE 模式滑动移动光标+轻点左键；游戏模式滑动视角（灵敏度/缩放比修正）、400ms 长按触发抓取（BUILD 左键/FIGHT 右键）、轻点两分支互换、`isDisableLeftTouch` 屏蔽左半屏、双指交给 TouchController；陀螺仪启用时滑动只更新 pointerX/Y 本地值，由传感器事件直接 pushEventPointer。`pointerId` 机制让按钮/TouchPad/外接鼠标"Gyro"/外部"External"多来源竞争指针控制权。

**虚拟摇杆**：BUTTON 型 = 九宫格 9 个 AppCompatButton，斜向同时按两键；ROCKER 型 area+rocker 两层，角度 8 分区切方向键组，支持死区回中、CENTER_FOLLOW、FOLLOW、双击中心=sneak、前进锁（正北且超过 lockThreshold% 时松手锁前进）。

**编辑器**：完全在 GameMenu 内，左侧抽屉为编辑开关/吸附设置/当前控制器切换，右侧抽屉编辑态为控件组面板（复制/编辑/删除 + ItemTouchHelper 拖动排序——组顺序即 z 序）；选中控件后 ControlEditBar 悬浮操作栏，拖动期望位置用 ViewManager.snapPosition 同边贴齐/邻接保间距并经 TouchPad.drawLine 画绿色参考线；缩放选中控件内角手柄，按钮双角独立缩放、方向键等比，结束写回百分比数据。

**手柄与日志**：Gamepad 用 RemapperManager 回调 handleGamepadInput(code,value) 到 GamepadMap（toggle 按键、左右摇杆 45° 八方向映射 WASD、右摇杆经 Choreographer 帧回调积分模拟鼠标）；SDL 直通模式与映射模式互斥，SDL 未就绪时吞事件防双重响应。LogWindow 按行显示最近 100 行（单行超 2048 截断），日志线程只写缓冲，UI 线程每 100ms 批量提交；fps/memory 各自独立线程每秒采样。

**Section sources**
- [07-fcl-control.md:1-56](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md#L1-L56)

### Activity/Fragment 层与 Settings

`FCLApp.attachBaseContext` 中赋 instance（早于任何 Activity/ContentProvider），`onCreate` 仅注册 ActivityLifecycleCallbacks 用 WeakReference\<Activity> 跟踪 currentActivity；`StrictMode` 代码被注释停用。真正的重初始化不在 Application：`SplashActivity.init()` 在 IO 协程依次 `FCLPath.loadPaths`、`Logging.start`、`initState()`，`initState` 用 RuntimeUtils.isLatest 对比 assets 路径判断 8 项运行时是否就绪（LWJGL 3.3.3/3.4.1、Caciocavallo 8/17、JRE 8/17/21/25、JNA），并生成游戏用的 resolv.conf（系统 DNS 过滤 IPv6，再按地区追加 223.5.5.5/119.29.29.29 或 1.1.1.1/1.0.0.1，内容一致时不覆写）；全部就绪则 enterLauncher()，否则进 RuntimeFragment 逐项展示就绪状态，点安装后用 RuntimeUtils.install/installJava/installJna 解压 assets（Java 是 universal.tar.xz + bin-\<arch>.tar.xz 双包解压，符号链接用 Os.symlink 还原；JNA 按 ABI 挑 natives），patchJava 做 Pack200 解包、libfreetype 改名、用 APK 自带 libawt_xawt.so/libjsound.so 替换 JRE 内缺失/不可用库，进度文案做了 50ms 节流防刷爆主线程。

`MainActivity` 还实现返回键拦截、双指在右侧栏区域水平收起展开右菜单、长按版本卡弹 VersionSwitchPopup、长按启动键弹 RendererSelectDialog、长按 home 分享最新游戏日志、长按 back 打开 ShellActivity；通知点击 EXTRA_OPEN_PANEL 在 UIManager 未就绪时先排队 pendingOpenDownload；视频背景（FCLPath.LIVE_BACKGROUND_PATH 存在则 MediaPlayer 循环，音量读 SharedPreferences）；首次进入按 animationSpeed 延迟弹 GuideUtil 新手引导。

`LauncherHelper` 是 game 侧启动编排核心，构造时即建 TaskDialog；`launch()` 先 show 弹窗，`Task.runAsync(launch0)` 兜底捕获链构建前的异常。`launch0` 用 fclcore Task 链组装 withStage 对应弹窗 6 阶段：version(mods/java/dependencies/logging_in/waiting_launching)；checkGameState 中 Java 选 Auto 时走 JavaManager.getSuitableJavaVersion，isNotCheckJVM 可跳校验，不匹配时弹三选；dependencies 阶段 checkGameCompletionAsync + 整合包 completionTask，随后从 assets 释放 MioLibPatcher.jar / MioLaunchWrapper.jar 到 LIB_PATCHER_PATH / MIO_LAUNCH_WRAPPER，再按游戏版本执行 GameVerificationFixTask；logging_in 阶段 logIn()，微软账户挂 setProgressCallback 把认证阶段实时写进弹窗日志，CredentialExpiredException 弹 TipReLoginLoginDialog，普通 AuthenticationException 弹 SkipLoginDialog；waiting_launching 阶段读 menu_setting.json 取 windowScale，repository.getLaunchOptions(...) 构建 LaunchOptions，new FCLGameLauncher，launcher.launch() 返回 FCLBridge，随后串 5 个人工确认点（主线程弹 AlertDialog + CompletableFuture 阻塞链）：checkPathValid、checkRenderer、checkNativeLibPlugin、checkModLoader、checkMod（ModChecker 逐 mod 校验，汇总 bridge.setModSummary）；再写 options.txt 的 preferredGraphicsBackend/startedCleanly；最后 thenAcceptAsync 主线程：nativeSetUseInputStackQueue、给 bridge 设 scaleFactor/controller/gameDir/java、JVMActivity.setFCLBridge(fclBridge, MenuType.GAME)、附加 TERRACOTTA_PLAYER extra、startActivity(JVMActivity)，顺带停掉主页视频背景、按 autoExitLauncher 设置 finish 主界面。

`FCLGameLauncher extends DefaultLauncher` 做配置消毒：生成 options.txt、关 Forge splash、修 lang 大小写、1.13- 清理全屏按键绑定、按当前渲染器对 Sodium/Rubidium/Draconic/Pixelmon/ImmersiveEngineering 写关闭 shader/stencil 的兼容项。`FCLGameRepository extends DefaultGameRepository` 覆写 getGameDirectoryType/getRunDirectory 实现版本隔离（整合包版本或 modpack.cfg 存在强制 VERSION_FOLDER，否则看 VersionSetting.isIsolateGameDir），版本级设置每版本 fclversion.cfg（localVersion ConcurrentHashMap），性能缓存 resolvedVersionCache、modpackConfigCache（刷新时清空，还负责补写假的 launcher_profiles.json 供 Forge 安装器用、重载本地设置、给整合包 specialize）、duplicateVersion/clean/markVersionLaunchedAbnormally/getAllocatedMemory（预留 384MiB，≤8G 取 80%，超出部分 20%，上限 16G）、getLaunchOptions 组装内存/分辨率（窗口缩放、强制分辨率 initForceResolution 写 FCLBridge 静态字段）/服务器直连/渲染器/debugLog 等参数。`Lwjgl3ifyPatcher` 检测 mods 里启用的 lwjgl3ify，从 jar 内嵌 version.json 读出 RFB 入口版本，只改内存中的 Version 对象不落盘，从内嵌 forgePatches.zip 离线还原库文件，强制写 config/lwjgl3ify.cfg 的 linuxCreateAppDesktopEntry=false。

**SDL 集成与手柄**：`SdlBridge` object 是启动器与游戏 JVM 共享的 SDL 状态桥，prepareSurface 首次 SDL.initialize + SDLActivity.externalInitialize(SDLSurface,...) 把 SDL 挂到 TextureView 的父布局与同一 Surface 上，维护 sdlEnabled StateFlow、surfaceGeneration、WeakReference 持 activity/layout；isSdlRenderActive/setNativeTextInputActive 为 external 方法；reset() 全量清态。SdlSettings 为 SharedPreferences "launcher" 里的 sdl_auto_show_ime、gamepad_input_mode（MAPPED=布局重映射 / SDL_DIRECT=直通）、gamepad_input_mode_prompted，全部 StateFlow 暴露。DirectGamepad 在 SDL_DIRECT 模式下把 Android KeyEvent/MotionEvent 轴直接写入 CallbackBridge.sGamepadButtonBuffer/sGamepadAxisBuffer（GLFW 按钮序号映射、0.85 触发阈值、HAT 轴转方向键）；GamepadModePromptDialog 首次手柄输入时单例弹窗选模式（确认前吞掉所有手柄输入）。

**setting 包**：ConfigHolder 是 files_dir/config.json 单例加载，Config.fromJson 带旧版下载源迁移逻辑；保存走 InvocationDispatcher 合并 + FileUtils.saveSafely（防抖、原子写），Config 任一 fakefx 属性失效即 markConfigDirty。Config 含 selectedProfile/commonDirectory/下载线程数与开关/下载源×2/configurations(TreeMap\<name,Profile>)/selectedAccount/accountStorages/authlibInjectorServers/uiVersion 等。Settings（包私 init，由 ConfigHolder.init 调用）一次性 init 四件套：DownloadProviders.init(); Accounts.init(); Profiles.init(); 后台线程 Controllers.init(); AuthlibInjectorServers.init()，并装配 FCLCacheRepository——这就是 setting 侧的总初始化器。

**Section sources**
- [08-fcl-activity-game-setting.md:1-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L77)

### 新代码层 com.mio

`com/mio` 是 Kotlin 为主的新代码层（91 个文件、约 13600 行），整体风格为 object 单例 + 懒初始化 + StateFlow 状态流 + DataStore/Room 持久化，对外给 Java 侧用 @JvmStatic/@JvmField 暴露静态入口，被 com.tungsten 侧约 110 个文件引用，是事实上的「新基础设施层」。

**datastore**：全部走 Jetpack DataStore + kotlinx.serialization JSON，统一 val Context.xxxDataStore by dataStore(fileName, serializer)，serializer 手写 readFrom/writeTo（IO 线程写、解析失败回落 defaultValue）。五个存储：PluginPreference（disabledPlugins、rendererEnvPrefs、MioLibPatcher 四个开关，plugin_settings.json）、SkinAnimationSetting（skin_animation_settings.json）、GameItemBarSetting（game_item_bar_settings.json）、GuideSetting（guide_settings.json）、LaunchCountSetting（launch_count_settings.json）。主设置仍走老的 fcl setting 体系，DataStore 只管新增功能。

**plugin**：PluginManager 统一扫描注册中心，scan() 用 queryIntentActivities(GET_META_DATA) 枚举非系统应用，按 meta-data 布尔 fclPlugin、fclPlugin_V2、FCLNativePlugin 识别插件，FFmpeg 插件固定包名 net.kdt.pojavlaunch.ffmpeg 单独探测；禁用集合放 MutableStateFlow\<Set\<String>> + DataStore 落盘；ensureDisabledLoaded 用 double-check + runBlocking 首次同步加载；refreshAll 联动刷 Renderer/Driver/NativeLib 三个插件表。AbstractPlugin\<T> 模板基类。RendererPlugin（最复杂，318 行）：v1 解析 meta-data 字符串 renderer/des/boatEnv/pojavEnv；v2 读取插件 APK 内 fclPlugin_V2 指向 string 资源（JSON），按 RendererConfigV2（sealed interface：Normal/Selectable/Customizable/Toggleable Env，与 Zalith RendererPlugin-v2 DSL 对齐，ignoreUnknownKeys）解析；v2 转 v1 语义 Renderer：**| 前缀是插件 nativeLibraryDir 下库文件占位符（LIB_MESA_NAME/MESA_LIBRARY/DLOPEN 三键运行时拼目录），buildPojavEnv 把 Normal/Selectable/Customizable/Toggleable 按用户选择展开为 KEY=VALUE 列表，DLOPEN 单独聚合去重。DriverPlugin、NativeLibPlugin（支持 \{nativeLibraryDir\} 占位符且带路径穿越防护）、FFmpegPlugin、MioLibPatcherManager、_Bundle.safeGetString 扩展、RendererConfigV2 纯数据模型共同组成插件生态。

**manager/data/favorite**：RendererManager 六个内置渲染器常量（GL4ES、VirGL、VGPU、Zink、Freedreno、NGGL4ES/Krypton）+ 懒初始化时 RendererPlugin.init 并追加插件渲染器；getRenderer(id) 找不到回落 NGGL4ES；replaceRenderer 供 v2 配置变化原位替换。FavoriteManager 下载资源收藏（CurseForge/Modrinth），Room + 内存镜像双轨，分组功能 favorite_groups 表，条目 groups 字段多对多引用，新建/重命名有 Mutex 防双击重复创建，删组只摘标记不取消收藏；favorite/ 下 Room v2 库 download_favorites.db，fallbackToDestructiveMigration()（注释明确分组 v2 测试期破坏式重建，合并前需补迁移）。

**download**：DownloadManager 注册中心，submit(title, task, executor, installAction?, cleanupAction?) 把 fclcore Task 包成 DownloadTaskInfo 放进 StateFlow\<List>；首个任务出现时启动前台服务 + 请求 Android 13 通知权限（每次运行至多一次）+ 引用计数 WakeLock/WifiLock；任务链 TaskListener.onStop（切 UI 线程）移除条目；待安装条目成功后置 ready=true 保留在面板；聚合进度 = 有效任务进度平均（-1 表不确定）。DownloadService 纯保活壳（startForeground 承载通知与进程优先级），任务空时立即自停，START_NOT_STICKY。

**skin**：3D 皮肤渲染，SkinViewer(TextureView + EGL14 + HandlerThread) → SkinRenderer(GLES2) → GltfPlayerModel(classic/slim 双实例) → GltfModel(GLTF 解析/层级/动画) + SolidSkinLayer(体素第二层)。SkinViewer 60fps 上限（帧间隔 16ms，高刷屏跳帧），onSurfaceTextureDestroyed 时 UI 线程 CountDownLatch 同步等渲染线程释放；SkinRenderer 相机 fov=50、距离公式 clamp 10~256、skin 纹理经 NormalizedSkin 归一化后在 UI 线程准备、片元 alpha\<0.1 discard、预乘 alpha 混合、体素层用环境光 0.70+漫反射 0.42；GltfModel 资产来自 Modrinth App（GPL-3.0），仅支持内嵌 base64 buffer、FLOAT accessor，刚体节点层级、单位 1/16 MC 像素→×16、烘焙 clip LINEAR 插值，UPPER_BODY_LIFT=0.75px 上身抬高防腰部共面接缝闪烁，绘制两遍体素立方体(写深度)→零厚度面片(关深度写、GL_LESS)；GltfPlayerModel 待机 8~15 秒随机插播 idle_sub_* 变体一轮；SolidSkinLayer 复刻 3D Skin Layers / Axolotl 的 SolidPixelWrapper。SkinTextureLoader 重写动机是旧 fakefx ObjectBinding 链跨三线程回调存在覆盖竞态导致概率性停在默认皮肤，现用代际号 generation + 主线程回调 + account.textures 失效监听。FliteTts 是 flite 旁述的安卓 TTS 后端，HandlerThread 承载 TextToSpeech，init 乐观返回（2s 内无响应视为引擎冷启动返回 true，等待留给 speak 阶段 20s），speak 用 utteranceId + CountDownLatch 阻塞至播完（上限 30s 防僵死），引擎失败自动回退尝试设备上其他 TTS 引擎。

**touchcontroller**：TouchController 对接 top.fifthlight.touchcontroller mod 的 proxy client（Unix socket FoldCraftLauncher + TOUCH_CONTROLLER_PROXY_SOCKET 环境变量），把 MotionEvent 归一化成 0..1 坐标转发（pointerId 重映射），vibrate 消息映射到系统 Vibrator；TouchControllerInputView 隐形文本编辑 View，游戏内聊天框文本状态与 Android IME 双向同步，commitText/setComposingText/deleteSurrounding/batch edit/ExtractedText token 管理/CursorAnchorInfo 光标定位，换行不进文本而是转 FCLInput 的 KEY_ENTER 按键。

**controlconverter**：FCL↔ZL2 控件布局转换，12 个文件，语义基准是 Python 参考实现 cc.py（替代原 Go libcc.so JNI，去 ABI 依赖）。CcConverter 入口（detectFormat/convertFclToZl/convertZlToFcl/convertAuto），CcFclToZl/CcZlToFcl 主流程（lossless 元数据往返：_control_byIQge报错别找我 键内嵌 original，回转时恢复原对象+覆写共享字段），CcButtons/CcDirection/CcEvents/CcStyles/CcGeometry 各域转换（overlay 显示/事件分离按钮几何评分配对、方向控件↔ZL 摇杆、图层 show/hide/switch 与 FCL bindViewGroup 的 toggle 语义模拟——偶数次抵消只输出奇数次、互为伴随图层推断、内置菜单词表"聊天/社交"启发式），CcUtils 数值层（银行家舍入 pyRound、repr(float) 最短往返格式、scalePositionToFcl 浮点除+银行家舍入、CJK 与 alnum 分 run 的文本归一化），CcJson（保序树 + Python None 语义访问扩展 + true==1 深比较 + JSON 注释剥离），CcConstants（GLFW↔FCL 键码全表、ZL 键名别名表、fallback 表每个带告警文案）。对外门面 util/LayoutConverter：文件到文件，成功返 null 失败返错误串（与旧 JNI 调用约定一致）。

**ui**：DialogCard.kt 选中主题色半透明圆角底+勾选的统一样式出口；adapter/ ViewHolder/SpacingItemDecoration/PluginManageAdapter/RendererSelectItemAdapter/ManageJavaItemAdapter/GamepadMapItemAdapter；dialog/ RendererSelectDialog/RendererEnvDialog/JavaManageDialog/MioLibPatcherDialog/GamepadMapDialog；popup/ VersionSwitchPopup；view/ GuideOverlayView/WaveProgressView/SwipeMenuLayout + RecyclerView.closeSwipeMenuOnOutsideTouch/DownloadSlidePanel/DownloadListAdapter/DraggableTextView/CursorView；widget/ FCLAppBarLayout。

**cache/minecraft/promo/dialog/JavaManager**：cache/VersionCache 版本列表会话级快照（组件摘要、整合包 tag、图标 ConstantState、Mod 数、真实版本号），parallel() 流计算，按 Profile 实例缓存；icon 每次 newDrawable() 防 bounds 污染；Mod 数用 Files.list().use() 防 fd 泄漏。minecraft/ModChecker 按 modId 黑名单/条件检查（physicsmod 查 zip 内 ELF 架构、mcef/valkyrienskies/replaymod 需 FFmpeg 插件/axiom 需 NativeLib 插件/sodium+GL4ES≥1.17 拒绝等）；ResourcePack 解析 pack.mcmeta/图标/格式范围，读写 options.txt 时同步维护 incompatibleResourcePacks 等价游戏内"仍然使用"；ShaderPack 校验 shaders/ 目录有效性。

```mermaid
graph LR
    PM["PluginManager"] --> RP["RendererPlugin"]
    PM --> DP["DriverPlugin"]
    PM --> NLP["NativeLibPlugin"]
    PM --> FFMPEG["FFmpegPlugin"]
    PM --> MLP["MioLibPatcherManager"]
    RM["RendererManager"] --> RP
    FM["FavoriteManager"] --> DB[("Room + DataStore")]
    DM["DownloadManager"] --> DS["DownloadService"]
```

**图表来源** 
- [09-com-mio.md:1-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L90)

**Section sources**
- [09-com-mio.md:1-117](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L117)

## 依赖与引用关系

下面给出各核心模块之间的引用关系总图，帮助理解跨模块边界。

```mermaid
graph TB
    subgraph 入口层
        APP["FCLApp / SplashActivity / MainActivity"]
    end
    subgraph 启动编排
        TASK["task / event / launch"]
        LAUNCH["fclauncher"]
    end
    subgraph 领域核心
        GAME["game"]
        MOD["mod"]
        AUTH["auth"]
        DOWN["download"]
    end
    subgraph 基础设施
        CTRL["control"]
        LIB["fclibrary"]
        UI["ui"]
        MIO["com.mio"]
    end

    APP --> UI
    APP --> GAME
    UI --> TASK
    UI --> DOWN
    UI --> MIO
    UI --> LIB
    GAME --> TASK
    GAME --> MOD
    GAME --> DOWN
    GAME --> AUTH
    GAME --> LAUNCH
    LAUNCH --> TASK
    MIO --> DOWN
    MIO --> UI
    MIO --> GAME
    MIO --> LAUNCH
    CTRL --> MIO
    CTRL --> LAUNCH
    LIB --> UI
```

**图表来源** 
- [README.md:18-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md#L18-L51)
- [08-fcl-activity-game-setting.md:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L45)
- [06-fcl-ui.md:1-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L53)
- [09-com-mio.md:1-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L90)

**模块间关键引用点**：
- `LauncherHelper`（game）依赖 `task` 编排任务链、`download` 的完整性校验、`auth` 的 logIn、`mod` 的 ModChecker 与 `FCLGameRepository`。
- `DownloadUI`（ui）聚合搜索依赖 `download` 的双源 `ComponentVersionList` 与 `FavoriteManager`（com.mio.data）。
- `control` 的上行输入经由 `FCLBridge` 到达 `org.lwjgl.glfw.CallbackBridge` 的 native 输入管道。
- `com.mio.plugin.RendererPlugin` 的输出被 `fclauncher.addRendererEnv/addRendererEnvInner` 消费为 POJAV_RENDERER、POJAVEXEC_EGL、LIBGL_* 与 SDL OpenGL Library。

**Section sources**
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)

## 性能与并发要点

综合各模块文档，以下并发与性能特征需要特别关注：

1. **Task 线程分布**：流水线胶水（thenCompose/thenApply 无参版本）跑在 ForkJoinPool.commonPool；execute()/preExecute()/postExecute() 跑在 task.getExecutor()（普通任务默认 commonPool，FetchTask 是 Download 池）；所有监听器回调与 onDone 事件在**完成线程同步执行，绝不自动切 UI 线程**——UI 侧自行用 Schedulers.androidUIThread().execute(...) 包装。只有 progress/message 属性更新经 InvocationDispatcher 自动合并投递到主线程。
2. **EventBus 同步分发**：所有 handler 都在**调用者线程同步执行**，无任何线程切换保证；fireEvent 为 synchronized，按 HIGHEST→LOW 顺序依次调用；registerWeak 的 WeakListener 与原 consumer 不是同一实例，unregister(consumer) 摘不掉弱注册。
3. **DownloadProviderWrapper 代理复用**：同一组件类型复用同一代理 ComponentVersionList 实例，否则刷新合并与读取会落在不同实例上。
4. **CacheRepository.storages 并发修正**：已由 HashMap 改为 ConcurrentHashMap，消除读锁内 computeIfAbsent 的写竞态。
5. **DownloadManager.onStop**：注释明确要求不要在 onStop 里 removeTaskListener，AsyncTaskExecutor 正并发遍历非线程安全 listener 列表会抛 CME。
6. **Task.cancel 竞态窗口**：源码注释解释了取消与大小校验的竞态窗口，size 不足才抛 IOException。
7. **SkinTextureLoader 重构**：旧 fakefx ObjectBinding 链跨三线程回调存在覆盖竞态导致概率性停在默认皮肤，现用代际号 generation + 主线程回调 + account.textures 失效监听解决。
8. **GameOption 静态 parameterMap/FileObserver**：已从静态改为实例级，监听者注册时才启动观察者，避免多实例互相覆盖。
9. **GameVersionNumber 解析成本**：依赖类加载时解析 versions.txt 建静态表，首次触达成本高。
10. **OSRestriction.allow() 恒 false**：Android 宿主不是 linux/windows/osx，后果是所有带 OS 规则的 library 一律不适用。

**Section sources**
- [01-fclcore-task-event-launch.md:60-78](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L60-L78)
- [04-fclcore-auth-download.md:77-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L77-L118)
- [09-com-mio.md:1-117](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L117)
- [05-fclcore-game-mod.md:1-91](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L91)

## 常见问题排查指引

| 现象 | 可能原因 | 排查建议 |
|---|---|---|
| 设备码登录长期无响应 | `OAuth.IS_CANCELED` 曾被误判取消；当前已是 volatile，但同一时刻仅支持一次设备码登录 | 确认未并发发起登录；检查 `UnknownHostException` 继续轮询弱网场景 |
| `latch.await()` 永久阻塞 | `ClassicAccountLoginDialog` 原实现回调永不触发 | 补充密码重登弹窗；AccountListItem.logIn 的 Classic/OAuth 账户在后台线程用 CountDownLatch 阻塞等对话框结果 |
| 下载速度显示为 0 或卡顿 | FetchTask.speedEvent 每秒派发 SpeedEvent，无下载也发 0；SpeedEvent 订阅用 WeakEvent 漏注销 | 检查 TaskDialog.registerWeak 是否在 dismiss 时解除；不要在 onStop 里 removeTaskListener |
| 任务列表不刷新或卡住 | `EventBus.fireEvent` INFO 日志量大时很吵；handle 抛异常被吞 | 调低日志级别，观察 EventBus 调用栈 |
| 刷新版本列表后读取不到数据 | `DownloadProviderWrapper` 代理与真实 provider 实例不一致 | 确认 refresh 完成后把真实 provider 结果 putAll 进代理 |
| 模组列表 ANR | 同版本重复 loadVersion 未跳过 | 确保 `ModListPage` 同版本直接跳过，增量加载 BATCH_SIZE=16 |
| 远程模组查询永远丢失 | RemoteModListAdapter 远程信息查询挂在 onViewAttachedToWindow 而非 onBindViewHolder | 确认 delay 200ms 防抖 + 按 fileName 记 Job + detach 取消 |
| 收藏页快速连点读到过期态 | FavoriteManager 写库后立即同步内存不等 Flow 回调 | 确认 toggle 写库后立即同步内存镜像 |
| 下载面板任务消失过快 | DownloadManager 注释提醒不在 onStop 移除监听 | 检查 ListAdapter 的 bind/unbind 严格配对进度监听 |
| 截图黑屏/夜间模式背景错乱 | JVMCrashActivity 处于 `:crash` 冷启动 | applySavedNightMode 时机不对，需 ThemeEngine.registerEvent 显式按主题设背景色；按 allowScreenshots 决定 FLAG_SECURE |
| 崩溃日志过大 | 大于 8MB 拒绝读取并提示手动查看 | 走分享日志流程 |
| Crash 页未识别 Fabric 问题 | 正则抓 FabricGuiEntry.displayError 区块 | 确认日志包含该段落 |
| SDL 模式下手柄双重响应 | SDL 未就绪时吞事件 | 检查 DirectGamepad 与 mapped 模式互斥处理 |
| 悬浮控件错位 | BaseInfoData 千分比换算或 snapPosition 抖动 | 检查 post 后 setX/setY 与吸附修正进下一帧基准；确认 Movable 大写键名与 ControlDirectionData.equals 参数类型无误 |
| 皮肤预览停在默认皮肤 | 旧 ObjectBinding 跨三线程回调竞态 | 使用 SkinTextureLoader 的 generation + 主线程回调 + textures 失效监听 |
| 外置登录玩命反复下载 jar | AuthlibInjectorDownloader.checkUpdate 的 AtomicBoolean 与 synchronized 保护 | 确认 build_number 比较逻辑未被绕过 |
| Modrinth 整合包更新必 CCE | 旧配置 TypeToken 误用 CurseManifest | 确认已修正为 Modrinth 对应类型 |
| 下载源切换无效 | DownloadProviderWrapper.setProvider 未触发 | 确认 DownloadProviders 通过 FXUtils.observeWeak 监听设置变化 |

**Section sources**
- [01-fclcore-task-event-launch.md:1-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L106)
- [04-fclcore-auth-download.md:1-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L1-L118)
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)
- [07-fcl-control.md:1-56](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md#L1-L56)
- [08-fcl-activity-game-setting.md:1-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L77)
- [09-com-mio.md:1-117](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L117)
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)

## 结论

FoldCraftLauncher 的核心可概括为四层结构：入口与生命周期层（FCLApp/SplashActivity/MainActivity/JVMActivity）负责协议、权限、运行时解压与 UI 装配；启动编排层（fclauncher + fclcore/launch/task/event）把 HMCL 的任务/事件模型移植为 Android 可用的 DAG 任务系统，并由 FCLBridge 在 Android 进程内同进程拉起 OpenJDK；领域核心层（fclcore/game、mod、auth、download）承载版本、模组、认证与下载四大业务能力，并通过 GameComponentType、Version、Argument、DownloadProvider、AccountFactory 等接口相互耦合；基础设施与表现层（fclibrary、ui、control、com.mio）提供页面框架、下载面板、悬浮控件系统以及 Kotlin DataStore/Room/StateFlow 新基建。

设计上的两个并存现状最值得注意：**DownloadUI 与 FCLMultiPageUI 两套临时页栈**仍在共存，跨 UI 弹栈时需留意调用侧；**事件总线与任务系统的线程契约**（事件同步分发、任务回调不自动切 UI）需要每一处消费者显式包装，这正是此前多处 bug 的来源。围绕这两个现状的稳定性维护，应与 `event` 包的 registerWeak 摘除限制、`DownloadManager.onStop` 线程安全、`EventBus` 日志级别一起纳入日常回归。