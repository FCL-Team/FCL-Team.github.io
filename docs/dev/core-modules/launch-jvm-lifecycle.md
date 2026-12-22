---
title: "启动系统与 JVM 生命周期"
sidebar_label: "启动系统与 JVM 生命周期"
---

# 启动系统与 JVM 生命周期

<cite>

**本文引用的文件**   
- [FCLApp.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java)
- [SplashActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt)
- [EulaFragment.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java)
- [RuntimeFragment.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt)
- [MainActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt)
- [UIManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt)
- [JVMActivity.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java)
- [ShellActivity.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/ShellActivity.java)
- [FCLBridge.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java)
- [JarExecutorHelper.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/JarExecutorHelper.java)
- [JarExecutorMenu.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/JarExecutorMenu.java)
- [GameMenu.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GameMenu.java)
- [ConfigHolder.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java)
- [jre_launcher.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c)
- [global_state.h](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/global_state.h)

</cite>

## 目录
1. 引言  
2. 项目结构中的启动入口  
3. 核心组件概览  
4. 架构总览  
5. 详细组件分析  
6. 依赖关系分析  
7. 性能与生命周期注意事项  
8. 常见问题排查  
9. 结论  

## 引言

FoldCraft Launcher 在 Android 上的启动系统由一组职责清晰的 Activity、Fragment、Application、桥接层与原生命令行入口共同组成。它的设计目标是：

- 启动期只做必要的用户协议确认、存储权限解释、运行时解压与初始化配置；
- 将游戏主界面作为轻量纵向 ViewPager2 容器，页面随回收销毁、不保留状态；
- 把游戏与外部 Jar 程序都收敛到 `JVMActivity`，统一用 `TextureView` 和 `SurfaceTexture` 驱动原生图形输出；
- 通过 Java 层 `FCLBridge` 与 native 层 `libfcl.so`、OpenJDK JLI 在同一个 Android 应用进程内协作，避免为每次游戏运行再 fork 操作系统子进程。

本文重点说明从 `FCLApp` 开始，经 `SplashActivity`、`MainActivity`，最终进入 `JVMActivity` 的完整路径，并分析各阶段的内存与生命周期约束。

## 项目结构中的启动入口

Launcher 启动阶段涉及的代码主要集中在以下位置：

| 层级 | 主要职责 | 典型文件 |
|---|---|---|
| Application 上下文 | 提供单例上下文、持有弱引用 `currentActivity` | [FCLApp.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java) |
| 引导页 | 用户协议、权限说明、运行时检查与解压 | [SplashActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt) |
| 协议页 Fragment | 首次显示协议文档，同意前不联网、不申请权限 | [EulaFragment.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java) |
| 运行时检查 Fragment | 检查 LWJGL、Cacio、各版本 Java 和 JNA，按需解压 | [RuntimeFragment.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt) |
| 主界面 Activity | 纵向 ViewPager2 承载 8 个 UI 页面 | [MainActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt) |
| UI 管理器 | 注册 8 个页面工厂、管理创建与回收 | [UIManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt) |
| 游戏容器 Activity | 通过 `TextureView` + SurfaceTexture 拉起 JVM | [JVMActivity.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java) |
| Shell 命令行工具 | 本地文件根目录下的交互式 shell 入口 | [ShellActivity.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/ShellActivity.java) |
| Java–Native 桥 | `System.loadLibrary("fcl")`、执行参数、Surface 传递 | [FCLBridge.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java) |
| Native JVM 入口 | `dlopen libjli.so`，调用 `launchJVM` | [jre_launcher.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c) |
| Native 全局状态 | 暴露逃逸命名空间，便于其他 native 模块访问 | [global_state.h](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/global_state.h) |

这种分层方式使“用户引导”“主界面展示”“游戏渲染容器”“外部 Jar 工具”四类入口相互独立，但共享 `FCLBridge`、`ConfigHolder`、`Controllers`、`FCLPath` 等底层能力。

```mermaid
flowchart TD
    App["FCLApp<br/>提供静态上下文与弱引用 Activity"] --> Splash["SplashActivity<br/>用户协议 → 权限 → 运行时检查"]
    Splash --> Eula["EulaFragment<br/>首次确认法律文档"]
    Splash --> Runtime["RuntimeFragment<br/>LWJGL / Cacio / Java / JNA"]
    Eula --> Splash
    Runtime --> Launcher["enterLauncher()<br/>初始化 Renderer / Java / Controllers / ConfigHolder"]
    Launcher --> Main["MainActivity<br/>ViewPager2 承载 8 个页面"]
    Main --> Game["JVMActivity<br/>游戏执行器"]
    Main --> Jar["JVMActivity<br/>Jar 执行器"]
    Main --> Shell["ShellActivity<br/>命令行内部入口"]
    Game --> Bridge["FCLBridge<br/>Java 与 libfcl.so 交互"]
    Bridge --> Native["libfcl.so<br/>dlopen libjli.so<br/>launchJVM"]
```

