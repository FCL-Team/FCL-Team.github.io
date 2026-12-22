---
title: "Core Module Technical Design"
sidebar_label: "Core Module Technical Design"
---

# Core Module Technical Design

<cite>

**Files referenced in this document**   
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

## Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Key Modules in Detail](#key-modules-in-detail)
6. [Dependencies and Reference Relationships](#dependencies-and-reference-relationships)
7. [Performance and Concurrency Highlights](#performance-and-concurrency-highlights)
8. [Common Troubleshooting Guide](#common-troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction

This chapter serves as the umbrella page of the "Core Module Technical Design" of FoldCraftLauncher (hereinafter FCL), consolidating the 12 lateral topics of the source reading reports into a unified view: from application startup, JVM lifecycle and launch orchestration, to the task system, event bus, version and mod management, authentication and download, the component library, the UI and floating control layer, and the new com.mio infrastructure layer. Readers can first read this chapter to build an overall mental model, then dive into individual modules in each section; the end of each section links to its detailed source reading document.

The core idea of FCL is to port HMCL's task/event/game/mod model to Android, while embedding Pojav's JVM launch backend into the current process and using SDL3 as the rendering carrier for version 26.3+; the upper UI adopts a dual-stack coexistence mode of ViewPager2 paging plus an independent overlay temporary page stack, supplemented by the DataStore/Room/StateFlow system of the new com.mio Kotlin code layer.

**Section sources**
- [README.md:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md#L1-L51)

## Project Structure

The FCL module has formed multiple root packages under `FCL/src/main/java` through historical evolution, with the following responsibility boundaries:

```mermaid
graph TB
    A["FCLApp / SplashActivity / MainActivity"] --> B["fcl ui package UIManager<br/>ViewPager2 eight pages"]
    A --> C["game and setting packages<br/>LauncherHelper / FCLGameRepository / ConfigHolder"]
    C --> D["fclcore trio<br/>task event launch"]
    D --> E["fclcore game and mod"]
    D --> F["fclcore auth and download"]
    C --> G["com.tungsten.fclauncher<br/>FCLauncher / FCLBridge / VMLauncher"]
    G --> H["org.libsdl.app SDL3 binding"]
    G --> I["org.lwjgl glfw CallbackBridge"]
    A --> J["fcllibrary component library"]
    A --> K["com.mio new code layer<br/>plugin / manager / data / ui / util"]
    K --> L["com.tungsten fcl control<br/>GameMenu floating controls"]
```

**Diagram sources** 
- [08-fcl-activity-game-setting.md:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L45)
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)
- [06-fcl-ui.md:1-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L53)
- [09-com-mio.md:1-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L90)
- [07-fcl-control.md:1-56](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md#L1-L56)

The module layering can be reverse-engineered from the launch chain: `FCLApp` → `SplashActivity` → `RuntimeFragment` → `MainActivity` → `UIManager` (8 main pages) + the temporary pages; after tapping launch, `Versions.launch()` enters `fclcore/task & launch` orchestration, and finally `fclauncher/FCLauncher` starts OpenJDK inside the Android process, with SDL/GLFW responsible for input and output bridging.

**Section sources**
- [README.md:18-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md#L18-L51)

## Core Components

The table below summarizes the positioning, key classes, important interfaces and main callers of the 12 core modules, serving as a navigation index for the detailed descriptions that follow.

| Module | Positioning | Key classes | Important interfaces | Main callers |
|---|---|---|---|---|
| Launch system and JVM lifecycle | Entry activities and the game/Jar executor host | `FCLApp`, `SplashActivity`, `RuntimeFragment`, `MainActivity`, `JVMActivity`, `JarExecutorHelper` | `MenuCallback`, `FCLBridgeCallback` | `Settings`, `LauncherHelper`, `SdlBridge` |
| fclauncher | JVM launch and JNI bridge | `FCLauncher`, `FCLConfig`, `Architecture`, `FCLPath` | `launchMinecraft`/`launchJarExecutor`/`launchAPIInstaller` | `DefaultLauncher`, `JarExecutorLauncher` |
| fclcore task & event | Asynchronous DAG tasks and a lightweight synchronous event bus | `Task`, `AsyncTaskExecutor`, `FetchTask`, `EventBus`, `EventManager` | `Runnable`, `TaskListener`, `Event`, `Result` | `LauncherHelper`, `TaskDialog`, `DefaultGameRepository` |
| fclcore game | Version model and repository | `Version`, `Arguments`, `DownloadInfo`, `DefaultGameRepository`, `FCLGameRepository` | `GameRepository`, `VersionProvider`, `Argument` | `LauncherHelper`, `ModManager`, `Lwjgl3ifyPatcher` |
| fclcore mod | Mod and modpack parsing and installation | `ModManager`, `LocalModFile`, `Curse*`, `Modrinth*`, `ModpackConfiguration` | `ModpackProvider`, `LocalModReader` | `ManageUI`, `ModListPage`, `ModpackInstaller` |
| fclcore auth | Account authentication | `Account`, `OAuthAccount`, `YggdrasilAccount`, `MicrosoftAccount`, `OfflineAccount`, `AuthlibInjectorServer` | `AccountFactory`, `CharacterSelector`, `ProgressCallback` | `CreateAccountDialog`, `Accounts` |
| fclcore download | Mirrors / version lists / resume verification | `ComponentVersionList`, `ComponentRemoteVersion`, `DownloadProvider`, `DownloadProviderWrapper`, `AutoDownloadProvider` | `InstallTask`, `ComponentVersionList.refreshAsync` | `DownloadUI`, `ManageUI` |
| fclibrary | Common components and page base classes | `FCLBase`, `FCLPage`, `ThemeEngine`, `FileBrowserActivity`, `CrashReportActivity` | `FCLCommonUI`, `FCLMultiPageUI` | All UI pages |
| fcl control | In-game floating control system | `GameMenu`, `Controllers`, `ViewManager`, `TouchPad`, `ControlDirection` | `Controller`, `ControlViewGroup`, `ButtonEventData` | `JVMActivity`, `FCLBridge` |
| UI layer | Main interface and download panel | `UIManager`, `DownloadUI`, `TaskDialog`, `FCLMultiPageUI` | `FCLCommonUI`, `FCLPage` | `MainActivity`, `ManageUI`, `VersionUI` |
| com.mio | New Kotlin infrastructure | `PluginManager`, `RendererManager`, `FavoriteManager`, `DownloadManager`, `SkinViewer`, `TouchController` | `AbstractPlugin`, `Renderer`, `PluginApp` | A large number of Java-side calls |

**Section sources**
- [01-fclcore-task-event-launch.md:1-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L106)
- [04-fclcore-auth-download.md:1-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L1-L118)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)
- [07-fcl-control.md:1-56](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md#L1-L56)
- [08-fcl-activity-game-setting.md:1-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L77)
- [09-com-mio.md:1-117](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L117)
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)

## Architecture Overview

The diagram below gives the main chain from the user tapping launch to the frame appearing, marking the core modules and confirmation points involved.

```mermaid
sequenceDiagram
    participant User as "User"
    participant UI as "VersionUI / UIManager"
    participant VH as "launcher LauncherHelper"
    participant Task as "fclcore Task chain"
    participant Repo as "FCLGameRepository"
    participant DL as "download DownloadProvider"
    participant Auth as "auth Account"
    participant Launch as "fclauncher FCLauncher"
    participant Bridge as "FCLBridge / VMLauncher"
    participant Game as "game JVM"

    User->>UI: tap launch
    UI->>VH: Versions.launch()
    VH->>Task: MaintainTask six-stage chain
    Task-->>VH: maintenance complete
    VH->>Repo: getLaunchOptions()
    Repo-->>VH: LaunchOptions
    VH->>DL: integrity check / MioLibPatcher extraction
    DL-->>VH: check passed
    VH->>Auth: logIn()
    Auth-->>VH: AuthInfo or exception
    VH->>VH: five manual confirmation points
    VH->>Launch: launchMinecraft(config)
    Launch->>Bridge: execute(surface, callback)
    Bridge->>Game: same-process dlopen jli/jvm launch
    Game-->>User: SDL/GLFW rendered frame
```

**Diagram sources** 
- [08-fcl-activity-game-setting.md:25-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L25-L45)
- [01-fclcore-task-event-launch.md:78-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L78-L106)
- [10-fclauncher-sdl.md:45-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L45-L68)

## Key Modules in Detail

### Launch System and JVM Lifecycle

**Positioning**: `FCLApp` is a lightweight `Application` that only tracks `currentActivity` with a `WeakReference`; the real initialization happens in `SplashActivity` and `MainActivity`, and the latter has `ConfigHolder.isInit()` as a fallback to handle the case where the process is force-killed without going through Splash. `SplashActivity` completes the license agreement check, storage permission, runtime readiness detection and extraction in turn, and finally runs an IO coroutine that sequentially calls `RendererManager.init`, `JavaManager.init`, `Controllers.init` and `ConfigHolder.init`, then jumps to `MainActivity`.

`MainActivity` assembles the vertical `ViewPager2` and `UIManager`, registers the back key policy, and exposes `launchVersion` — which first checks `Controllers.isInitialized()`, then wraps `QuarkPromo.interceptLaunch`, refreshes the screen size, builds the arguments and finally calls `Versions.launch()`.

`JVMActivity` is the shared host of the game and the Jar executor: `fclBridge.execute(nativeSurface, menu.getCallbackBridge())` is called for the first time only in `onSurfaceTextureAvailable`, and afterwards the Surface revival path rebinds through `setSurfaceTexture + setupBridgeWindow`; it also handles soft keyboard shifting up, SDL initialization, the `setRequestedOrientation` landscape lock and volume key drawer toggling, and cleans up Terracotta, input state, SDL and TTS in `onDestroy`. Crashes are judged by `GameMenu.onExit` checking `exitCode != 0`, which jumps to the separate-process `JVMCrashActivity` and calls `Process.killProcess(myPid())`. The Jar executor uses `JarExecutorHelper.start` to infer the required Java version and generate the Cacio command line, and after fixing the GL4ES renderer it is also launched through `JVMActivity.setFCLBridge(..., MenuType.JAR_EXECUTOR)`.

**Call relationships**
- `SplashActivity.initState` → `RuntimeUtils.*` probing/extraction → `enterLauncher()`
- `MainActivity.launchVersion` → `LauncherHelper` → `Versions.launch()`
- `JVMActivity.onSurfaceTextureAvailable` → `FCLBridge.execute` → the native side `VMLauncher`

**Section sources**
- [08-fcl-activity-game-setting.md:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L45)
- [README.md:18-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md#L18-L30)

### Launch Orchestration fclauncher

**Positioning**: `fclauncher` is the JVM launch backend ported from Pojav, and in this round it has been simplified to the single class `FCLauncher`. It receives `FCLConfig.context/logDir/javaPath/workingDir/renderer/args`, hands the complete java command line to `launchProcess`, and `execute()` redirects logs, sets up the window, dlopens the dependencies and finally calls `com.oracle.dalvik.VMLauncher.launchJVM(args)` — starting OpenJDK inside the same Android process.

Key engineering details:
- `Architecture.archAsStringAndroid` produces ABIs such as `arm64-v8a`, used to assemble the LWJGL natives path.
- `FCLPath.loadPaths` uniformly creates `java/jre{8,17,21,25}`, `jna`, `lwjgl`, `caciocavallo(17)` and `MOD_RUNTIME_DIR` under `RUNTIME_DIR`, and exports three jar paths.
- Inside the launch thread, `addCommonEnv` → `addModLoaderEnv` → `addRendererEnv` → `addCustomEnv` are called in order (each writing into the process environ), followed by `setUpJavaRuntime`: read the JRE `release` to obtain `OS_ARCH` and locate `lib/<arch>`, dlopen `libjli→libjvm` and their `verify/java/net/nio/awt/fontmanager`, recursively `locateLibs` to load all `.so` files in the directory, then `setupGraphicAndSoundEngine` loads openal and the plugin renderer's `DLOPEN` entries, and writes the `<R` device rendering handle into the `RENDERER_HANDLE` env.
- The `LD_LIBRARY_PATH` assembly order includes the JRE lib/jli/jvm server/client, `jna`, the plugin renderer path, `NativeLibPlugin.getPaths`, `MOD_RUNTIME_DIR`, `/system|vendor lib64` and `LWJGL_DIR/<version>/natives/<abi>`; `${natives_directory}` is forcibly replaced.
- Environment variable highlights: `DALVIK_JAVAVM`, `DALVIK_APPLICATION` (hexadecimal pointer), `ALSOFT_DRIVERS=opensl`, `MOD_ANDROID_RUNTIME`, `XDG_DATA_HOME` (lwjgl3ify instance fallback), and the user-defined environment under the `env` key with one KEY=VALUE per line.
- The JNI bridge `FCLBridge` loads `libfcl` and `pojavexec_awt`, providing capabilities such as `redirectStdio/chdir/setenv/dlopen/setLdLibraryPath/setupExitTrap/initializeHooks/getJavaVMPointer/renderAWTScreenFrame/nativeSendData`, and keeps X11-style event constants for the AWT pipeline.
- Keycode system: `FCLKeycodes` (Linux evdev), `LwjglGlfwKeycode` (GLFW 3.4), `EfficientAndroidLWJGLKeycode` (binary search Android→GLFW), `AndroidKeycodeMap`/`LwjglKeycodeMap`, `GamepadKeycodeMap`, `MinecraftKeyBindingMapper`, and `AWTInputEvent`. Note that the duplicated `KEY_3` added in `LwjglKeycodeMap` is harmless but easy to trip over, and the array must be sorted for binarySearch.

**SDL embedding rework**: `org/libsdl/app` has 13 files in total, all based on SDL3 (the 3.4.12 android-project template). The biggest change is that `SDLActivity` is no longer an Activity: `onCreate` throws an exception directly, `main()/SDLMain` are commented out, and `SdlBridge.externalInitialize` injects mSingleton/mLayout and SDLSurface instead, so that SDL is embedded as a library serving the SDL rendering backend of Minecraft 26.3+. Customization differences include: JNI touch points guarded by `SdlEnabled()`, the newly added `SdlImeController` with Chinese comments (unified GAME/LAUNCHER/BACK IME management, a 300ms delay to suppress stubborn input methods, HEIGHT_PADDING=15), the static `messageboxShowMessageBox` popping a MaterialAlertDialog with CountDownLatch blocking when not in SDLActivity, the whole `SDLSurface.onTouch` commented out and handed over to the control package, fullscreen logic and HID polling related fragments commented out, and NPE fallbacks covering SDL issue #13306.

`org/lwjgl/glfw/CallbackBridge` (495 lines) is the Java side of the GLFW input bridge: it statically loads `pojavexec`, creates the direct gamepad shared buffers, declares a set of `@CriticalNative` upstream events written into the input queue, and provides the JVM→Java reverse callback entry; in `sendKeycode` there is an alignment patch that uses KeyCharacterMap to send char/charMods when a keydown has no character.

**Section sources**
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)
- [01-fclcore-task-event-launch.md:70-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L70-L106)

### Task System and Event Bus fclcore/task & event

**Task abstraction and combinators**: `Task<T>` is a 39KB abstract generic class implementing "template method + combinator + director". The skeleton is `preExecute → dependents → execute → dependencies → postExecute → onDone`; subtypes only need to implement `execute()`. The combinators mimic the `CompletableFuture` API: `thenApplyAsync`, `thenComposeAsync`, `allOf` and `whenComplete` are all translated into a dependents/dependencies tree through the inner classes `UniApply`, `UniCompose` and anonymous `Task` instances; `withStage`/`withStagesHint`/`withCounter` wrap `StageTask`, `StagesHintTask` and `CountTask` respectively. `significance` controls logging and UI presentation (MAJOR/MODERATE/MINOR), and `supplyAsync` defaults to MODERATE. Progress and messages are merged and forwarded to the main thread through `InvocationDispatcher.runOn(Schedulers.androidUIThread(), ...)`, with an additional 1000ms throttle; cancellation supports the thread interrupt flag or the `cancelled` Supplier injected by the executor, and is purely cooperative. `run()` is the synchronous direct-run path, mutually exclusive with the `AsyncTaskExecutor` path.

**AsyncTaskExecutor** is the only engine, about 346 lines. `start()` calls back `onStart` → `executeTasks(null, {firstTask})` → `onStop(success, this)`, and the outermost `exceptionally` is handed to `Lang.handleUncaughtException`. The CF pipeline order of `executeNormalTask` is: check cancellation → inject cancelled → state=READY → inherit stage → inject propertiesChanged → `onReady` → optional `preExecute`; run dependents; `runAsync` runs `execute()`; run dependencies; optional `postExecute`; on completion set SUCCEEDED, or in the exception branch go through `resolveException` and `onDone(onFailed)/onFinished`. `executeCompletableFutureTask` lets `CompletableFutureTask` orchestrate subtasks in the CF world.

**Schedulers** provides `io()` (a lazily created 8-thread IO pool with 10s keep-alive), `androidUIThread()`, `defaultScheduler()` and `shutdown()` on exit. `FetchTask` puts all network fetching on a static dedicated Download pool (default `min(CPU*4, 64)`, dynamically adjustable through `setDownloadExecutorConcurrency`); among the three ETag states (CHECK_E_TAG/NOT_CHECK_E_TAG/CACHED), CACHED silently succeeds directly; the retry sequence is 500ms/2s/5s; speed events are dispatched every second as `SpeedEvent` through an independent EventBus.

**EventBus** is a lightweight synchronous bus: `ConcurrentHashMap<Class, EventManager>` dispatches by concrete class (no superclass hierarchy matching); `EventManager.fireEvent` is synchronized and executes handlers synchronously in the HIGHEST→HIGH→NORMAL→LOW→LOWEST order; `registerWeak` lazily self-removes through `WeakReference`, but because the WeakListener and the original consumer are not the same instance, `unregister(consumer)` cannot remove the weak registration, so the UI layer needs to keep a strong reference with `listenerHolder` to prevent accidental collection.

**TaskDialog six-stage state machine**: the six stages in launch orchestration are `version/mods/java/dependencies/logging_in/waiting_launching`, corresponding to the dialog stage labels and driven by `Task.withStage`; `onPropertiesUpdate` together with `progressProperty/messageProperty` refreshes progress, speed, installation logs and the task list.

```mermaid
flowchart TD
    Start(["Task.start"]) --> Ready["STATE_READY + onReady"]
    Ready --> Pre["Optional preExecute"]
    Pre --> Dependents["Run dependents"]
    Dependents --> Run{"dependents succeeded?"}
    Run -->|"No and relyingOnDependents"| Fail["Skip execute and dependencies"]
    Run -->|"Yes"| Exec["STATE_RUNNING + onRunning + execute()"]
    Exec --> Deps["Run dependencies"]
    Deps --> Post["Optional postExecute"]
    Post --> Done["onDone → STATE_SUCCEEDED → onFinished"]
    Exec -->|exception| Catch["resolveException → onFailed → STATE_FAILED"]
    Done --> End(["End"])
    Catch --> End
    Fail --> End
```

**Diagram sources** 
- [01-fclcore-task-event-launch.md:22-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L22-L70)

**Section sources**
- [01-fclcore-task-event-launch.md:1-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L106)

### Version and Game Management fclcore/game

**Version model**: an immutable object whose setters all return new instances. It exists in three forms — full JSON, patch (two-argument constructor, has version/priority but no root) and root (a local shell whose real content lives in patches). `resolve(provider, resolvedSoFar)` prevents circular dependencies and only warns when a cycle forms; patches are merged one by one in ascending priority order with `merge(thisVersion, true)`, so a higher priority can override more; `resolvePreservingPatches` only converts patches and hangs them on the root, for use by the editor and `MaintainTask.maintainPreservingPatches`; field fallbacks include a hardcoded SHA-1 table for assetIndex and assembling a default address when there are no client downloads.

**DefaultGameRepository** expects `versions/<id>/<id>.{json,jar}`; `refreshVersionsImpl` scans in parallel, performs fault-tolerant correction (auto-renaming when there is only one json, renaming the directory when the id does not match), detects Classic (inserting a `ClassicVersion` when the three jars lwjgl/jinput/lwjgl_util exist under `bin/`), and inserts into the table after filtering by `appliesToCurrentEnvironment()`. `readVersionJson` first tries TLauncherVersion and tolerates the `"classifies"` spelling. `getGameVersion` caches with `ConcurrentHashMap<File,Optional<String>>`, and the underlying `GameVersion.minecraftVersion` tries the id inside the jar, the constant pool prefix of `net/minecraft/client/Minecraft.class` and the `MinecraftServer.class` string heuristics. `renameVersion` and `removeVersionFromDisk` both do atomic compensation (first `_removed`, first deleting the json and then the directory). `getClasspath` is changed in FCL to hardcode skipping all `org.lwjgl` libraries, because on Android they are provided by the host.

**Arguments system**: `StringArgument` uses regex `${key}` substitution and keeps the original text when there is no match; `RuledArgument` supports `rules + value/values`; `Arguments` is split into the `game` and `jvm` sections, with static defaults including `-Djava.library.path / -cp ${classpath}`; in `CompatibilityRule.appliesToCurrentEnvironment` the last applicable rule takes effect; a major porting quirk: `OSRestriction.allow()` **always returns false**, so all libraries with OS rules are never applicable.

**GameComponentType** is the shared vocabulary of the mod and download packages (game/forge/fabric/quilt/neoforge/optifine/liteloader/cleanroom and other extensions). `LaunchOptions` is specialized by FCL and includes `Renderer`, `vulkanDriverSystem` and `debugLog`.

**Section sources**
- [05-fclcore-game-mod.md:1-91](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L91)

### Mods and Modpacks fclcore/mod

**ModManager**: `refreshMods(onScanned)` first calls `LibraryAnalyzer.analyze(resolvedPreservingPatchesVersion)` to obtain the loader set, then recursively scans the mods directory (including pure version-number directories), selects the READERS table by extension, and degrades to a LocalModFile with an UNKNOWN loader on failure; corrupted zips are recorded into `brokenFiles` without blowing up the list; each item calls back `onScanned` for incremental UI refresh. The suffix convention is `.disabled`/`.old`; `disableMod/enableMod/backupMod/restoreMod/rollback` all rename with `Files.move`; the Android specialization is `addMod(Activity, Uri, name)`; `hasSimpleMod` checks both the enabled name and the `.disabled` name, used for modpack completion determination.

**Local index**: the `LocalModRepository` of the original HMCL file has been replaced by the Room database `RemoteModCache` (the table name is still `cache`), with tiered TTL (fingerprint/single file permanent, details 24h, version list 10 minutes, categories 7 days), and `json=NULL` indicating a negative cache; the LRU limits are 300 entries / 10MB / 2MB per entry.

**modinfo parsers**: all use kotlinx.serialization; `ForgeOldModMetadata` is compatible with a top-level array and `{modList:[...]}`, with an author fallback chain; `ForgeNewModMetadata` converts to JSON with tomlj and then deserializes, `${file.jarVersion}` is substituted from the Manifest, embedded mods are parsed when there is no toml, and `analyzeLoader` corrects the loader type; `FabricModMetadata`, `QuiltModMetadata`, `LiteModMetadata` and `PackMcMeta` each have their own constraints; the `ModLoaderType` enum spelling is `NEO_FORGED` rather than `NEO_FORGE`, and FCL adds `CLEANROOM`.

**Four modpack formats**: the unified skeleton `ModpackProvider → Modpack → InstallTask + CompletionTask → ModpackConfiguration → ModpackUpdateTask`. The essence of the overwrite policy: **write when new has it and old does not; keep it missing when both have it but the user deleted it; overwrite when the hash equals the old manifest; keep it when the user modified it; delete when old has it and new does not**. On the CurseForge side, when `files` has no URL it assembles `edge.forgecdn.net/files/<id/1000>/<id%1000>/<fileName>`, and `CurseCompletionTask` uses the API to look up file names and write them back to manifest.json; `CurseForgeRemoteModRepository` re-ranks search results locally (normalized exact match 3,000,000 > prefix 2,000,000 > Levenshtein + word hit penalty), the fingerprint is MurmurHash2 after removing `\x09\x0A\x0D\x20`, and two-pass streaming scanning prevents OOM. On the Modrinth side, an old installation configuration once misused `CurseManifest` in TypeToken; it happened to be harmless due to Gson runtime erasure, but it deserves attention.

**Section sources**
- [05-fclcore-game-mod.md:50-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L50-L102)

### Account Authentication fclcore/auth

**Inheritance system**: the root `Account` (implementing the fakefx `Observable`) defines `getUsername/getCharacter/getUUID/logIn/playOffline/toStorage/getIdentifier` and `invalidate()/clearCache()/getTextures()`; `ClassicAccount` adds password re-login; `OAuthAccount` adds browser re-authorization and `WrongAccountException(expected, actual)`. The concrete branches are `yggdrasil/YggdrasilAccount` → `authlib-injector/AuthlibInjectorAccount`, `microsoft/MicrosoftAccount` and `offline/OfflineAccount`. On the factory side, `AccountFactory<T>` defines `AccountLoginType` and `create/fromStorage`; FCL's additions and changes introduce `ProgressCallback` (the original HMCL has no such parameter) and `CharacterSelector`.

**Full Microsoft login flow**: `MicrosoftService.authenticate()` goes through `OAuth.GrantFlow.DEVICE` with the scope `XboxLive.signin offline_access`, in five serial stages: XBL (RpsTicket=`d=<msToken>`, with the error codes BANNED/MISSING_XBOX_ACCOUNT/COUNTRY_UNAVAILABLE/ADD_FAMILY wrapped as `XboxAuthorizationException`) → XSTS (verifying that uhs matches) → MC (`login_with_xbox`, recording `notAfter`) → ownership `/entitlements/mcstore` (must be 200) → profile `/minecraft/profile`; on 404 it queries `/entitlements/license` again to distinguish between having no Java Edition license and having a license but no profile, which is refined UX. `refresh(oldSession)` first does the OAuth refresh_token and then fully re-runs the XBL→XSTS→MC chain; `validate(notAfter, ...)` is valid when not expired and the profile GET returns 200; the profile cache uses `ObservableOptionalCache` (a dedicated 2~10s keepalive thread pool), and skin/cape management is handled by the Kotlin `MinecraftSkinService.kt`.

**Device code OAuth**: `OAuth.java` wraps login.live.com/oauth20_authorize.srf / oauth20_token.srf / login.microsoftonline.com/consumers/oauth2/v2.0/\{devicecode,token\}. **Key fix**: `IS_CANCELED` is a `public static` mutable field and has been made `volatile` to guarantee cross-thread visibility; polling blocks the calling thread, handling `authorization_pending`/`expired_token`/`slow_down(interval+=5s)`, with a total cap of `min(expiresIn, 900)` seconds, `UnknownHostException` directly continuing, and `invalid_grant` + `AADSTS70000` mapped to `CredentialExpiredException`.

**External login**: `AuthlibInjectorServer.locateServer(url)` requests the target site, reads the response header `x-authlib-injector-api-location` to redirect to the real API root, and pulls the metadata cache (`meta.serverName/links/feature.non_email_login`); the cache carries a `metadataRefreshed` dirty flag, and `invalidateMetadataCache()` triggers a lazy table refresh; a custom Gson Deserializer supports persisting the whole metadata; `AuthlibInjectorAccount.logIn()` uses **two parallel CompletableFutures** to prefetch the server metadata and the authlib-injector jar, running concurrently with the yggdrasil login, and finally injects `-javaagent:<jar>=<serverUrl>`, `-Dauthlibinjector.side=client` and `-Dauthlibinjector.yggdrasil.prefetched=<Base64(metadata)>`; `playOffline()` requires both the artifact and the prefetched metadata. `AuthlibInjectorDownloader` compares build_number from `authlib-injector.yushi.moe/artifact/latest.json`, verifies with SHA-256, uses `AtomicBoolean` to ensure checkUpdate runs only once and `synchronized` to prevent concurrent downloads; the local jar is identified by its manifest. Two factories: `AuthlibInjectorAccountFactory` and `BoundAuthlibInjectorAccountFactory`.

**Yggdrasil common layer and offline accounts**: the authenticate/refresh/validate semantics of `YggdrasilService` strictly verify clientToken and selectedProfile; `YggdrasilAccount.logIn()` is synchronized and reuses the session when validate passes; at construction the binding from `profileRepository.binding(uuid, true)` is stored as a field to prevent GC. `OfflineAccount` generates the UUID with the official algorithm, logIn randomizes the accessToken, and downloads the authlib-injector jar in parallel when the skin type is not DEFAULT; `offline/YggdrasilServer` is a complete local yggdrasil implementation routing `/status`, `/api/profiles/minecraft`, `hasJoined`, `join`, `profile/<uuid>` and `/textures/<hash>`, and signing the textures property with SHA1withRSA using a random RSA key.

**Storage format**: flat Map serialization — Microsoft (uuid/displayName/tokenType/accessToken/refreshToken/notAfter/userid), Yggdrasil (clientToken/accessToken/uuid/displayName/userProperties plus username/profileProperties/serverBaseURL), Offline (uuid/username/skin\{type/textureModel/localSkinPath/localSkinCape\}). The Classic/OAuth accounts of `AccountListItem.logIn` block on a background thread with a CountDownLatch waiting for the dialog result; `ClassicAccountLoginDialog` is currently an empty shell (only super(context), the callback of the original implementation never fires).

**Section sources**
- [04-fclcore-auth-download.md:1-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L1-L118)

### Download and Cache fclcore/download

**DownloadProvider mirror mechanism**: the interface is `getVersionListURLs/getVersionObjectCandidates/injectURL/injectURLWithCandidates/getVersionList(getConcurrency)`. The core is "URL injection" rewriting, which produces candidate URL chains. `MojangDownloadProvider` is a purely official source; the main replacement table of `BMCLAPIDownloadProvider` covers piston-meta/piston-data/launcher.mojang/libraries.minecraft.net and others, plus a `fallbackReplacement` that is only enabled when the main table misses. `AutoDownloadProvider` implements multiple sources with two independent provider candidate chains; `DownloadProviderWrapper` hot-swaps the provider with a volatile field, and the **key design** is that the same component type reuses the same proxy `ComponentVersionList` instance, otherwise refresh merging and reading would land on different instances. The global `refreshAsync()` throws UnsupportedOperationException.

On the FCL side, `fcl/setting/DownloadProviders.java` splits `versionListSource` and `fileDownloadSource` into two settings; when DEFAULT, the order of BMCLAPI/Mojang is decided by `RegionUtils.isChinaMainlandMachine()`, and changes are observed through `FXUtils.observeWeak` to trigger `PROVIDER_WRAPPER.setProvider(...)`, which also drives `FetchTask.setDownloadExecutorConcurrency` to set the download threads.

**VersionList system**: there is no base class named `VersionList` — HMCL's `VersionList/RemoteVersion` are renamed to `ComponentVersionList` / `ComponentRemoteVersion` in FCL. `ComponentVersionList<V>` is `SimpleMultimap<gameVersion, TreeSet<V>> + ReentrantReadWriteLock`; `ComponentRemoteVersion` has componentType/gameVersion/selfVersion/releaseDate/urls/type(RELEASE/SNAPSHOT/OLD/PENDING/UNOBFUSCATED), and the abstract `getInstallTask(ddm, baseVersion)` is polymorphically dispatched by subclasses to each InstallTask — there is no separate DependencySequence class in the codebase. FCL enhancement: `compareTo` uses a static `ConcurrentHashMap` to cache `VersionNumber` parsing, and the sorting convention reverses compareTo so that the TreeSet natural order is right.

**Key points of each implementation**:
- `game/GameVersionList` pulls version_manifest and merges the built-in unlisted-versions.json to restore delisted versions; `GameRemoteVersion` sorts by releaseDate→GameVersionNumber.
- The data source of `forge/ForgeVersionList` is the hmcl.glavo.site metadata; `ForgeBMCLVersionList` does not support a full refresh and looks up three candidate URLs per game version: maven dual naming + BMCLAPI download.
- `fabric/FabricVersionList` is the meta.fabricmc.net v2 loader×game Cartesian product; `FabricInstallTask` parses launcherMeta, and `FabricAPIVersionList` **uses Modrinth directly as its backend**.
- `quilt` has the same structure as Fabric; `legacyfabric` carries normalizeVersion, shares the loader coordinates with Fabric and distinguishes ownership through the net.legacyfabric libraries.
- `neoforge/NeoForgeOfficialVersionList` pulls the old `net/neoforged/forge` and the new `net/neoforged/neoforge` APIs in parallel and tolerates `versions:null`; `NeoForgeInstallTask.install` recognizes both installer types, reusing ForgeNewInstallTask with a changed patch id when profile=forge and it contains NEOFORGE.RSA/the text neoforge, otherwise going through NeoForgeOldInstallTask.
- `optifine` only uses the BMCLAPI list; `OptiFineInstallTask` stores the installer as an optifine library and deletes the mods.toml inside it; if it contains optifine.Patcher it runs it to generate the patched jar, with the Java downgrade chain 8→17→11→21; local installer identification uses ConstantPoolScanner to scan the Config.class constant pool.
- `liteloader` uses the official versions.json (which contains the misspelling repoitory); snapshots go through repo.mumfrey.com metadata.xml parsed with Jsoup; `LiteLoaderInstallTask` uses patch priority 60000 and setLogging(emptyMap) to prevent crashes from malformed logs.

**Resumable download and SHA1 verification**: the `FetchTask` retry sequence is 500ms/2s/5s, and `awaitRetryDelay` sleeps in slices to respond quickly to cancellation; `FileDownloadTask` writes to a temporary file with an optional MessageDigest computed while writing, and Context.close() runs `IntegrityCheckHandler` in turn (ZIP_INTEGRITY_CHECK_HANDLER probes integrity with a read-only zip file system), deletes the old file, creates directories, moves it into place, runs the `performCheck` checksum (throwing ChecksumMismatchException on mismatch), and then writes to CacheRepository according to caching/ETag; shouldCheckETag: when caching is enabled and there is a checksum, it first checks the local cache and on a hit directly copies and returns CACHED.

**Concurrency fix**: `CacheRepository.storages` is changed to `ConcurrentHashMap` to eliminate the write race of computeIfAbsent inside the read lock; the `DownloadManager` comment explicitly requires not calling removeTaskListener in `onStop`, because AsyncTaskExecutor is concurrently traversing the non-thread-safe listener list and would throw a CME.

```mermaid
flowchart TD
    Start(["FileDownloadTask.close"]) --> CleanTmp["Delete the temporary file on failure"]
    CleanTmp --> Integrity["IntegrityCheckHandler probes ZIP integrity"]
    Integrity --> RemoveOld["Delete the old file, create directories, move into place"]
    RemoveOld --> Checksum{"performCheck checksum matches?"}
    Checksum -->|"No"| Mismatch["Throw ChecksumMismatchException"]
    Checksum -->|"Yes"| CacheWrite["Write to CacheRepository by caching/ETag"]
    CacheWrite --> End(["Done"])
    Mismatch --> End
```

**Diagram sources** 
- [04-fclcore-auth-download.md:77-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L77-L118)

**Section sources**
- [04-fclcore-auth-download.md:77-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L77-L118)

### Component Library fclibrary

The component library provides `FCLBase`, `FCLPage`, `ThemeEngine`, `FileBrowserActivity` and `CrashReportActivity`, and is the common base class and basic behavior of the ui package pages. `FCLCommonUI` hosts the content container, `FCLMultiPageUI` provides `showPage/showTempPage/dismissCurrentTempPage/dismissAllTempPages` plus the temporary page stack and `canReturn()`, and each UI overrides `createPage(position)` and `getPageCount()`. Page ID constants are concentrated in the 150xx range. Under the UI root there are also `TaskDialog` (progress + speed + installation log + task list, removing all listeners on dismiss to prevent leaks), `TaskListPane` (a two-level list of StageNode/ProgressListNode, localizing the installation stage by stage key), and `InstallerItem` and `InstallerItemGroup` (with a built-in mutual-exclusion incompatibility matrix and a list filtered by game version).

**Section sources**
- [06-fcl-ui.md:1-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L53)

### UI Layer UIManager and FCLMultiPageUI

`UIManager` is the skeleton of the main interface: a vertical `ViewPager2` (`ORIENTATION_VERTICAL`, swipe disabled, position not saved, `offscreenPageLimit=DEFAULT`), whose internal `UIAdapter` is a RecyclerView.Adapter, with 8 positions corresponding to 8 main UI factories (MainUI→VersionUI). The core mechanism is `uiRegistry[8]` caching UI instances, `getUI(position)` lazily creating and calling `onCreate()`, and `destroyUI(position)` nulling them on `onViewRecycled` — **UI instances are created/destroyed with the ViewPager and keep no state**. `onBindViewHolder` first removes the contentView from its old parent to defend against the child already has a parent caused by GapWorker prefetching; the page switching animation is unified in `onPageSelected` as a fade-in + 30dp move-up over 250ms, using `lastSelectedPosition` to filter duplicate dispatch from layout changes; `switchUI()` is used for cross-page jumps. The companion object `UIManager.instance` is the global static entry point.

**The 8 main pages**: home announcements and skin preview (MainUI, where the skin preview uses SkinViewer+SkinRenderer with 5f scaling, double-tap pops an AnimationDialog, and it is hidden when the theme isCloseSkinModel is true), version list (VersionUI, 1 page), download (DownloadUI, see below), controls (ControllerRepoPage), multiplayer (Terracotta entry), settings (SettingUI), accounts (AccountUI), version list page (VersionListPage).

**Current dual-stack coexistence of DownloadUI and FCLMultiPageUI**: DownloadUI is an FCLCommonUI but builds its own three-layer content (VersionInstallPage, the shared DownloadPage, FavoritePage); temporary pages use a self-maintained overlay and `tempPageStack` (different from the FCLMultiPageUI stack), the TabLayout has 7 tabs, and switching does `dismissAllTempPages()` + visibility switching + `downloadPage.switchType(pageId)`. The aggregated search `searchAggregated` merges two sources with CompletableFuture in parallel and interleaved, with cross-platform deduplication (hidden only when slug/title match and the update time difference is ≤7 days), translated search, one-click download `downloadWithDependencies` and batch `downloadModsBatch`. The favorites system FavoriteManager uses a Room + StateFlow dual track. Version installation goes through VersionInstallInfoPage component selection → InstallerListPage(download); modpack import goes through ModpackSelectionPage → the local/remote page → ModpackInstaller.installModpack; the update flow is displayed in a ManageUI temporary page.

```mermaid
graph LR
    VM["UIManager<br/>ViewPager2 eight pages"] --> P1["MainUI"]
    VM --> P2["VersionUI / VersionListPage"]
    VM --> P3["DownloadUI<br/>self-maintained tempPageStack"]
    VM --> P4["ControllerRepoPage"]
    VM --> P5["Terracotta"]
    VM --> P6["SettingUI"]
    VM --> P7["AccountUI"]
    P2 --> FP["FCLMultiPageUI temporary page stack"]
    P3 --> TP["DownloadUI temporary page stack"]
```

**Diagram sources** 
- [06-fcl-ui.md:1-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L53)

**Section sources**
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)

### Control and Interaction fcl/control

The control package (47 files, about 12,000 lines of mixed Java+Kotlin) is the in-game floating control system. The root package (about 20 files) contains `GameMenu` (1325 lines), `FCLInput/AWTInput`, the gyroscope, gesture/menu enums, the left and right menu adapters, editing and function dialogs, `MultiplayerDialog` (Terracotta multiplayer) and `JarExecutorMenu` (a simplified menu for the Jar executor going through the AWT event channel); the data subpackage holds the control data models + hand-written Gson serializers + style/quick text registries; the view subpackage is the in-game rendering layer ControlButton/ControlDirection/TouchPad/ViewManager/MenuView/GameItemBar/ControlEditBar/KeycodeView/LogWindow; keyboard is the soft keyboard character channel TouchCharInput; gamepad is based on the fr.spse gamepad_remapper library; download only serves the data classes of the online layout download page.

**JSON persistence**: Controller → ControlViewGroup → ViewData → control data, with the disk location `FCLPath.CONTROLLER_DIR/<controllerId>.json`; styles are stored in `styles/button_styles.json` and `styles/direction_styles.json`; quick input is stored in `input/input_text.json`; menu settings are stored in `FILES_DIR/menu_setting.json`. Key fields include `ControlButtonData.style` storing the style name as a string (compatible with the old inline `"name"` object parsing), `BaseInfoData.xPosition/yPosition` in per-mille (actual value ×10, 0–1000), the four arrays `DirectionEventData.up/down/left/rightKeycode`, and `swipable`, `movable`, `pointerFollow` and so on. Migration and fault tolerance: the controllerVersion constant is 21; ViewData deserialization deduplicates by id; corrupted JSON is directly deleted and rebuilt.

**Lightweight loading**: at startup the Controllers list uses Controller.parseLightweight() to stream only the metadata and each group's id/name/visibility, leaving viewData empty and marking dataLoaded=false; ViewManager completes them through Controllers.loadViewGroup() on first render or edit; before saving, ensureAllLoaded() blocking-completes all groups to prevent data loss; saveToDisk() uses a dirty flag + AtomicBoolean to merge multiple saves into a single IO.

**Input injection chain**: `FCLInput.sendKeyEvent(keycode, press)` → mouse key mapping (MOUSE_LEFT=1000→FCLBridge.Button1 and so on, the wheel goes through CallbackBridge.sendScroll) → normal keys bridge.pushEventKey() → org.lwjgl.glfw.CallbackBridge.sendKeycode() → the game JVM; the pointer `setPointer(x,y)` both moves the CursorView and calls pushEventPointer(x×scaleFactor). `sendChar()` has a key compatibility detail: the LWJGL2 compatibility layer of lwjglx stashes keydown into charMods, so characters must be sent as paired keydown/keyup. `sendBoundKeyEvent` goes through `MinecraftKeyBindingMapper`, which reads options.txt and maps MC binding names to keycodes. The physical keyboard goes through `FCLInput.handleKeyEvent`; `AWTInput` is the other channel for the jar executor, with nativeSendData(EVENT_TYPE_KEY=1005/CHAR=1000/CURSOR_POS=1003/MOUSE_BUTTON=1006) passed straight to JNI.

**Touch gestures**: TouchPad is the full-screen bottom layer, and tapping blank space in edit mode clears the selection; in pointer mode, CLICK mode points where you tap (a Choreographer delays the left click by 33ms to prevent accidental taps) and SLIDE mode slides to move the cursor + taps for the left click; in game mode, sliding moves the view (with sensitivity/scale ratio correction), a 400ms long press triggers grabbing (BUILD left key / FIGHT right key), tapping swaps the two branches, `isDisableLeftTouch` blocks the left half of the screen, and two fingers are handed to TouchController; when the gyroscope is enabled, sliding only updates the local pointerX/Y values and the sensor events directly call pushEventPointer. The `pointerId` mechanism lets buttons/TouchPad/external mouse "Gyro"/external "External" sources compete for pointer control.

**Virtual joystick**: BUTTON type = 9 AppCompatButtons in a 3×3 grid, pressing two keys at once for diagonals; ROCKER type = two layers area+rocker, splitting the angle into 8 sectors to switch direction key groups, supporting dead-zone recentering, CENTER_FOLLOW, FOLLOW, double-tap center = sneak, and forward lock (releasing locks forward when pointing due north and exceeding lockThreshold%).

**Editor**: entirely inside GameMenu; the left drawer is the edit switch / snapping settings / current controller switching, and the right drawer in edit state is the control group panel (copy/edit/delete + ItemTouchHelper drag sorting — the group order is the z order); after selecting a control, ControlEditBar is a floating action bar, and dragging to the desired position uses ViewManager.snapPosition to align on the same side / keep spacing when adjacent and draws green guide lines through TouchPad.drawLine; scaling uses the inner corner handles of the selected control, with buttons scaling independently on both corners and direction keys scaling proportionally, writing the percentage data back when done.

**Gamepad and logs**: Gamepad uses RemapperManager to call back handleGamepadInput(code,value) into GamepadMap (toggle keys, left and right sticks mapped to WASD in eight 45° directions, the right stick integrating through Choreographer frame callbacks to emulate the mouse); the SDL direct mode and the mapped mode are mutually exclusive, and events are swallowed when SDL is not ready to prevent double responses. LogWindow shows the latest 100 lines by line (truncating a single line over 2048 characters), the log thread only writes to the buffer and the UI thread batch-commits every 100ms; fps/memory each sample once per second on independent threads.

**Section sources**
- [07-fcl-control.md:1-56](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md#L1-L56)

### Activity/Fragment Layer and Settings

`FCLApp.attachBaseContext` assigns instance (earlier than any Activity/ContentProvider), and `onCreate` only registers ActivityLifecycleCallbacks to track currentActivity with a WeakReference\<Activity>; the `StrictMode` code is commented out and disabled. The real re-initialization is not in the Application: `SplashActivity.init()` runs `FCLPath.loadPaths`, `Logging.start` and `initState()` in turn on an IO coroutine, and `initState` uses RuntimeUtils.isLatest against the assets paths to determine whether the 8 runtime items are ready (LWJGL 3.3.3/3.4.1, Caciocavallo 8/17, JRE 8/17/21/25, JNA), and generates the resolv.conf used by the game (filtering IPv6 from the system DNS, then appending 223.5.5.5/119.29.29.29 or 1.1.1.1/1.0.0.1 by region, and not overwriting when the content is identical); if everything is ready it calls enterLauncher(), otherwise it enters RuntimeFragment to show the readiness status item by item, and after tapping install it uses RuntimeUtils.install/installJava/installJna to extract the assets (Java is extracted from the two archives universal.tar.xz + bin-\<arch>.tar.xz, with symlinks restored using Os.symlink; JNA picks natives by ABI), while patchJava does Pack200 unpacking, renames libfreetype, and replaces missing/unusable libraries inside the JRE with the APK's own libawt_xawt.so/libjsound.so; the progress text is throttled to 50ms to avoid flooding the main thread.

`MainActivity` also implements back key interception, two-finger horizontal collapse/expand of the right menu in the right sidebar area, long-pressing a version card to pop VersionSwitchPopup, long-pressing the launch key to pop RendererSelectDialog, long-pressing home to share the latest game log, and long-pressing back to open ShellActivity; notification taps with EXTRA_OPEN_PANEL are queued as pendingOpenDownload when UIManager is not ready; the video background (MediaPlayer looping when FCLPath.LIVE_BACKGROUND_PATH exists, with the volume read from SharedPreferences); and on first entry the GuideUtil onboarding is delayed according to animationSpeed.

`LauncherHelper` is the core of launch orchestration on the game side, and it builds the TaskDialog right in its constructor; `launch()` first shows the dialog, and `Task.runAsync(launch0)` is the fallback that catches exceptions before the chain is built. `launch0` assembles the fclcore Task chain with withStage corresponding to the 6 dialog stages: version(mods/java/dependencies/logging_in/waiting_launching); in checkGameState, when Java is set to Auto it goes through JavaManager.getSuitableJavaVersion, isNotCheckJVM can skip the check, and a three-choice dialog pops up on mismatch; the dependencies stage runs checkGameCompletionAsync + the modpack completionTask, then releases MioLibPatcher.jar / MioLaunchWrapper.jar from assets to LIB_PATCHER_PATH / MIO_LAUNCH_WRAPPER, and then runs GameVerificationFixTask according to the game version; the logging_in stage calls logIn(), with Microsoft accounts attaching setProgressCallback to write the authentication stage into the dialog log in real time, CredentialExpiredException popping TipReLoginLoginDialog and ordinary AuthenticationException popping SkipLoginDialog; the waiting_launching stage reads menu_setting.json for windowScale, builds LaunchOptions with repository.getLaunchOptions(...), creates a new FCLGameLauncher, and launcher.launch() returns the FCLBridge, followed by chaining 5 manual confirmation points (an AlertDialog on the main thread + a CompletableFuture blocking chain): checkPathValid, checkRenderer, checkNativeLibPlugin, checkModLoader, checkMod (ModChecker verifies mod by mod and summarizes into bridge.setModSummary); then it writes preferredGraphicsBackend/startedCleanly into options.txt; finally thenAcceptAsync on the main thread: nativeSetUseInputStackQueue, setting scaleFactor/controller/gameDir/java on the bridge, JVMActivity.setFCLBridge(fclBridge, MenuType.GAME), attaching the TERRACOTTA_PLAYER extra, startActivity(JVMActivity), and along the way stopping the home video background and finishing the main interface according to the autoExitLauncher setting.

`FCLGameLauncher extends DefaultLauncher` sanitizes the configuration: generating options.txt, disabling the Forge splash, fixing lang case, clearing fullscreen key bindings for 1.13-, and writing compatibility entries that disable shader/stencil for Sodium/Rubidium/Draconic/Pixelmon/ImmersiveEngineering according to the current renderer. `FCLGameRepository extends DefaultGameRepository` overrides getGameDirectoryType/getRunDirectory to implement version isolation (forcing VERSION_FOLDER when a modpack version or modpack.cfg exists, otherwise depending on VersionSetting.isIsolateGameDir), with per-version settings in fclversion.cfg (localVersion ConcurrentHashMap), performance caches resolvedVersionCache and modpackConfigCache (cleared on refresh, and also responsible for writing a fake launcher_profiles.json for the Forge installer, reloading local settings, and specializing for modpacks), duplicateVersion/clean/markVersionLaunchedAbnormally/getAllocatedMemory (reserving 384MiB, taking 80% when ≤8G and 20% of the excess, capped at 16G), and getLaunchOptions assembling memory/resolution (window scaling, forced resolution initForceResolution written into FCLBridge static fields)/direct server connection/renderer/debugLog and other parameters. `Lwjgl3ifyPatcher` detects the lwjgl3ify enabled in mods, reads the RFB entry version from the version.json embedded in the jar, only modifies the in-memory Version object without writing to disk, restores library files offline from the embedded forgePatches.zip, and forces linuxCreateAppDesktopEntry=false in config/lwjgl3ify.cfg.

**SDL integration and gamepad**: the `SdlBridge` object is the SDL state bridge shared between the launcher and the game JVM; prepareSurface does the first SDL.initialize + SDLActivity.externalInitialize(SDLSurface,...) to attach SDL to the parent layout of the TextureView and the same Surface, maintaining the sdlEnabled StateFlow, surfaceGeneration and WeakReferences holding the activity/layout; isSdlRenderActive/setNativeTextInputActive are external methods; reset() clears all state. SdlSettings are sdl_auto_show_ime, gamepad_input_mode (MAPPED=layout remapping / SDL_DIRECT=direct) and gamepad_input_mode_prompted in the SharedPreferences "launcher", all exposed as StateFlow. In SDL_DIRECT mode, DirectGamepad writes Android KeyEvent/MotionEvent axes directly into CallbackBridge.sGamepadButtonBuffer/sGamepadAxisBuffer (GLFW button index mapping, a 0.85 trigger threshold, HAT axes converted to direction keys); GamepadModePromptDialog pops a singleton dialog on the first gamepad input to choose the mode (swallowing all gamepad input before confirmation).

**setting package**: ConfigHolder is the singleton loading of files_dir/config.json, and Config.fromJson carries the legacy download source migration logic; saving goes through InvocationDispatcher merging + FileUtils.saveSafely (debounce, atomic write), and any fakefx property of Config becoming invalid calls markConfigDirty. Config contains selectedProfile/commonDirectory/download thread count and switches/download sources ×2/configurations(TreeMap\<name,Profile>)/selectedAccount/accountStorages/authlibInjectorServers/uiVersion and so on. Settings (package-private init, called by ConfigHolder.init) initializes four things at once: DownloadProviders.init(); Accounts.init(); Profiles.init(); Controllers.init() on a background thread; AuthlibInjectorServers.init(), and assembles FCLCacheRepository — this is the overall initializer on the setting side.

**Section sources**
- [08-fcl-activity-game-setting.md:1-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L77)

### New Code Layer com.mio

`com/mio` is a new code layer dominated by Kotlin (91 files, about 13,600 lines), whose overall style is object singletons + lazy initialization + StateFlow state streams + DataStore/Room persistence; it exposes static entry points to the Java side with @JvmStatic/@JvmField, is referenced by about 110 files on the com.tungsten side, and is the de facto "new infrastructure layer".

**datastore**: everything goes through Jetpack DataStore + kotlinx.serialization JSON, uniformly declared as val Context.xxxDataStore by dataStore(fileName, serializer), with hand-written serializer readFrom/writeTo (writing on the IO thread, falling back to defaultValue when parsing fails). Five stores: PluginPreference (disabledPlugins, rendererEnvPrefs, the four MioLibPatcher switches, plugin_settings.json), SkinAnimationSetting (skin_animation_settings.json), GameItemBarSetting (game_item_bar_settings.json), GuideSetting (guide_settings.json) and LaunchCountSetting (launch_count_settings.json). The main settings still go through the old fcl setting system; DataStore only handles newly added features.

**plugin**: PluginManager is the unified scanning and registration center; scan() uses queryIntentActivities(GET_META_DATA) to enumerate non-system apps, identifies plugins by the meta-data booleans fclPlugin, fclPlugin_V2 and FCLNativePlugin, and probes the FFmpeg plugin with its fixed package name net.kdt.pojavlaunch.ffmpeg separately; the disabled set is held in a MutableStateFlow\<Set\<String>> + DataStore persistence; ensureDisabledLoaded uses double-check + runBlocking for the first synchronous load; refreshAll refreshes the three plugin tables Renderer/Driver/NativeLib together. AbstractPlugin\<T> is the template base class. RendererPlugin (the most complex, 318 lines): v1 parses the meta-data strings renderer/des/boatEnv/pojavEnv; v2 reads the string resource (JSON) pointed to by fclPlugin_V2 inside the plugin APK and parses it according to RendererConfigV2 (a sealed interface: Normal/Selectable/Customizable/Toggleable Env, aligned with the Zalith RendererPlugin-v2 DSL, ignoreUnknownKeys); v2 converts to the v1 semantic Renderer: **| prefix is a placeholder for library files under the plugin's nativeLibraryDir (the three keys LIB_MESA_NAME/MESA_LIBRARY/DLOPEN assemble the directory at runtime), and buildPojavEnv expands Normal/Selectable/Customizable/Toggleable into a KEY=VALUE list according to the user's choice, with DLOPEN aggregated and deduplicated separately. DriverPlugin, NativeLibPlugin (supporting the \{nativeLibraryDir\} placeholder with path traversal protection), FFmpegPlugin, MioLibPatcherManager, the _Bundle.safeGetString extension and the pure data model RendererConfigV2 together make up the plugin ecosystem.

**manager/data/favorite**: RendererManager has six built-in renderer constants (GL4ES, VirGL, VGPU, Zink, Freedreno, NGGL4ES/Krypton) + RendererPlugin.init at lazy initialization which appends the plugin renderers; getRenderer(id) falls back to NGGL4ES when not found; replaceRenderer allows in-place replacement when the v2 configuration changes. FavoriteManager handles download resource favorites (CurseForge/Modrinth) with a Room + in-memory mirror dual track, a grouping feature in the favorite_groups table, entries referencing the groups field many-to-many, Mutex-protected create/rename to prevent duplicate creation from double clicks, and deleting a group only removes the tag without unfavoriting; the Room v2 database download_favorites.db lives under favorite/, with fallbackToDestructiveMigration() (the comment explicitly says the group v2 is destructively rebuilt during testing, and a migration must be added before merging).

**download**: DownloadManager is the registration center; submit(title, task, executor, installAction?, cleanupAction?) wraps an fclcore Task into DownloadTaskInfo and puts it into the StateFlow\<List>; when the first task appears it starts the foreground service + requests the Android 13 notification permission (at most once per run) + reference-counted WakeLock/WifiLock; the task chain's TaskListener.onStop (switching to the UI thread) removes the entry; entries awaiting installation are kept in the panel with ready=true after succeeding; the aggregated progress = the average progress of valid tasks (-1 meaning indeterminate). DownloadService is a pure keep-alive shell (startForeground carrying the notification and process priority), stopping itself immediately when there are no tasks, START_NOT_STICKY.

**skin**: 3D skin rendering, SkinViewer(TextureView + EGL14 + HandlerThread) → SkinRenderer(GLES2) → GltfPlayerModel (classic/slim dual instances) → GltfModel (GLTF parsing/hierarchy/animation) + SolidSkinLayer (voxel second layer). SkinViewer caps at 60fps (16ms frame interval, skipping frames on high refresh displays), and on onSurfaceTextureDestroyed the UI thread uses a CountDownLatch to synchronously wait for the render thread to release; SkinRenderer uses camera fov=50, a distance formula clamped to 10~256, skin textures normalized by NormalizedSkin and then prepared on the UI thread, fragment alpha\<0.1 discard, premultiplied alpha blending, and the voxel layer uses ambient light 0.70 + diffuse 0.42; GltfModel assets come from the Modrinth App (GPL-3.0), and only embedded base64 buffers, FLOAT accessors and rigid body node hierarchies are supported, with the unit 1/16 MC pixel → ×16, baked clip LINEAR interpolation, and UPPER_BODY_LIFT=0.75px lifting the upper body to prevent coplanar seam flicker at the waist, drawing two passes: voxel cubes (writing depth) → zero-thickness quads (depth write off, GL_LESS); GltfPlayerModel randomly plays one round of idle_sub_* variants every 8~15 seconds while idle; SolidSkinLayer replicates the SolidPixelWrapper of 3D Skin Layers / Axolotl. The motivation for rewriting SkinTextureLoader is that the old fakefx ObjectBinding chain had an overwrite race across three thread callbacks, causing it to probabilistically stick on the default skin; it now uses a generation number + main thread callback + account.textures invalidation listener. FliteTts is the Android TTS backend for flite narration; a HandlerThread hosts TextToSpeech, init returns optimistically (no response within 2s is treated as an engine cold start and returns true, with the wait left to the 20s of the speak stage), and speak uses utteranceId + CountDownLatch to block until playback finishes (capped at 30s to prevent hanging), automatically falling back to other TTS engines on the device when the engine fails.

**touchcontroller**: TouchController talks to the proxy client of the top.fifthlight.touchcontroller mod (the Unix socket FoldCraftLauncher + the TOUCH_CONTROLLER_PROXY_SOCKET environment variable), normalizing MotionEvent into 0..1 coordinates and forwarding them (with pointerId remapping), and mapping vibrate messages to the system Vibrator; TouchControllerInputView is an invisible text editing View that synchronizes the in-game chat box text state with the Android IME in both directions, handling commitText/setComposingText/deleteSurrounding/batch edit/ExtractedText token management/CursorAnchorInfo cursor positioning, where a newline does not enter the text but is converted into an FCLInput KEY_ENTER key press.

**controlconverter**: FCL↔ZL2 control layout conversion, 12 files, with the semantics based on the Python reference implementation cc.py (replacing the original Go libcc.so JNI and removing the ABI dependency). CcConverter is the entry point (detectFormat/convertFclToZl/convertZlToFcl/convertAuto), CcFclToZl/CcZlToFcl are the main flows (lossless metadata round-trip: the `_control_byIQge报错别找我` key embeds the original, and converting back restores the original object + overwrites the shared fields), CcButtons/CcDirection/CcEvents/CcStyles/CcGeometry handle the per-domain conversions (overlay show/event separation button geometric scoring pairing, direction controls ↔ ZL joystick, layer show/hide/switch and the toggle semantics simulation of the FCL bindViewGroup — an even number of toggles cancels out so only an odd number is output, companion layer inference, and the built-in menu word list \"Chat/Social\" heuristic), CcUtils is the numeric layer (banker's rounding pyRound, the shortest round-trip repr(float) format, scalePositionToFcl floating-point division + banker's rounding, and text normalization splitting CJK and alnum into runs), CcJson (order-preserving tree + Python None semantics access extension + true==1 deep comparison + JSON comment stripping), and CcConstants (the full GLFW↔FCL keycode table, the ZL key name alias table, and the fallback table where each entry carries warning text). The external facade is util/LayoutConverter: file to file, returning null on success and an error string on failure (consistent with the old JNI calling convention).

**ui**: DialogCard.kt is the unified style exit for a translucent rounded background in the selected theme color + a check mark; adapter/ ViewHolder/SpacingItemDecoration/PluginManageAdapter/RendererSelectItemAdapter/ManageJavaItemAdapter/GamepadMapItemAdapter; dialog/ RendererSelectDialog/RendererEnvDialog/JavaManageDialog/MioLibPatcherDialog/GamepadMapDialog; popup/ VersionSwitchPopup; view/ GuideOverlayView/WaveProgressView/SwipeMenuLayout + RecyclerView.closeSwipeMenuOnOutsideTouch/DownloadSlidePanel/DownloadListAdapter/DraggableTextView/CursorView; widget/ FCLAppBarLayout.

**cache/minecraft/promo/dialog/JavaManager**: cache/VersionCache is a session-level snapshot of the version list (component summaries, modpack tags, icon ConstantState, mod counts, real version numbers), computed with parallel() streams and cached per Profile instance; icons call newDrawable() every time to prevent bounds pollution; the mod count uses Files.list().use() to prevent fd leaks. minecraft/ModChecker checks by modId blacklist/conditions (physicsmod checks the ELF architecture inside the zip, mcef/valkyrienskies/replaymod require the FFmpeg plugin, axiom requires the NativeLib plugin, sodium+GL4ES≥1.17 is rejected, etc.); ResourcePack parses pack.mcmeta/icon/format range, and when reading and writing options.txt it keeps incompatibleResourcePacks in sync, equivalent to "still using" in-game; ShaderPack validates the shaders/ directory.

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

**Diagram sources** 
- [09-com-mio.md:1-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L90)

**Section sources**
- [09-com-mio.md:1-117](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L117)

## Dependencies and Reference Relationships

The overall diagram of the reference relationships between the core modules is given below, to help understand the cross-module boundaries.

```mermaid
graph TB
    subgraph Entry layer
        APP["FCLApp / SplashActivity / MainActivity"]
    end
    subgraph Launch orchestration
        TASK["task / event / launch"]
        LAUNCH["fclauncher"]
    end
    subgraph Domain core
        GAME["game"]
        MOD["mod"]
        AUTH["auth"]
        DOWN["download"]
    end
    subgraph Infrastructure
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

**Diagram sources** 
- [README.md:18-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/README.md#L18-L51)
- [08-fcl-activity-game-setting.md:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L45)
- [06-fcl-ui.md:1-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L53)
- [09-com-mio.md:1-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L90)

**Key cross-module reference points**:
- `LauncherHelper` (game) depends on `task` for task chain orchestration, `download` for integrity verification, `auth` for logIn, and `mod` for ModChecker and `FCLGameRepository`.
- The aggregated search of `DownloadUI` (ui) depends on the dual-source `ComponentVersionList` of `download` and `FavoriteManager` (com.mio.data).
- The upstream input of `control` reaches the native input pipeline of `org.lwjgl.glfw.CallbackBridge` through `FCLBridge`.
- The output of `com.mio.plugin.RendererPlugin` is consumed by `fclauncher.addRendererEnv/addRendererEnvInner` as POJAV_RENDERER, POJAVEXEC_EGL, LIBGL_* and SDL OpenGL Library.

**Section sources**
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)

## Performance and Concurrency Highlights

Combining the documentation of all modules, the following concurrency and performance characteristics deserve special attention:

1. **Task thread distribution**: pipeline glue (the no-argument versions of thenCompose/thenApply) runs on ForkJoinPool.commonPool; execute()/preExecute()/postExecute() run on task.getExecutor() (ordinary tasks default to commonPool, FetchTask uses the Download pool); all listener callbacks and onDone events **run synchronously on the completing thread and never switch to the UI thread automatically** — the UI side wraps them itself with Schedulers.androidUIThread().execute(...). Only progress/message property updates are automatically merged and posted to the main thread through InvocationDispatcher.
2. **EventBus synchronous dispatch**: all handlers **run synchronously on the caller thread**, with no thread switching guarantee at all; fireEvent is synchronized and calls handlers in HIGHEST→LOW order; the WeakListener of registerWeak is not the same instance as the original consumer, so unregister(consumer) cannot remove the weak registration.
3. **DownloadProviderWrapper proxy reuse**: the same component type reuses the same proxy ComponentVersionList instance, otherwise refresh merging and reading would land on different instances.
4. **CacheRepository.storages concurrency fix**: it has been changed from HashMap to ConcurrentHashMap, eliminating the write race of computeIfAbsent inside the read lock.
5. **DownloadManager.onStop**: the comment explicitly requires not calling removeTaskListener in onStop, because AsyncTaskExecutor is concurrently traversing the non-thread-safe listener list and would throw a CME.
6. **Task.cancel race window**: the source comment explains the race window between cancellation and size verification; an IOException is thrown only when the size is insufficient.
7. **SkinTextureLoader rewrite**: the old fakefx ObjectBinding chain had an overwrite race across three thread callbacks, causing it to probabilistically stick on the default skin; it is now solved with a generation number + main thread callback + account.textures invalidation listener.
8. **GameOption static parameterMap/FileObserver**: they have been changed from static to instance level, and the observer is started only when a listener registers, avoiding multiple instances overwriting each other.
9. **GameVersionNumber parsing cost**: it depends on parsing versions.txt at class loading time to build a static table, so the first access is expensive.
10. **OSRestriction.allow() always false**: the Android host is not linux/windows/osx, and the consequence is that all libraries with OS rules are never applicable.

**Section sources**
- [01-fclcore-task-event-launch.md:60-78](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L60-L78)
- [04-fclcore-auth-download.md:77-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L77-L118)
- [09-com-mio.md:1-117](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L117)
- [05-fclcore-game-mod.md:1-91](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L91)

## Common Troubleshooting Guide

| Symptom | Possible cause | Troubleshooting suggestion |
|---|---|---|
| Device code login unresponsive for a long time | `OAuth.IS_CANCELED` was once misjudged as canceled; it is now volatile, but only one device code login is supported at a time | Confirm that logins are not started concurrently; check the `UnknownHostException` continue-polling weak network scenario |
| `latch.await()` blocks forever | The callback of the original `ClassicAccountLoginDialog` implementation never fires | Add the password re-login dialog; the Classic/OAuth accounts of AccountListItem.logIn block on a background thread with a CountDownLatch waiting for the dialog result |
| Download speed shows 0 or stutters | FetchTask.speedEvent dispatches SpeedEvent every second, emitting 0 even when nothing is downloading; the SpeedEvent subscription uses WeakEvent and leaks the registration | Check whether TaskDialog.registerWeak is released on dismiss; do not call removeTaskListener in onStop |
| Task list does not refresh or gets stuck | `EventBus.fireEvent` INFO logging is very noisy when the volume is large; exceptions thrown by handle are swallowed | Lower the log level and observe the EventBus call stack |
| No data can be read after refreshing the version list | The `DownloadProviderWrapper` proxy and the real provider instance are inconsistent | Confirm that after the refresh completes the real provider results are putAll into the proxy |
| Mod list ANR | Repeated loadVersion for the same version is not skipped | Ensure `ModListPage` skips the same version directly, with incremental loading BATCH_SIZE=16 |
| Remote mod queries are always lost | The remote info query of RemoteModListAdapter hangs on onViewAttachedToWindow rather than onBindViewHolder | Confirm the 200ms debounce delay + a Job recorded per fileName + cancellation on detach |
| Rapid taps on the favorites page read stale state | FavoriteManager writes to the database and immediately syncs memory without waiting for the Flow callback | Confirm that after the toggle writes to the database the in-memory mirror is synced immediately |
| Tasks disappear from the download panel too quickly | The DownloadManager comment warns against removing listeners in onStop | Check that the ListAdapter bind/unbind pairs the progress listeners strictly |
| Black screenshots / garbled background in night mode | JVMCrashActivity is cold-started in `:crash` | The applySavedNightMode timing is wrong; ThemeEngine.registerEvent must explicitly set the background color by theme; decide FLAG_SECURE according to allowScreenshots |
| Crash log too large | Anything larger than 8MB is refused for reading and the user is prompted to view it manually | Go through the share log flow |
| The Crash page does not identify Fabric problems | The regex captures the FabricGuiEntry.displayError block | Confirm that the log contains that section |
| Gamepad double response in SDL mode | Events are swallowed when SDL is not ready | Check the mutually exclusive handling of DirectGamepad and mapped mode |
| Floating controls misplaced | BaseInfoData per-mille conversion or snapPosition jitter | Check that setX/setY after post and the snapping correction enter the next frame baseline; confirm that the capitalized Movable key name and the ControlDirectionData.equals parameter types are correct |
| Skin preview stuck on the default skin | The old ObjectBinding race across three thread callbacks | Use the generation + main thread callback + textures invalidation listener of SkinTextureLoader |
| External login repeatedly downloads the jar endlessly | The AtomicBoolean and synchronized protection of AuthlibInjectorDownloader.checkUpdate | Confirm that the build_number comparison logic is not bypassed |
| Modrinth modpack update always throws CCE | The old configuration TypeToken misuses CurseManifest | Confirm that it has been corrected to the corresponding Modrinth type |
| Switching the download source has no effect | DownloadProviderWrapper.setProvider is not triggered | Confirm that DownloadProviders observes setting changes through FXUtils.observeWeak |

**Section sources**
- [01-fclcore-task-event-launch.md:1-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L106)
- [04-fclcore-auth-download.md:1-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/04-fclcore-auth-download.md#L1-L118)
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)
- [07-fcl-control.md:1-56](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md#L1-L56)
- [08-fcl-activity-game-setting.md:1-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L77)
- [09-com-mio.md:1-117](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md#L1-L117)
- [10-fclauncher-sdl.md:1-68](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md#L1-L68)

## Conclusion

The core of FoldCraftLauncher can be summarized as a four-layer structure: the entry and lifecycle layer (FCLApp/SplashActivity/MainActivity/JVMActivity) is responsible for the license agreement, permissions, runtime extraction and UI assembly; the launch orchestration layer (fclauncher + fclcore/launch/task/event) ports HMCL's task/event model into a DAG task system usable on Android, and starts OpenJDK in-process inside the Android process through FCLBridge; the domain core layer (fclcore/game, mod, auth, download) carries the four major business capabilities of versions, mods, authentication and download, coupled with each other through interfaces such as GameComponentType, Version, Argument, DownloadProvider and AccountFactory; the infrastructure and presentation layer (fclibrary, ui, control, com.mio) provides the page framework, the download panel, the floating control system and the new Kotlin DataStore/Room/StateFlow infrastructure.

Two coexisting status quos in the design deserve the most attention: **the two temporary page stacks of DownloadUI and FCLMultiPageUI** still coexist, so the calling side needs care when popping stacks across UIs; **the thread contract of the event bus and the task system** (events dispatched synchronously, task callbacks not automatically switching to the UI thread) requires explicit wrapping at every consumer, which is exactly the source of many earlier bugs. Stability maintenance around these two status quos should be included in routine regression together with the registerWeak removal limitation of the `event` package, `DownloadManager.onStop` thread safety and the `EventBus` log level.