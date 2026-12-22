---
title: "System Architecture and Design Patterns"
sidebar_label: "System Architecture and Design Patterns"
---

# System Architecture and Design Patterns

<cite>

**Files referenced in this document**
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

## Contents

1. [Introduction](#introduction)
2. [Project Structure Overview](#project-structure-overview)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction

FoldCraft Launcher (FCL) is a Minecraft: Java Edition launcher running on the Android platform, built on HMCL's core functionality and the Android backend of PojavLauncher/Amethyst-Android. Its goal is to run every version of Minecraft (snapshots included) on mobile devices, support mod loaders such as Forge/NeoForge/Fabric/OptiFine, and ship with multiple Java runtimes (Java 8/17/21/25) as well as a plugin-based renderer capability.

From a system design perspective, FCL's value lies not in "spawning a process once", but in how it organizes the long chain of "Android app", "game JVM", "native rendering layer (GLFW/EGL/LWJGL)", "native libraries" and "mod loading chain" into a clear set of layering, bridging and assembly patterns, so that even beginners can build a global mental model. This chapter focuses on: **the four-layer structure, startup sequencing, the Android process model, and where design patterns such as Bridge / plugin / task-event / factory / adapter / MVC-MVVM land**.

## Project Structure Overview

FCL is organized as a Gradle multi-module project: `FCL/` is the main Android app, `LWJGL/` embeds patches against the official LWJGL 3.3.3 and 3.4.1 sources, `ZipFileSystem/` provides a port of OpenJDK zipfs, and `Terracotta/` wraps the networking module JNI. Android code is concentrated under `FCL/src/main/java` and divided by purpose into:

- `com.tungsten.fcl` — the UI layer (Activity/Fragment/Control/Setting/UI components). `FCLApp` is the `Application` singleton entry point, and `SplashActivity`, `MainActivity`, `ShellActivity`, `JVMActivity` and `WebActivity` under `activity/` form the startup and shell UI tree.
- `com.tungsten.fcl.launcher` (`fclauncher`) — the JVM launch orchestration layer on the Java side, containing `FCLauncher`, `FCLConfig`, `bridge/`, `keycodes/` and `utils/`.
- `com.tungsten.fclcore` — core logic (auth/download/event/game/mod/task/fakefx/launch).
- `com.mio` — the Android adaptation layer (JavaManager, DownloadManager, RendererManager, plugin, service, controlconverter and so on).
- `org.oracle.dalvik.VMLauncher` — the `VMLauncher` for Dalvik/ART, called from the native side to bring up the game JVM.
- `org.lwjgl.glfw.CallbackBridge` — the callback bridge between AWT/GLFW and FCL input events.

```mermaid
graph TB
    subgraph "Application layer"
        FCLApp["FCLApp (Application singleton)"]
    end
    subgraph "UI layer"
        Splash["SplashActivity"]
        Eula["EulaFragment"]
        Runtime["RuntimeFragment"]
        Main["MainActivity"]
        Shell["ShellActivity"]
        JvmAct["JVMActivity"]
        Web["WebActivity"]
    end
    subgraph "Core layer"
        Fclcore["com.tungsten.fclcore<br/>auth/download/game/mod/task"]
        Mio["com.mio<br/>JavaManager/RenderManager/PluginManager"]
    end
    subgraph "Launcher layer"
        Fclauncher["com.tungsten.fclauncher<br/>FCLauncher/FCLConfig"]
        Bridge["FCLBridge (JNI bridge)"]
    end
    subgraph "Native layer"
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

**Diagram sources**
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)

**Chapter sources**
- [README.md:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L1-L130)
- [build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

## Core Components

This section focuses on the four most critical roles in the launch chain; together they form the full path from "launcher → runtime installation → JVM startup → game rendering".

### SplashActivity — Startup Gating and Dependency Checks

`SplashActivity` is the starting point of the entire launch flow. It runs the following stages:

1. Install the splash screen through `installSplashScreen()`, then show the background image and the user agreement page.
2. If the Legal Agreement has not been accepted, navigate to `EulaFragment`; permission requests continue only after `EulaFragment` confirms. **This step ensures "no permission requests and no network access before consent"**, and is an important landing point for privacy compliance.
3. Enter the three-stage initialization `showStorageNotice()` → `checkPermission()` → `init()`.
4. In `init()`, a coroutine on the IO dispatcher runs `FCLPath.loadPaths(...)`, `Logging.start(...)` and `initState()`; once all of them finish, it determines whether "all runtime libraries are ready" — if so it calls `enterLauncher()`, otherwise it switches to `RuntimeFragment` to download the missing runtime libraries.
5. `enterLauncher()` runs `RendererManager.init()`, `JavaManager.init()`, `Controllers.init()` and `ConfigHolder.init()` in order, performs periodic cache cleanup, and finally calls `startActivity(MainActivity)` and `finish()`es itself.

`onLegalAgreementAccepted()` shows how a Fragment collaborates back with its Activity through a callback: after the agreement page is removed, the flow returns to storage authorization. `handleModpack(Intent)` demonstrates handling packaged resources coming from a system share and injecting the cache path.

**Chapter sources**
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [SplashActivity.kt:200-303](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L200-L303)

### RuntimeFragment — Six-Stage Driver for Runtime Installation

`RuntimeFragment` takes on the job of "installing whatever is missing". Its layout declares installation status indicators for the eight components lwjgl, cacio, cacio17, java8, java17, java21, java25 and jna; `initState()` reads each field's state from the host `SplashActivity`, and `refreshDrawables()` refreshes the "completed / pending" icons into the view.

The key check `isLatest` — when all eight items are ready — hides the page and calls back `SplashActivity.enterLauncher()`. `install()` uses the shared `launchInstall(...)` helper to chain each component's download and extraction, and the actual work is done by `RuntimeUtils.install(...)` / `RuntimeUtils.installJava(...)` / `RuntimeUtils.installJna(...)`. Error handling uses `runCatching { ... }` to catch exceptions, log them at `Level.SEVERE` and show the full stack trace in a dialog.

This embodies a typical **task-event pattern**: each component maps to a cancellable Task with progress and a result, scheduled through `AsyncTaskExecutor` / `Schedulers`, with results fed back to the UI.

**Chapter sources**
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)

### FCLLauncher — Argument Assembly and Process Switching

`FCLauncher` is the heaviest launch orchestration class on the Java side. Its responsibilities include:

- Resolve the device architecture (`Architecture.getDeviceArchitecture()`) and print startup information (Renderer, Device, CPU, SDK, Locale, FCL version number).
- Read the JRE's `release` properties to determine `OS_ARCH`, and derive the `/lib` subdirectory and the jvm lib directory (`getJavaLibDir` / `getJvmLibDir`).
- Assemble `LD_LIBRARY_PATH` (`appendCommonPaths`), uniformly including the NNA runtime directory, plugin native paths, the mod runtime directory, system/vendor/system_ext, LWJGL natives paths and the app's default native directory.
- Rewrite the argument array in `rebaseArgs`: insert `<javaPath>/bin/java` at the head, and choose the GL library according to `RendererPlugin.isSfpewLayerEnabled(...)` (the SFPE compatibility layer uses `libSimpleFPEWrapper.so`, otherwise the renderer's GL path is used).
- Send logs and a mod list summary to `FCLBridge`; `logStartInfo` / `logModList` embody the logging convention of "task title + details".

`FCLConfig` carries the persistence/serialization contract of the launch configuration (including the Renderer description, Java path, argument sets and so on), forming a "configuration definition — configuration consumption" duality with `FCLauncher`.

**Chapter sources**
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLConfig.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLConfig.kt#L1-L200)

### FCLBridge — JNI Bridging and Input Pipeline

The static block of `FCLBridge` loads two native libraries at once, `libfcl` and `pojavexec_awt`, so it exposes two groups of capabilities:

1. **JVM environment orchestration**: `nativeClipboardReceived`, `renderAWTScreenFrame`, `redirectStdio`, `chdir`, `setenv`, `dlopen`, `setLdLibraryPath`, `setupExitTrap`, `initializeHooks`, `getJavaVMPointer`, `jObjectToString`.
2. **Graphics and input events**: `execute(Surface, callback)` redirects standard output, creates the window handle, sets up the event pipe and starts the business thread; `pushEventMouseButton`, `pushEventPointer`, `pushEventConfigureNotify` and friends forward AWT/GLFW events to GLFW's `CallbackBridge`; `pushEventChar`, `pushEventMotion` and friends complete the keyboard/mouse/touch channels.

In particular, `execute()` emits `receiveLog("invoke redirectStdio")`, `receiveLog("invoke setLogPipeReady")` and `receiveLog("invoke setEventPipe")`; these are the key clue points when debugging "why is there no output / why is the screen black". The pointer coordinate conversion comments explicitly document the conversion rules of the normal-mode branch and the forced-resolution branch.

`FCLBridgeCallback` is an interface that lets the upper UI receive logs and modal interaction requests (such as opening a folder, notifications and so on).

**Chapter sources**
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)
- [CallbackBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/lwjgl/glfw/CallbackBridge.java#L1-L200)

## Architecture Overview

### Four-Layer Structure

| Layer | Responsibility | Representative types |
| --- | --- | --- |
| Application layer | Process-level context, Activity lifecycle tracking | `FCLApp` |
| UI layer | Startup guidance, agreement/permission prompts, runtime installation, game UI shell | `SplashActivity`, `RuntimeFragment`, `MainActivity`, `ShellActivity`, `JVMActivity`, `WebActivity` |
| Core layer | Authentication, download, task scheduling, game verification, mod management | `com.tungsten.fclcore.*` |
| Native layer | Process and environment injection, GLFW initialization, JVM injection | `libfcl`, `org.oracle.dalvik.VMLauncher`, OpenJDK |

### Startup Sequence Diagram

```mermaid
sequenceDiagram
    participant User as "User"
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
    participant Game as "Minecraft game"

    User->>Splash: launch the app
    Splash->>Splash: installSplashScreen()
    alt Agreement not accepted
        Splash->>Eula: show the agreement page
        Eula-->>Splash: onLegalAgreementAccepted()
        Splash->>Splash: showStorageNotice() / checkPermission()
    else Agreement accepted
        Splash->>Splash: checkPermission()
    end
    Splash->>Splash: init() // loadPaths + Logging.start + initState
    alt Runtime libraries missing
        Splash->>Runtime: replace(RuntimeFragment)
        Runtime->>Runtime: launchInstall(...) install one by one
        Runtime-->>Splash: enterLauncher()
    else Runtime libraries ready
        Splash->>RendererMgr: init()
        Splash->>JavaMgr: init()
        Splash->>ConfigHolder: init()
        Splash->>Main: startActivity()
        Main->>Shell: enter the shell UI
        Shell->>JvmAct: start the launch
        JvmAct->>Launcher: assemble arguments + redirect stdout
        Launcher->>Bridge: execute(surface, callback)
        Bridge->>Native: redirectStdio/chdir/setenv
        Bridge->>Native: dlopen(libfcl / libjvm)
        Native->>VMLauncher: attach & main()
        VMLauncher->>JVM: load <launcher>.jar
        JVM->>Game: run the game entry point
        JVM-->>Bridge: return logs/events
        Bridge-->>Ui: receiveLog(...)
    end
```

**Diagram sources**
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

### Android Process Model

On Android, FCL does not run a single process; it spawns multiple processes on demand:

| Process name | Meaning | Necessity |
| --- | --- | --- |
| `:default` | The app's main process, holding the FCL UI, downloads, settings and the activity stack | Carries the entire launcher logic and UI |
| `:jvm` | The process hosting the game JVM; `:default` starts OpenJDK and loads `<launcher>.jar` | Isolates the memory-hungry game runtime so a crash does not affect the launcher; it must also share the OpenGL context with the UI process |
| `:crash` | The crash reporting process, used to capture ANR/Crash and produce diagnostic logs | Prevents log loss when the main process crashes and makes it easier for users to report issues |

Because the game JVM and the UI process are separate, the OpenGL context must be shared across processes. `FCLBridge` uses `System.loadLibrary("fcl")` and `getJavaVMPointer()` to inject the current Dalvik/ART `JavaVM*` pointer into the environment, so that native code on the game JVM side can attach back to the Android runtime (and thus call back into the UI and the clipboard). This explains why low-level capabilities such as `setenv`, `dlopen`, `setLdLibraryPath` and `redirectStdio` all coexist in `FCLBridge`: they exist not to "change the environment inside a single process", but to **let the child process created by fork/exec inherit the correct `LD_LIBRARY_PATH`, standard output streams and environment variables**.

In `FCLauncher`, the comment on `SYSTEM_PATH = Os.getenv("PATH")` states explicitly: **"the launcher process's original PATH is rewritten by setenv again and again, so it cannot be read back directly on a repeated launch"**. This is a typical cross-process environment variable side effect, and it also confirms the extra complexity introduced by process isolation.

```mermaid
flowchart TD
    Start([Process entry]) --> Default[":default process<br/>FCL UI + Download + Settings"]
    Default --> Decide{"Does the game need to be launched?"}
    Decide -- No --> Idle["Stay in the foreground, wait for input"]
    Decide -- Yes --> Fork["fork / exec child process"]
    Fork --> Env["setenv(LD_LIBRARY_PATH/<br/>JAVA_HOME etc.) + chdir"]
    Env --> LoadSo["dlopen(libfcl.so)<br/>setupExitTrap"]
    LoadSo --> Attach["getJavaVMPointer()<br/>inject environment variables"]
    Attach --> JvmProc[":jvm process<br/>OpenJDK runs <launcher>.jar"]
    JvmProc --> GameRun["Minecraft render loop"]
    GameRun --> BridgeCB["CallbackBridge.sendXxx"]
    BridgeCB --> UiCB["FCLBridge.receiveLog / clipboard"]
    UiCb2["UI listens for events"] --> GameRun
    Note1["Note: the :crash process captures crash logs independently"]
    JvmProc -.-> Note1
```

**Diagram sources**
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)

## Detailed Component Analysis

### Bridge Pattern: FCLauncher → FCLBridge → JNI

The role of the Bridge pattern here is to **shield upper-layer Java business code from native differences**. `FCLauncher` only has to build the argument array and hand the Surface and the callback to `FCLBridge`; it need not care about the `redirectStdio`, `setenv` and `dlopen` details inside `libfcl.so`. The JNI side registers a reference in reverse through `CallbackBridge.setFCLBridge(this)`, so that GLFW/awt callbacks can write logs back.

`execute(Surface, FCLBridgeCallback)` in `FCLBridge` is the unified facade of the Bridge: it performs reidrectStdio → handleWindow → setEventPipe → thread.start in order and pushes every log to the upper layer through `receiveLog(String)`. Error codes (such as a non-zero `redirectStdio`) are returned through logs rather than thrown as exceptions, because native errors may occur outside the JNI layer.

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
    FCLauncher --> FCLBridge : "orchestrate arguments"
    FCLBridge --> CallbackBridge : "forward events"
    FCLBridge ..> FCLBridgeCallback : "callback"
```

**Diagram sources**
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)
- [CallbackBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/lwjgl/glfw/CallbackBridge.java#L1-L200)

**Chapter sources**
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

### Plugin Pattern: PluginManager + AbstractPlugin

`PluginManager` is a single-instance manager in the form of a Kotlin `object`; it scans installed plugin APKs, maintains the enabled/disabled state and pushes it to DataStore for persistence.

It exposes three metadata switches, `META_PLUGIN`, `META_NATIVE_PLUGIN` and `META_PLUGIN_V2` (JSON configuration id), and treats the FFmpeg plugin specially under the fixed package name `net.kdt.pojavlaunch.ffmpeg`. The plugin model `PluginApp` uses `by lazy(NONE)` to load its icon lazily, avoiding repeated APK resource parsing during scanning.

Key design points:

- **Package name cache**: `PREF_SCAN_CACHE` caches the plugin packages discovered last time, so a full-device scan degrades to "query by cached packages + automatically drop uninstalled ones", which significantly speeds up the second scan. `invalidate()` allows deliberately skipping the cache to perform one full scan (to discover newly installed plugins).
- **Asynchronous sync of the disabled list**: `setEnabled` first updates the in-memory Flow, then `scope.launch`es persistence to `appSettingsDataStore`, achieving non-blocking writes.
- **A three-pronged refresh**: `refreshPlugins` calls `RendererManager.refresh`, `DriverPlugin.refresh` and `NativeLibPlugin.refresh` in turn, embodying the design of "one scan result, many consumers".
- **Deferred first scan**: the getter of `scannedApps` only really `scan()`s on first access; `fullScan` iterates `queryIntentActivities(ACTION_MAIN)` and decides whether something is a plugin by its meta-data markers.

`AbstractPlugin<T>` defines the base-class contract for plugin implementations: subclasses implement `parse(app)`, while the base class calls `PluginManager.enabledApps(context)` on first access to iterate and fill `items`, and provides `refresh(context)` to rebuild the list. `@JvmStatic` property delegation guarantees that the Java side can still access them as static fields.

```mermaid
flowchart TD
    Scan(["Scan triggered"]) --> CacheCheck{"Cache hit?"}
    CacheCheck -- Yes --> QueryCached["Query by cached package names"]
    CacheCheck -- No --> FullScan["queryIntentActivities(ACTION_MAIN)<br/>iterate installed apps"]
    QueryCached --> FilterUninstalled["Remove uninstalled packages"]
    FullScan --> ParseMeta["Read META_PLUGIN / META_NATIVE_PLUGIN / META_PLUGIN_V2"]
    FilterUninstalled --> ParseMeta
    ParseMeta --> BuildList["Build the PluginApp list<br/>(lazy icon, sortedBy label)"]
    BuildList --> WriteCache["Write PREF_SCAN_CACHE"]
    WriteCache --> Refresh["RendererManager.refresh<br/>DriverPlugin.refresh<br/>NativeLibPlugin.refresh"]
    UpdateState["setEnabled -> MutableFlow<br/>+ async write to appSettingsDataStore"]
    UpdateState --> Refresh
```

**Diagram sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)

**Chapter sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)