**图表来源** 
- [FCLApp.java:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L20-L40)
- [SplashActivity.kt:100-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L100-L190)
- [EulaFragment.java:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java#L100-L140)
- [RuntimeFragment.kt:60-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L60-L130)
- [MainActivity.kt:270-295](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L270-L295)
- [JVMActivity.java:100-360](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L360)
- [FCLBridge.java:100-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L220)
- [jre_launcher.c:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L160-L200)

**本节来源**
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)
- [SplashActivity.kt:1-303](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L303)
- [EulaFragment.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java#L1-L140)
- [RuntimeFragment.kt:1-289](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L289)
- [MainActivity.kt:1-1414](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L1-L1414)
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)
- [JVMActivity.java:1-578](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L1-L578)
- [ShellActivity.java:1-104](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/ShellActivity.java#L1-L104)
- [FCLBridge.java:1-462](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L462)
- [JarExecutorHelper.java:1-148](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/JarExecutorHelper.java#L1-L148)
- [JarExecutorMenu.java:1-298](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/JarExecutorMenu.java#L1-L298)
- [GameMenu.java:1085-1150](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GameMenu.java#L1085-L1150)
- [ConfigHolder.java:1-116](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L1-L116)
- [jre_launcher.c:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L1-L207)
- [global_state.h:1-11](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/global_state.h#L1-L11)

## 核心组件概览

### FCLApp：轻量 Application

`FCLApp` 继承 `Application`，并通过 `ActivityLifecycleCallbacks` 维护当前前台 Activity 的弱引用。它的关键设计点如下：

| 行为 | 实现要点 | 设计原因 |
|---|---|---|
| 提供全局上下文 | `getAppContext()` 返回 static `instance` | 在 `attachBaseContext` 中赋值，早于任意 `Activity` 或 `ContentProvider` |
| 提供前台 Activity | `getActivity()` 读取弱引用 | 避免 `Application` 强引用 Activity 导致内存泄漏 |
| 更新 currentActivity | 监听 `onActivityCreated`、`onActivityStarted` | 保证始终指向最新可见 Activity |
| 释放引用 | 在 `onActivityDestroyed` 清理相同实例 | 防止残留引用导致 Activity 无法回收 |
| 严格模式开关 | `enabledStrictMode()` 预留 Network/Disk/Lifecycle 检测 | 开发期辅助发现磁盘和网络主线程调用，目前默认未启用 |

其中 `WeakReference<Activity>` 是避免 Activity 泄漏的关键：即使后续某个地方调用 `FCLApp.getActivity()` 得到 null，也不会阻止原 Activity 被销毁。

**本节来源**
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)

### SplashActivity：引导流程

`SplashActivity` 是整个 Launcher 的引导中枢。它的引导顺序如下：

1. **用户协议优先**：若未接受法律文档，先替换为 `EulaFragment`。
2. **同意后才继续**：`EulaFragment` 同意时回调 `onLegalAgreementAccepted()`。
3. **首次提示存储用途**：`showStorageNotice()` 只显示一次说明，确认后记录偏好。
4. **授权弹窗与权限检查**：`checkPermission()` 决定是否跳转初始化或直接退出。
5. **初始化日志与路径**：`init()` 加载 `FCLPath`、启动日志、协程 IO 上执行 `initState()`。
6. **进入安装器或主界面**：如果全部组件就绪则调用 `enterLauncher()`，否则进入 `start()` 展示 `RuntimeFragment`。
7. **launcher 初始化**：`RendererManager.init()`、`JavaManager.init()`、`Controllers.init()`、兜底 `ConfigHolder.init()`，最后启动 `MainActivity` 并 finish。

值得注意的是，`enterLauncher()` 内的 `ConfigHolder.init()` 使用 `runCatching` 包裹异常，因此配置文件损坏时不会中断 Launcher 主流程，而是记录警告日志。

**本节来源**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [ConfigHolder.java:40-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L40-L80)

### MainActivity 与 UIManager：8 个纵向页面

`MainActivity` 是主界面 Activity，`UIManager` 负责用 `ViewPager2` 承载 8 个 UI 页面：

- `MainUI`
- `ManageUI`
- `DownloadUI`
- `ControllerUI`
- `MultiplayerUI`
- `SettingUI`
- `AccountUI`
- `VersionUI`

`UIManager` 的页面管理机制有几个重要特性：

| 机制 | 行为 |
|---|---|
| 页面数组 | `uiRegistry` 固定长度 8，按 position 保存 UI 实例 |
| 工厂列表 | `factories` 按 position 对应页面构造 lambda |
| 懒创建 | `getUI(position)` 空则新建并调用 `onCreate()` |
| 回收清空 | `onViewRecycled` 调用 `destroyUI(position)` 置空 |
| 视图绑定 | `onBindViewHolder` 先把 `contentView` 从旧 parent 解绑，再放入新容器 |
| 横向动画 | `onPageSelected` 对目标页淡入加向上平移 250 ms |
| 垂直切换 | `pager.orientation = VERTICAL`，禁止滑动手势，仅通过菜单切换 |
| 不保存位置 | `isSaveEnabled = false`，重建后从主页开始 |

这意味着页面没有“跨进程式”的状态持久化，更适合做页面级瞬时界面；而实际数据通常通过 ViewModel、`Profiles`、`Versions` 等独立存储恢复。

**本节来源**
- [MainActivity.kt:120-295](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L120-L295)
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)

### JVMActivity：游戏与 Jar 的统一容器

`JVMActivity` 同时服务于两类运行方式：

1. **游戏模式**：`MenuType.GAME`，通过 `GameMenu` 提供控制器设置、截图、放大镜等功能。
2. **Jar 执行程序模式**：`MenuType.JAR_EXECUTOR`，通过 `JarExecutorMenu` 提供日志窗口和 AWT 输入模拟。

它通过 `TextureView.SurfaceTextureListener` 拿到 `surfaceTexture`，构建 native `Surface`，再由 `FCLBridge.execute(surface, callback)` 触发游戏执行。`static fclBridge` 保证同一次 Activity 实例只对应一个原生游戏会话，避免重复 dlopen、重复 SDL 初始化及重复 JVM launch。

**本节来源**
- [JVMActivity.java:1-360](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L1-L360)
- [JarExecutorHelper.java:40-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/JarExecutorHelper.java#L40-L90)

### ShellActivity：命令行内部入口

`ShellActivity` 是一个简单但实用的内部工具：它以 Launcher 的 `FILES_DIR` 父目录为工作目录，提供日志窗口和可输入命令的编辑框，回车后交给 `ShellUtil` 处理，并支持 `clear` 清空日志。该入口适合调试、脚本导出或手工定位运行时文件。

**本节来源**
- [ShellActivity.java:1-104](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/ShellActivity.java#L1-L104)

### FCLBridge：Java 到原生桥

`FCLBridge` 承担以下职责：

- 静态加载 `libfcl.so` 与 `pojavexec_awt`；
- 暴露 `setenv`、`chdir`、`redirectStdio`、`dlopen`、`setLdLibraryPath` 等 native 能力；
- 通过 `execute(surface, callback)` 把 Surface、日志回调、线程和清理钩子交给 native；
- 向 `CallbackBridge` 注入自身与 Cleanroom 状态，以便原生侧回传事件；
- 统一屏幕到游戏的坐标换算、按钮事件、光标控制及强制分辨率参数。

对于崩溃处理，native 侧需要能调用 exit trap；而 Java 侧则在退出码非零时打开崩溃页面，然后主动结束本进程。

**本节来源**
- [FCLBridge.java:1-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L220)
- [GameMenu.java:1112-1120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GameMenu.java#L1112-L1120)
- [JarExecutorMenu.java:180-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/JarExecutorMenu.java#L180-L220)

## 架构总览

下图将 UI 生命周期、JVM 拉起路径和 native 依赖串起来：

```mermaid
graph TB
    subgraph "Android 应用进程"
        AppCtx["FCLApp<br/>Application 上下文"]
        Splash["SplashActivity"]
        Eula["EulaFragment"]
        Runtime["RuntimeFragment"]
        Main["MainActivity"]
        UIMgr["UIManager<br/>8 页 ViewPager2"]
        JVM["JVMActivity<br/>TextureView 渲染容器"]
        MenuGame["GameMenu"]
        MenuJar["JarExecutorMenu"]
        Bridge["FCLBridge"]
        ShActivity["ShellActivity"]
    end

    subgraph "Native 模块"
        LibFCL["libfcl.so"]
        LibJLI["libjli.so"]
        LaunchFn["launchJVM(String[] args)"]
    end

    AppCtx --> Splash
    Splash --> Eula
    Splash --> Runtime
    Splash --> Main
    Main --> UIMgr
    Main --> JVM
    JVM --> Bridge
    JVM --> MenuGame
    JVM --> MenuJar
    Bridge --> LibFCL
    LibFCL --> LibJLI
    LibJLI --> LaunchFn
```

**图表来源**
- [FCLApp.java:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L20-L40)
- [SplashActivity.kt:100-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L100-L200)
- [UIManager.kt:20-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L20-L90)
- [JVMActivity.java:100-360](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L360)
- [FCLBridge.java:100-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L220)
- [jre_launcher.c:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L160-L200)

## 详细组件分析

### Splash→Launcher 时序

```mermaid
sequenceDiagram
    participant System as "Android 系统"
    participant App as "FCLApp"
    participant Splash as "SplashActivity"
    participant Eula as "EulaFragment"
    participant Runtime as "RuntimeFragment"
    participant Render as "RendererManager"
    participant Java as "JavaManager"
    participant Ctrl as "Controllers"
    participant Cfg as "ConfigHolder"
    participant Main as "MainActivity"

    System->>App: onCreate
    App-->>App: 注册 ActivityLifecycleCallbacks
    System->>Splash: onCreate
    Splash->>Splash: 加载背景、SharedPreferences
    alt 未接受法律协议
        Splash->>Eula: replace fragment
        Eula->>Eula: 异步加载协议文档
        Eula->>Splash: onLegalAgreementAccepted()
    else 已接受协议
        Splash->>Splash: showStorageNotice()
    end
    Splash->>Splash: checkPermission()
    alt 无权限
        Splash-->>Splash: 请求授权或退出
    else 有权限
        Splash->>Splash: init() 加载路径与日志
        Splash->>Splash: initState() 检查运行时组件
        alt 所有组件已就绪
            Splash->>Render: init(this)
            Splash->>Java: init()
            Splash->>Ctrl: init()
            Splash->>Cfg: init()
            Splash->>Main: startActivity(MainActivity)
            Splash->>Splash: finish()
        else 存在缺失
            Splash->>Runtime: replace fragment
            Runtime->>Runtime: 解压 LWJGL / Cacio / Java / JNA
            Runtime->>Splash: enterLauncher()
        end
    end
```

**图表来源**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [EulaFragment.java:60-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java#L60-L140)
- [RuntimeFragment.kt:60-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L60-L130)
- [ConfigHolder.java:40-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L40-L80)

### Activity 与 Fragment 生命周期绑定

`SplashActivity` 作为宿主，负责：

- 选择是否插入 `EulaFragment`；
- 在同意协议后移除该 Fragment；
- 在运行时检查阶段替换为 `RuntimeFragment`；
- 完成初始化后用 `commitAllowingStateLoss()` 启动下一个 Fragment 或转场。

`EulaFragment` 的生命周期只覆盖法律文档查看：其内容在后台线程加载，加载完成后再切回 UI 线程更新界面；点击“不同意”直接结束宿主的当前事务。

`RuntimeFragment` 在 `onCreateView` 中启动 IO 协程进行初始化，并在完成后判断是否可以直接进入 Launcher。它的页面状态（比如正在下载的进度）主要通过 UI 控件体现，而不是依赖 View 模型持久化。

```mermaid
stateDiagram-v2
    [*] --> SplashOnCreate
    SplashOnCreate : "SplashActivity.onCreate()"
    SplashOnCreate --> EulaFragment : "未接受法律协议"
    SplashOnCreate --> PermissionCheck : "已接受法律协议"
    EulaFragment --> SplashOnCreate : "拒绝协议，finish()"
    EulaFragment --> PermissionCheck : "同意协议，onLegalAgreementAccepted()"
    PermissionCheck --> InitPaths : "拥有存储权限"
    PermissionCheck --> [*] : "拒绝权限，finish()"
    InitPaths --> RuntimeFragment : "组件缺失"
    InitPaths --> MainActivity : "组件完整"
    RuntimeFragment --> MainActivity : "enterLauncher()"
    MainActivity --> [*]
```

**图表来源**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Fcl/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [EulaFragment.java:60-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Fcl/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java#L60-L140)
- [RuntimeFragment.kt:60-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Fcl/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L60-L130)

### MainActivity 页面布局与销毁策略

```mermaid
classDiagram
    class MainActivity {
        -String modpackHandled
        +UIManager uiManager
        +onCreate(savedInstanceState)
        +onPause()
        +onResume()
        +onDestroy()
    }

    class UIManager {
        -FCLCommonUI[] uiRegistry
        -List factories
        +int currentUI
        +init()
        +getUI(int position) FCLCommonUI
        +destroyUI(int position)
        +switchUI(FCLCommonUI)
        +onPause()
        +onResume()
    }

    class ViewPager2 {
        +orientation
        +isUserInputEnabled
        +isSaveEnabled
        +offscreenPageLimit
    }

    class MainUI
    class ManageUI
    class DownloadUI
    class ControllerUI
    class MultiplayerUI
    class SettingUI
    class AccountUI
    class VersionUI

    MainActivity --> UIManager : "创建与管理"
    UIManager --> ViewPager2 : "承载页面"
    UIManager --> MainUI : "position 0"
    UIManager --> ManageUI : "position 1"
    UIManager --> DownloadUI : "position 2"
    UIManager --> ControllerUI : "position 3"
    UIManager --> MultiplayerUI : "position 4"
    UIManager --> SettingUI : "position 5"
    UIManager --> AccountUI : "position 6"
    UIManager --> VersionUI : "position 7"
```

**图表来源**
- [MainActivity.kt:270-295](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L270-L295)
- [UIManager.kt:20-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L20-L190)

页面回收与状态管理的核心规则是：

- `onCreate` 中创建 `UIManager`，并把 `pager.adapter` 设置为内部 `UIAdapter`；
- `onBindViewHolder` 才真正通过 `getUI(position).contentView` 构造并挂载页面；
- `onViewRecycled` 把该 position 的 UI 引用置空；
- 下一次进入时会再次走工厂创建与 `onCreate()`。

因此，把大量昂贵对象保存在 UI 实例中并不安全，而应放在 ViewModel 或 `Profiles`、`Versions` 等生命周期更稳定的数据结构中。

**本节来源**
- [UIManager.kt:60-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L60-L190)
- [MainActivity.kt:270-295](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L270-L295)

### JVMActivity 与 TextureView 驱动

JVM 启动的关键时机在 `onSurfaceTextureAvailable`：

```mermaid
flowchart TD
    Start(["onSurfaceTextureAvailable"]) --> CheckRunning{"isRunning?"}
    CheckRunning -->|是| ReuseSurface["复用 SurfaceTexture<br/>同步窗口尺寸<br/>推送 window 事件"]
    CheckRunning -->|否| FirstInit["首次启动流程"]
    FirstInit --> ResolveSize["resolveWindowSize<br/>根据 menuType 决定宽高"]
    ResolveSize --> SetBuffer["defaultBufferSize(width, height)"]
    SetBuffer --> PrepareSDL["SdlBridge.prepareSurface"]
    PrepareSDL --> Execute["fclBridge.execute(nativeSurface, callback)"]
    Execute --> PushWindow["pushEventWindow(width, height)"]
    PushWindow --> Running["isRunning = true"]
    Running --> Update["onSurfaceTextureUpdated<br/>捕获放大镜画面并转发图形输出"]
    ReuseSurface --> Update
    Update --> Destroyed["onSurfaceTextureDestroyed<br/>通知 surface 已销毁"]
```

**图表来源**
- [JVMActivity.java:314-380](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L314-L380)
- [FCLBridge.java:170-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L170-L220)

需要注意三个容易出问题的细节：

1. `nativeSurface` 来自 `new Surface(surfaceTexture)`，因此必须确保 `surfaceTexture` 非空。
2. 第一次 `execute` 成功后把 `isRunning` 置为 true，第二次收到 `onSurfaceTextureAvailable` 表示 surface 重建，不再重新执行。
3. `onSurfaceTextureDestroyed` 会把 `setSurfaceDestroyed(true)`，这是游戏侧判断渲染资源失效的依据。

**本节来源**
- [JVMActivity.java:300-380](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L300-L380)
- [FCLBridge.java:160-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L160-L220)

### Java 到 JVM 的同进程执行流程

`FCLBridge` 的静态初始化块会加载 `libfcl.so` 与 `pojavexec_awt`。游戏实际的 Java 执行入口位于 native 侧：

```mermaid
sequenceDiagram
    participant Java as "FCLBridge.java"
    participant JNI as "libfcl.so"
    participant NS as "Android 命名空间"
    participant JRE as "OpenJDK JLI"
    participant Callback as "CallbackBridge"

    Java->>JNI: setenv(chdir/环境变量)
    Java->>JNI: chdir(gameDir)
    Java->>JNI: redirectStdio(logPath)
    Java->>JNI: dlopen(libjli.so)
    JNI->>NS: 获取应用 escape 命名空间
    NS-->>JNI: android_namespace_t* app_escapeNs
    JNI->>JRE: JLI_Launch(args...)
    Note over JRE: 在同一 Dalvik/ART 进程内建立第二个 JVM 上下文
    JRE->>Callback: 回传日志、鼠标键盘、窗口大小
    Callback->>Java: pushEventPointer / pushEventMouseButton
    Java->>JNI: execute(surface, callback) 持续分发事件
```

**图表来源**
- [FCLBridge.java:100-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L220)
- [jre_launcher.c:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L120-L200)
- [global_state.h:1-11](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/global_state.h#L1-L11)

### JVM 同进程拉起机制

关键结论是：**这不是传统的 fork OS 子进程。**

`jre_launcher.c` 中的 `launchJVM` 直接调用：

1. `dlopen("libjli.so", RTLD_LAZY | RTLD_GLOBAL)`；
2. `dlsym` 找到 `JLI_Launch`；
3. 传入 launcher 名称、full version、dot version 和游戏参数；
4. 进入 OpenJDK 标准启动路径。

由于 `libfcl.so` 是由 `FCLBridge` 静态 `System.loadLibrary("fcl")` 载入的，它与游戏 JVM 运行环境在同一个 Android 应用进程、同一个 VM 进程中。因此：

- 崩溃信号由原生侧拦截后写入管道，并终止 launcher 所在进程；
- Java 层的 `GameMenu.onExit` 与 `JarExecutorMenu.onExit` 在退出码非零时调用崩溃展示接口，然后 `killProcess(myPid())` 结束当前进程；
- Launcher 进程的崩溃会被 Android 以 `:crash` 形式上报，从而让崩溃报告独立于游戏日志。

同时，`global_state.h` 暴露逃逸命名空间指针，用于 Vulkan loader、EGL 桥等模块在自定义命名空间环境中定位库，这进一步说明 launch 过程处于 Android 链接器命名空间体系内，而非独立的 OS 进程沙箱。

**本节来源**
- [jre_launcher.c:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L120-L200)
- [global_state.h:1-11](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/global_state.h#L1-L11)
- [FCLBridge.java:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L140)
- [GameMenu.java:1112-1120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GameMenu.java#L1112-L1120)
- [JarExecutorMenu.java:190-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/JarExecutorMenu.java#L190-L220)

### ConfigHolder.isInit() 兜底与杀进程后的快速路径

`ConfigHolder` 是一个典型的懒加载单例：

| 成员 | 含义 |
|---|---|
| `CONFIG_PATH` | `files_dir/config.json` |
| `configInstance` | 序列化后的 `Config` 对象 |
| `newlyCreated` | 标记是否因文件不存在而新建配置 |
| `isInit()` | 判断 `configInstance != null` |
| `config()` | 为空时抛出异常 |
| `init()` | 幂等加载、注册监听、调用 `Settings.init()` |

在 `SplashActivity.enterLauncher()` 中，`ConfigHolder.init()` 被 `runCatching` 保护。这说明 Launcher 希望在尽量不崩溃的前提下进入 `MainActivity`。

更关键的兜底位于 `MainActivity.onCreate()`：若法律协议尚未被确认，它会先跳转到 `SplashActivity`，再 `finish()`。因此当系统杀死 Launcher 主进程后重启，可能出现两种情况：

- `ConfigHolder.configInstance` 仍为 null，`MainActivity` 已因 `isAccepted(this)` 检查而重新回到 `SplashActivity`；
- 用户已通过协议且 `MainActivity` 由系统直接恢复，此时 `SplashActivity` 可能被跳过，直接进入 `MainActivity`，再由 UI 管理器重新创建 8 个页面。

这一路径意味着，任何假设“一定经过 `SplashActivity`”的代码都应改为用 `ConfigHolder.isInit()`、`LegalAgreement.isAccepted()` 等确定性接口来判断。

**本节来源**
- [ConfigHolder.java:20-116](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L20-L116)
- [SplashActivity.kt:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L160-L200)
- [MainActivity.kt:120-175](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L120-L175)

## 依赖关系分析

```mermaid
graph LR
    App["FCLApp"] --> Splash["SplashActivity"]
    Splash --> Eula["EulaFragment"]
    Splash --> Runtime["RuntimeFragment"]
    Splash --> Main["MainActivity"]
    Main --> UIMgr["UIManager"]
    Main --> JVM["JVMActivity"]
    JVM --> FCLBridge["FCLBridge"]
    JVM --> GameMenu["GameMenu"]
    JVM --> JarMenu["JarExecutorMenu"]
    FCLBridge --> JRELaunch["jre_launcher.c<br/>launchJVM"]
    JRELaunch --> JLI["libjli.so"]
    FCLBridge --> Callback["CallbackBridge"]
    UIMgr --> Pages["Main / Manage / Download / Controller / Multiplayer / Setting / Account / Version"]
```

**图表来源**
- [FCLApp.java:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L20-L40)
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [UIManager.kt:20-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L20-L90)
- [JVMActivity.java:100-360](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L360)
- [FCLBridge.java:100-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L220)
- [jre_launcher.c:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L160-L200)

依赖耦合方面，`SplashActivity` 对 `ConfigHolder`、`Controllers`、`JavaManager`、`RendererManager` 的直接调用是最重的启动耦合，但它只在引导流程中短暂出现。相比之下，`UIManager` 对 8 个页面的耦合是纯构造函数型，易于扩展新增页面，也更容易因 `UIAdapter.getItemViewType` 与 position 映射出错而产生 bug。`JVMActivity` 对 `FCLBridge` 与两个 Menu 的耦合则集中在运行时生命周期，属于合理的高频耦合。

**本节来源**
- [SplashActivity.kt:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L160-L200)
- [UIManager.kt:90-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L90-L170)
- [JVMActivity.java:100-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L160)

## 性能与生命周期注意事项

### FCLApp 的弱引用策略

`currentActivity` 始终使用 `WeakReference`，并在 `onActivityDestroyed` 中比对活动实例后清空。这样可以避免 Application 持有前台 Activity 的强引用。若在业务代码中频繁缓存 `FCLApp.getAppContext()` 或 `getCurrentActivity()` 结果，也应在适当时机判断是否为 null，而不是盲目调用。

### SplashScreen 的协程与状态丢失

`SplashActivity.init()` 的 `lifecycleScope` 任务可能因为 Activity 退到后台而在 `onSaveInstanceState` 之后恢复，因此 `start()` 使用了 `commitAllowingStateLoss()`。这降低了因配置变更导致的崩溃概率，但也意味着不应把重要业务状态放进 Activity 事务中。

### UIManager 页面的临时性

- `offscreenPageLimit = OFFSCREEN_PAGE_LIMIT_DEFAULT`，相邻页面可能被销毁；
- `onViewRecycled` 清除 UI 实例引用；
- `isSaveEnabled = false`；
- 视图在 bind 前先解绑旧 parent，以避免 `child already has a parent` 冲突。

这些设计使 UI 实例成为轻量瞬态对象，但不适合作为数据缓存层。

### JVM 表面生命周期

`JVMActivity` 对 `TextureView` 的处理遵循：

- 仅在第一次 `onSurfaceTextureAvailable` 发起 `execute`；
- surface 重建时复用逻辑，不重复执行；
- `onSurfaceTextureUpdated` 控制初始几次图形输出回调；
- `onSurfaceTextureDestroyed` 向桥层发送销毁标记；
- 强制分辨率场景下通过布局回调重新计算 letterbox。

## 常见问题排查

### TextureView 未初始化导致崩溃

**现象**  
进入 `JVMActivity` 后很快崩溃，日志中出现表面相关空引用或宽度高度为 0。

**原因分析**  
`onSurfaceTextureAvailable` 在 `textureView.setSurfaceTextureListener(this)` 之前不会被回调，但若布局尚未绘制完成就依赖窗口尺寸，`resolveWindowSize` 可能得到 0。

**排查建议**

| 检查项 | 方法 |
|---|---|
| `textureView` 是否成功 `findViewById` | 观察 `JVMActivity` 布局中是否存在 `R.id.texture_view` |
| 宽度或高度为 0 | 检查 `onSurfaceTextureSizeChanged` 和布局全局变化回调 |
| 强制分辨率布局是否生效 | 确认 `FCLBridge.FORCE_RESOLUTION`、`FORCE_RESOLUTION_WIDTH`、`FORCE_RESOLUTION_HEIGHT` |
| 窗口尺寸是否正确传给游戏 | 检查 `pushEventWindow`、`windowWidth`、`windowHeight` |

**本节来源**
- [JVMActivity.java:110-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L110-L160)
- [JVMActivity.java:210-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L210-L260)
- [JVMActivity.java:314-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L314-L365)

### onSurfaceTextureAvailable 未回调

**现象**  
`JVMActivity` 已创建但日志中没有 “surface ready, start jvm now!”。

**原因分析**  
可能是 `textureView` 被隐藏、被另一个 View 遮挡、窗口尺寸为零，或者 SurfaceTexture 已被上层销毁后重建失败。

**排查建议**

| 步骤 | 判断 |
|---|---|
| 先看 `onCreate` 是否设置了 `setSurfaceTextureListener` | 若未设置，永远不回调 |
| 再看 `onSurfaceTextureUpdated` 是否被调用 | 若仍未回调，说明 Surface 未提交 |
| 检查是否过早调用 destroy | `onSurfaceTextureDestroyed` 会把 `setSurfaceDestroyed(true)` |
| 检查 surface 重建分支 | 已在 `isRunning == true` 时跳过 execute，只做尺寸同步 |

**本节来源**
- [JVMActivity.java:100-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L160)
- [JVMActivity.java:314-400](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L314-L400)

### currentActivity 为空

**现象**  
调用 `FCLApp.getActivity()` 返回 null，或日志出现 “FCLApp is not initialized”。

**原因分析**

| 条件 | 可能原因 |
|---|---|
| 返回 null | `currentActivity` 未更新，或对应 Activity 已 destroy 但未及时清空 |
| 抛出 “not initialized” | `getAppContext()` 在 `attachBaseContext` 之前被调用 |
| 一直为空 | 应用进程刚被系统重建，尚未进入任何 Activity |

**排查建议**

1. 确认 `FCLApp` 已被 Manifest 声明并优先加载。
2. 确认至少有一个 Activity 已触发 `onActivityCreated` 或 `onActivityStarted`。
3. 不要直接对 `getActivity()` 结果进行强引用，应先判空。
4. 在崩溃上报中附加当时是否有前台 Activity 的信息。

**本节来源**
- [FCLApp.java:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L20-L40)
- [FCLApp.java:70-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L70-L103)

### 强杀进程后跳过 Splash 直接进入 MainActivity

**现象**  
下次打开应用没有走协议页，或 `splash→launcher` 时序不完整。

**原因分析**  
系统杀死主进程后重启，Android 可以恢复上一次显示的 Activity，`MainActivity` 可能不经 `SplashActivity`。不过 `MainActivity.onCreate()` 中会检查 `LegalAgreement.isAccepted(this)`，不满足时仍然会回到 `SplashActivity`。真正的风险在于依赖 `SplashActivity` 完成的某些初始化若未完成，主界面可能读到未初始化状态。

**排查建议**

| 检查 | 建议 |
|---|---|
| `ConfigHolder.isInit()` | 用 `isInit()` 而不是假设已完成 |
| `LegalAgreement.isAccepted()` | 以协议状态为跳转依据 |
| UI 页面无数据 | 区分“UI 实例重建”和“数据未加载” |
| 崩溃报告 | 同时收集 Crash Activity 日志路径与进程类型 |

**本节来源**
- [MainActivity.kt:120-175](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L120-L175)
- [ConfigHolder.java:40-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L40-L80)

### 游戏与 Jar 执行器的崩溃差异

两者都会把非零退出码交给崩溃展示组件，并随后结束本进程。区别在于：

- 游戏菜单还处理全屏、控制器、截图、强制分辨率、SDL 焦点等相关逻辑；
- Jar 执行器菜单更偏向 AWT 兼容与日志输出，适合普通工具；
- 两者的 `onExit` 都会在展示崩溃信息后调用 `killProcess(myPid())`，所以崩溃报告通常属于 Launcher 进程本身。

**本节来源**
- [GameMenu.java:1112-1120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GameMenu.java#L1112-L1120)
- [JarExecutorMenu.java:190-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/JarExecutorMenu.java#L190-L220)

## 结论

FoldCraft Launcher 的启动系统在“引导—主界面—执行容器—原生 JVM”这条链路上保持了较清晰的职责划分：

- `FCLApp` 只负责最小化的 Application 上下文和弱引用 Activity 跟踪；
- `SplashActivity` 用协议、权限、运行时检查三阶守卫确保后续流程具备必要能力；
- `MainActivity` + `UIManager` 以轻量、可回收的方式承载 8 个纵向页面；
- `JVMActivity` 统一对外暴露 `TextureView` 驱动的游戏与 Jar 执行容器；
- `FCLBridge` + `libfcl.so` + `launchJVM` 让游戏 JVM 在 Android 主进程内通过 `dlopen libjli.so` 启动，从而实现游戏崩溃与 Launcher 崩溃在同一进程上下文中统一上报。

在实际排错时，应优先确认：Surface 是否可用、`onSurfaceTextureAvailable` 是否到达、`currentActivity` 是否为空、以及强杀后 `ConfigHolder.isInit()` 和协议是否满足。只要沿着这几条确定性校验线检查，就能较快定位是 UI 生命周期、Surface 生命周期，还是 JVM native 启动链的问题。