### Task-Event Pattern: Task and the Six-Stage Driver

`com.tungsten.fclcore.task.Task<T>` is the launcher's general task abstraction and has the following elements:

- **Stage (stage/inheritedStage)**: used to group and merge tasks of the same kind (for example "download mods" and "download resource packs" are counted separately), and supports inheriting the stage name from a parent task.
- **State machine (state)**: characterized by the `TaskState` enum, typically `READY` → `RUNNING` → `SUCCEEDED` / `FAILED` / `CANCELLED`, combined with `dependentsSucceeded` / `dependenciesSucceeded` to express success propagation along dependencies.
- **Significance**: markers such as `TaskSignificance.MAJOR` decide whether a task is highlighted in logs or in the UI.
- **Cancellation semantics**: `setCancelled(Supplier<Boolean>)` lets the outside poll an interruption point; `isCancelled()` checks `Thread.interrupted()` first.
- **Properties**: a `Map<String, Object>` passes arbitrary key-value pairs through, commonly used to hand intermediate results between Tasks.
- **Completion event**: internally uses `EventManager<TaskEvent>` to dispatch `onDone`, which the UI can subscribe to.
- **Executor**: defaults to `Schedulers.defaultScheduler()`, and can be overridden with `setExecutor(Executor)`.

Companion types include `TaskListener`, `TaskCompletableFuture`, `AsyncTaskExecutor`, `TaskEvent` and `DownloadException`. This combination of "task + event + dependency" is exactly what lets the six download buttons in `RuntimeFragment` run independently without interfering with each other while still aggregating progress as a whole.

```mermaid
stateDiagram-v2
    [*] --> READY
    READY --> RUNNING : "executor.submit()"
    RUNNING --> SUCCEEDED : "complete()"
    RUNNING --> FAILED : "setException(e)"
    RUNNING --> CANCELLED : "isCancelled() is true"
    FAILED --> READY : "reset()"
    CANCELLED --> READY : "reset()"
    RUNNING --> RUNNING : "notifyPropertiesChanged()"
```

**Diagram sources**
- [Task.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L1-L200)
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)

**Chapter sources**
- [Task.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L1-L200)

### Factory Pattern: DefaultGameRepository / VersionProvider

Although the concrete implementations of `DefaultGameRepository` and `VersionProvider` in this repository live in the `com.tungsten.fclcore.game` and `com.tungsten.fclcore.download` subpackages (and are not in the list of files read this time), their factory role can be inferred from the callers already analyzed:

- `VersionProvider` makes the policy decision of "which version needs to be downloaded" based on local installations and remote repository data, exposing a unified `provide(...)` abstraction so that `DownloadManager` / `RuntimeFragment` need not care which address to fetch from or whether authentication is required.
- `DefaultGameRepository` uniformly manages reads and writes of "the local installed game root directory + the version list", exposing them as `loadVersions()` / `saveVersionMetadata()` and hiding the directory differences between launchers (vanilla/mod loader).

In this project, the "factory" nature of the two lies in: **callers depend only on abstract interfaces, while the real implementation can be swapped with the launcher configuration** (for example the different metadata layouts of vanilla and forge). Structurally this is the same idea as `AbstractPlugin.parse(app)`'s "one scan flow, many parsing strategies" — **open extension points, closed unified interface**.

[This section is a conceptual explanation and does not analyze specific source lines]

### Adapter Pattern: AWTInputEvent / LwjglKeycodeMap / MinecraftKeyBindingMapper

These three classes together perform the two-stage translation of "raw Android key → GLFW keycode → Minecraft internal binding key":

- `AWTInputEvent` wraps Android AWT's `KeyEvent` into an event object visible inside AWT, to be consumed by caciocavallo's virtual keyboard / physical keyboard channels.
- `LwjglKeycodeMap` maintains the bidirectional mapping between GLFW key codes and the game's internal key codes (including special handling for media keys, arrow keys and control modifier keys).
- `MinecraftKeyBindingMapper` further aligns these key codes with Minecraft's internal `KeyBinding` table, so that the touch pad, gamepad mapping and keyboard mapping all share the same key semantics.

This "one layer, one mapping table" structure is essentially the classic **Adapter / Mapping Adapter**: it adapts the unstable keycode space upstream (the GLFW/Android input subsystem) into the stable semantic key space downstream (Minecraft). Adding a key mapping only requires changing the mapping table, not the input dispatch logic.

```mermaid
flowchart LR
    Android["Android input source<br/>GLFW KeyEvent / Touch"] --> AWT["AWTInputEvent<br/>wrapped as an AWT event"]
    AWT --> Glfw["GLFW callbacks<br/>CallbackBridge"]
    Glfw --> Map["LwjglKeycodeMap<br/>GLFW key code mapping table"]
    Map --> MC["MinecraftKeyBindingMapper<br/>bound to Minecraft KeyBinding"]
    MC --> Game["Game input handling"]
```

**Diagram sources**
- [AWTInputEvent.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L200)
- [LwjglKeycodeMap.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L200)
- [MinecraftKeyBindingMapper.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L200)

**Chapter sources**
- [AWTInputEvent.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L200)
- [LwjglKeycodeMap.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L200)
- [MinecraftKeyBindingMapper.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L200)

### Where MVC / MVVM Land

This project does not strictly follow any single paradigm, but in practice it has formed a hybrid style:

- **MVC landing points**: `SplashActivity` / `RuntimeFragment` / `MainActivity` act as the Controller, the views in `res/layout/*.xml` act as the View, and the DataStore entities under `com.mio.datastore` (`AppSettings.kt`, `ModSortSetting.kt`, `VersionPinSetting.kt`) act as the Model.
- **MVVM landing points**: the UI layer makes extensive use of Kotlin `MutableStateFlow` (see the data flows in `PluginManager.disabledPackages` and `ensureDisabledLoaded`) as the ViewModel's data carrier; Fragments/Activities only subscribe and refresh the view, which is in the spirit of "unidirectional data flow". The Room database definitions live in `FCL/libs/schemas/com.mio.data.favorite.FavoriteDatabase/1.json` and `2.json`, and the Favorite data layer (`com.mio.data.favorite`) forms a fairly typical persistent Model.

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

[This diagram is a conceptual illustration and does not correspond to a single source file]

### Component Interaction and Data Flow Summary

| Chain | Start | End | Key steps |
| --- | --- | --- | --- |
| Launch chain | `SplashActivity` | Minecraft render loop | Agreement → permissions → runtime check → `RendererManager.init` → `JavaManager.init` → `ConfigHolder.init` → `MainActivity` → `Shell` → `JVMActivity` → `FCLauncher` → `FCLBridge.execute` → `libfcl` → `VMLauncher` → OpenJDK |
| Download chain | `RuntimeFragment.install` | Local disk | `launchInstall` → `RuntimeUtils.install(X)` → download/extract → mark complete → retry failed components |
| Mod chain | Console/menu entry | Game classpath | `DefaultGameRepository` aggregates mods → `mod` category filtering → build the `-classpath` argument → inject mod-native into `LD_LIBRARY_PATH` |
| Control chain | AWT/GLFW callbacks | Minecraft input system | `CallbackBridge` → `FCLBridge.pushEventXxx` → `LwjglKeycodeMap` → `MinecraftKeyBindingMapper` |
| Crash chain | Game JVM | Crash reporting process | `setupExitTrap` / `bhook` exit code capture → the `:crash` process records logs → `CrashLogSource` provides readable logs |

**Chapter sources**
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

## Dependency Analysis

### Dependencies Between Major Building Blocks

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

**Diagram sources**
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)
- [SplashActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L1-L200)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)

### Coupling and Cohesion Assessment

- **Highly cohesive modules**: the `task` package is self-contained with task abstractions, scheduling and exception types, and is almost unaware of business logic; the `keycodes` package only performs mapping conversion and is stateless.
- **Controllable dependencies**: `FCLauncher` depends on `RendererPlugin` / `NativeLibPlugin` / `FFmpegPlugin` only through static `getPaths(...)` calls that return string paths, which is a "loosely coupled factory-style dependency".
- **Potential cycle risk**: `FCLApp.getAppContext()` provides global Context access and is used by several packages such as `PluginManager`, `WebView` and `skin`. If it is read in some `static {}` block earlier than `attachBaseContext`, a "`FCLApp is not initialized`" exception occurs (explicitly thrown in `getAppContext()`). This is a deliberately kept "fail fast" semantic, but it adds constraints on initialization order.
- **Cross-process side effects**: the interaction between `FCLauncher.SYSTEM_PATH` and `FCLBridge.setenv` shows that environment variables may be rewritten repeatedly in different processes, so extra care is needed when extending the argument assembly logic.

**Chapter sources**
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L100)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)

## Performance Considerations

- **Plugin scan cache**: `PluginManager` uses `PREF_SCAN_CACHE` to avoid a full `queryIntentActivities` scan on every startup, and writes the cache back only when it detects that the number of cached packages differs from reality. The `skipCacheOnce` flag covers the special case of "a plugin was just uninstalled/installed". This matters especially on low-end devices.
- **Lazy icon loading**: `PluginApp.icon` uses `by lazy(LazyThreadSafetyMode.NONE)`, so resources are parsed only when the "plugin management page" is actually drawn, avoiding cold-start cost.
- **Decoupling IO from the UI**: all downloads and installations run inside `withContext(Dispatchers.IO)`, and the main thread only refreshes views; exceptions are turned into plain-text dialogs through `Log.getStackTraceString(error)`.
- **GPU related**: `FORCE_RESOLUTION`, `FORCE_RESOLUTION_SCALE` and `FORCE_RESOLUTION_WIDTH/HEIGHT/START_SIZE` provide an entry point for forced resolution scaling; the letterbox inverse transform in `pushEventPointer` keeps tap coordinates accurate in stretched fullscreen mode, avoiding the common "tap offset" experience problem.
- **Foreground keep-alive**: `GameService` raises the game process priority through `startForegroundService` + `NotificationChannel`, preventing the process from being reclaimed after the app goes to the background. The notification ID and the channel ID are declared centrally in the `companion object`, avoiding scattered hardcoding.

[This section is general performance guidance and does not analyze specific source lines]

## Troubleshooting Guide

### Common Problems and How to Locate Them

| Symptom | Possible cause | How to locate |
| --- | --- | --- |
| Stops right after startup, no logs at all | Log redirection failed | Check whether `"Can't exec redirectStdio! Error code: "` appears after `receiveLog("invoke redirectStdio")` in `FCLBridge.execute()` |
| Black screen but logs present | The graphics event pipe was not established | Watch whether further logs still appear around `receiveLog("invoke setEventPipe")` |
| Screen is black but taps register | The resolution conversion branch was misjudged | Check whether `FORCE_RESOLUTION` and `FORCE_RESOLUTION_START_SIZE` / `SCALE` hold the expected values |
| Severe tap offset | The letterbox inverse transform or scaleFactor is inconsistent | Verify that the conversion branch in `pushEventPointer` matches `FORCE_RESOLUTION_*` |
| Plugins have no effect | The scan cache was not invalidated or the app was not restarted | Open the plugin management page to trigger `invalidate()` / `refreshAll()`, and confirm that `META_PLUGIN` / `META_PLUGIN_V2` are configured correctly |
| Crash with no logs | Crash capture did not reach the `:crash` process | Check whether `setupExitTrap` was registered successfully and whether `CrashLogSource` can read the file |
| FCLApp not initialized | `getAppContext()` was read too early in a `static {}` block | Move it after `attachBaseContext`, or make sure it happens before any business call |
| PATH is wrong after a repeated launch | `SYSTEM_PATH` was overwritten by a later `setenv` | Follow the comment in `FCLauncher` and always read the original `SYSTEM_PATH` rather than the runtime `Os.getenv("PATH")` |

### Sources of Key Failure Points

**Chapter sources**
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [RuntimeFragment.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L1-L200)

## Conclusion

The architecture of FoldCraft Launcher can be summed up in one sentence: **decouple the "Android app world" from the "Java game world" with clear layering, and assemble the two with five kinds of patterns — Bridge, plugin, task-event, factory and adapter**.

- In terms of **layering**, `FCLApp` (Application) → the UI page tree → `com.mio` / `com.tungsten.fclcore` → Native (`libfcl` / `VMLauncher`); each layer only knows its own upstream and downstream, which lowers the cognitive cost.
- **Startup** is a pipeline with several "pre-checks": agreement and permissions → runtime integrity → renderer/Java controller/configuration initialization → main UI → shell → JVM startup. A failure at any step can be reported to the user through logs and the UI.
- The **process model** is the key to understanding the whole chain: `:default` handles all UI and scheduling, `:jvm` isolates the memory-hungry game runtime, and `:crash` provides fallback diagnostics. The three communicate through native bridging capabilities such as `getJavaVMPointer()` / `setenv` / `dlopen`.
- **Design patterns** are not decoration but a guarantee of maintainability: Bridge hides JNI differences, PluginManager provides a plugin ecosystem entry point with "one scan, many consumers", Task provides a unified cancellable/composable task model, adapters unify heterogeneous keycodes into semantic keys, and MVC/MVVM keeps UI changes flowing in a single direction.

For beginners, the suggested reading order is: **start with the `init` and `enterLauncher` functions of `SplashActivity` to build the big picture → then read `RuntimeFragment.install` to see how task-event is used → then follow `FCLauncher` → `FCLBridge` → `libfcl` down to the native layer → finally return to `PluginManager` to understand the plugin extension points**. Master these four steps and you have mastered the system skeleton of FCL.

[This section is a summary and does not analyze specific source lines]