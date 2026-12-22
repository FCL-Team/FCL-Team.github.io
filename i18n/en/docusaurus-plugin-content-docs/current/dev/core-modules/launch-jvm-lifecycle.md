---
title: "Launch system and JVM lifecycle"
sidebar_label: "Launch system and JVM lifecycle"
---

# Launch system and JVM lifecycle

<cite>

**Files referenced in this document**   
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

## Contents
1. Introduction  
2. Launch entry points in the project structure  
3. Core components overview  
4. Architecture overview  
5. Detailed component analysis  
6. Dependency analysis  
7. Performance and lifecycle considerations  
8. Common issue troubleshooting  
9. Conclusion  

## Introduction

The launch system of FoldCraft Launcher on Android consists of a set of Activities, Fragments, the Application, a bridge layer and a native command-line entry point, each with clearly separated responsibilities. Its design goals are:

- During startup, perform only the necessary user agreement confirmation, storage permission explanation, runtime extraction and configuration initialization;
- Keep the main game UI as a lightweight vertical ViewPager2 container whose pages are destroyed on recycling and retain no state;
- Converge both games and external Jar programs into `JVMActivity`, driving native graphics output uniformly with `TextureView` and `SurfaceTexture`;
- Let the Java-layer `FCLBridge` cooperate with the native-layer `libfcl.so` and OpenJDK JLI inside the same Android application process, avoiding forking an OS child process for every game run.

This document focuses on the complete path that starts from `FCLApp`, goes through `SplashActivity` and `MainActivity`, and finally enters `JVMActivity`, and analyzes the memory and lifecycle constraints at each stage.

## Launch entry points in the project structure

The code involved in the launcher startup stage is mainly located in the following places:

| Layer | Main responsibility | Typical file |
|---|---|---|
| Application context | Provides the singleton context and holds the weak reference `currentActivity` | [FCLApp.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java) |
| Onboarding page | User agreement, permission explanation, runtime checks and extraction | [SplashActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt) |
| Agreement page Fragment | Shows the agreement document on first launch; no network access and no permission request before consent | [EulaFragment.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java) |
| Runtime check Fragment | Checks LWJGL, Cacio, each Java version and JNA, extracting them as needed | [RuntimeFragment.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt) |
| Main UI Activity | A vertical ViewPager2 hosting 8 UI pages | [MainActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt) |
| UI manager | Registers the 8 page factories and manages creation and recycling | [UIManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt) |
| Game container Activity | Starts the JVM through `TextureView` + SurfaceTexture | [JVMActivity.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java) |
| Shell command-line tool | Interactive shell entry point under the local files root directory | [ShellActivity.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/ShellActivity.java) |
| Java–Native bridge | `System.loadLibrary("fcl")`, execution arguments, Surface passing | [FCLBridge.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java) |
| Native JVM entry point | `dlopen libjli.so`, calls `launchJVM` | [jre_launcher.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c) |
| Native global state | Exposes the escape namespace so that other native modules can access it | [global_state.h](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/global_state.h) |

This layering keeps the four kinds of entry points — user onboarding, main UI presentation, game rendering container and external Jar tools — independent of each other, while they share underlying capabilities such as `FCLBridge`, `ConfigHolder`, `Controllers` and `FCLPath`.

```mermaid
flowchart TD
    App["FCLApp<br/>Provides static context and weak Activity reference"] --> Splash["SplashActivity<br/>User agreement → permissions → runtime checks"]
    Splash --> Eula["EulaFragment<br/>First confirmation of the legal document"]
    Splash --> Runtime["RuntimeFragment<br/>LWJGL / Cacio / Java / JNA"]
    Eula --> Splash
    Runtime --> Launcher["enterLauncher()<br/>Initialize Renderer / Java / Controllers / ConfigHolder"]
    Launcher --> Main["MainActivity<br/>ViewPager2 hosting 8 pages"]
    Main --> Game["JVMActivity<br/>Game executor"]
    Main --> Jar["JVMActivity<br/>Jar executor"]
    Main --> Shell["ShellActivity<br/>Internal command-line entry point"]
    Game --> Bridge["FCLBridge<br/>Interaction between Java and libfcl.so"]
    Bridge --> Native["libfcl.so<br/>dlopen libjli.so<br/>launchJVM"]
```

**Diagram sources** 
- [FCLApp.java:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L20-L40)
- [SplashActivity.kt:100-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L100-L190)
- [EulaFragment.java:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java#L100-L140)
- [RuntimeFragment.kt:60-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L60-L130)
- [MainActivity.kt:270-295](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L270-L295)
- [JVMActivity.java:100-360](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L360)
- [FCLBridge.java:100-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L220)
- [jre_launcher.c:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L160-L200)

**Section sources**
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

## Core components overview

### FCLApp: lightweight Application

`FCLApp` extends `Application` and maintains a weak reference to the current foreground Activity through `ActivityLifecycleCallbacks`. Its key design points are as follows:

| Behavior | Implementation | Design rationale |
|---|---|---|
| Provides the global context | `getAppContext()` returns the static `instance` | Assigned in `attachBaseContext`, earlier than any `Activity` or `ContentProvider` |
| Provides the foreground Activity | `getActivity()` reads the weak reference | Avoids the memory leak caused by `Application` holding a strong reference to an Activity |
| Updates currentActivity | Listens to `onActivityCreated` and `onActivityStarted` | Ensures that it always points to the most recently visible Activity |
| Releases the reference | Clears the same instance in `onActivityDestroyed` | Prevents a lingering reference from making the Activity uncollectable |
| Strict mode switch | `enabledStrictMode()` reserves Network/Disk/Lifecycle detection | Helps during development to find disk and network calls on the main thread; currently disabled by default |

Among these, `WeakReference<Activity>` is the key to avoiding Activity leaks: even if some later call to `FCLApp.getActivity()` returns null, it does not prevent the original Activity from being destroyed.

**Section sources**
- [FCLApp.java:1-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L1-L103)

### SplashActivity: onboarding flow

`SplashActivity` is the onboarding hub of the whole launcher. Its onboarding order is as follows:

1. **User agreement first**: if the legal document has not been accepted, replace with `EulaFragment` first.
2. **Continue only after consent**: `EulaFragment` calls back `onLegalAgreementAccepted()` when the user agrees.
3. **Explain storage usage on first launch**: `showStorageNotice()` shows the notice only once and records the preference after confirmation.
4. **Authorization dialog and permission check**: `checkPermission()` decides whether to jump to initialization or exit directly.
5. **Initialize logging and paths**: `init()` loads `FCLPath`, starts logging and runs `initState()` on coroutine IO.
6. **Enter the installer or the main UI**: if all components are ready, call `enterLauncher()`; otherwise go to `start()` and show `RuntimeFragment`.
7. **Launcher initialization**: `RendererManager.init()`, `JavaManager.init()`, `Controllers.init()` and the fallback `ConfigHolder.init()`, and finally start `MainActivity` and finish.

Notably, `ConfigHolder.init()` inside `enterLauncher()` wraps exceptions with `runCatching`, so a corrupted configuration file does not interrupt the main launcher flow; a warning is logged instead.

**Section sources**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [ConfigHolder.java:40-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L40-L80)

### MainActivity and UIManager: 8 vertical pages

`MainActivity` is the main UI Activity, and `UIManager` is responsible for hosting 8 UI pages with `ViewPager2`:

- `MainUI`
- `ManageUI`
- `DownloadUI`
- `ControllerUI`
- `MultiplayerUI`
- `SettingUI`
- `AccountUI`
- `VersionUI`

The page management mechanism of `UIManager` has several important properties:

| Mechanism | Behavior |
|---|---|
| Page array | `uiRegistry` has a fixed length of 8 and stores UI instances by position |
| Factory list | `factories` maps page construction lambdas by position |
| Lazy creation | If `getUI(position)` is empty, create a new instance and call `onCreate()` |
| Cleared on recycling | `onViewRecycled` calls `destroyUI(position)` to null it out |
| View binding | `onBindViewHolder` first detaches `contentView` from its old parent and then puts it into the new container |
| Horizontal animation | `onPageSelected` fades in the target page and translates it upward over 250 ms |
| Vertical switching | `pager.orientation = VERTICAL`, swipe gestures disabled, switching only through the menu |
| Position not saved | `isSaveEnabled = false`, restarting from the home page after recreation |

This means pages have no cross-process style state persistence and are better suited to page-level transient UI; actual data is usually restored through independent storage such as ViewModel, `Profiles` and `Versions`.

**Section sources**
- [MainActivity.kt:120-295](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L120-L295)
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)

### JVMActivity: unified container for games and Jars

`JVMActivity` serves two kinds of runs at the same time:

1. **Game mode**: `MenuType.GAME`, providing controller settings, screenshots, magnifier and other features through `GameMenu`.
2. **Jar executor mode**: `MenuType.JAR_EXECUTOR`, providing a log window and AWT input simulation through `JarExecutorMenu`.

It obtains `surfaceTexture` through `TextureView.SurfaceTextureListener`, builds the native `Surface`, and then triggers game execution with `FCLBridge.execute(surface, callback)`. `static fclBridge` ensures that one Activity instance corresponds to only one native game session, avoiding repeated dlopen, repeated SDL initialization and repeated JVM launch.

**Section sources**
- [JVMActivity.java:1-360](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L1-L360)
- [JarExecutorHelper.java:40-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/JarExecutorHelper.java#L40-L90)

### ShellActivity: internal command-line entry point

`ShellActivity` is a simple but practical internal tool: it uses the parent directory of the launcher's `FILES_DIR` as the working directory, provides a log window and an editable box for typing commands, hands them to `ShellUtil` after Enter, and supports `clear` to empty the log. This entry point is suitable for debugging, script export or manually locating runtime files.

**Section sources**
- [ShellActivity.java:1-104](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/ShellActivity.java#L1-L104)

### FCLBridge: Java to native bridge

`FCLBridge` takes on the following responsibilities:

- Statically load `libfcl.so` and `pojavexec_awt`;
- Expose native capabilities such as `setenv`, `chdir`, `redirectStdio`, `dlopen` and `setLdLibraryPath`;
- Hand the Surface, log callback, thread and cleanup hook to native through `execute(surface, callback)`;
- Inject itself and the Cleanroom state into `CallbackBridge` so that the native side can send events back;
- Unify screen-to-game coordinate conversion, button events, cursor control and forced resolution parameters.

For crash handling, the native side must be able to invoke the exit trap; the Java side opens the crash page when the exit code is non-zero and then actively terminates the current process.

**Section sources**
- [FCLBridge.java:1-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L220)
- [GameMenu.java:1112-1120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GameMenu.java#L1112-L1120)
- [JarExecutorMenu.java:180-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/JarExecutorMenu.java#L180-L220)

## Architecture overview

The following diagram strings together the UI lifecycle, the JVM launch path and the native dependencies:

```mermaid
graph TB
    subgraph "Android application process"
        AppCtx["FCLApp<br/>Application context"]
        Splash["SplashActivity"]
        Eula["EulaFragment"]
        Runtime["RuntimeFragment"]
        Main["MainActivity"]
        UIMgr["UIManager<br/>8-page ViewPager2"]
        JVM["JVMActivity<br/>TextureView rendering container"]
        MenuGame["GameMenu"]
        MenuJar["JarExecutorMenu"]
        Bridge["FCLBridge"]
        ShActivity["ShellActivity"]
    end

    subgraph "Native module"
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

**Diagram sources**
- [FCLApp.java:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L20-L40)
- [SplashActivity.kt:100-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L100-L200)
- [UIManager.kt:20-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L20-L90)
- [JVMActivity.java:100-360](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L360)
- [FCLBridge.java:100-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L220)
- [jre_launcher.c:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L160-L200)

## Detailed component analysis

### Splash to Launcher sequence

```mermaid
sequenceDiagram
    participant System as "Android system"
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
    App-->>App: Register ActivityLifecycleCallbacks
    System->>Splash: onCreate
    Splash->>Splash: Load background and SharedPreferences
    alt Legal agreement not accepted
        Splash->>Eula: replace fragment
        Eula->>Eula: Load the agreement document asynchronously
        Eula->>Splash: onLegalAgreementAccepted()
    else Agreement accepted
        Splash->>Splash: showStorageNotice()
    end
    Splash->>Splash: checkPermission()
    alt No permission
        Splash-->>Splash: Request authorization or exit
    else Permission granted
        Splash->>Splash: init() loads paths and logging
        Splash->>Splash: initState() checks runtime components
        alt All components ready
            Splash->>Render: init(this)
            Splash->>Java: init()
            Splash->>Ctrl: init()
            Splash->>Cfg: init()
            Splash->>Main: startActivity(MainActivity)
            Splash->>Splash: finish()
        else Something missing
            Splash->>Runtime: replace fragment
            Runtime->>Runtime: Extract LWJGL / Cacio / Java / JNA
            Runtime->>Splash: enterLauncher()
        end
    end
```

**Diagram sources**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [EulaFragment.java:60-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java#L60-L140)
- [RuntimeFragment.kt:60-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L60-L130)
- [ConfigHolder.java:40-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L40-L80)

### Activity and Fragment lifecycle binding

As the host, `SplashActivity` is responsible for:

- Choosing whether to insert `EulaFragment`;
- Removing that Fragment after the agreement is accepted;
- Replacing it with `RuntimeFragment` during the runtime check stage;
- Starting the next Fragment or transitioning with `commitAllowingStateLoss()` after initialization completes.

The lifecycle of `EulaFragment` only covers viewing the legal document: its content is loaded on a background thread, and after loading completes it switches back to the UI thread to update the UI; tapping "Disagree" directly ends the host's current transaction.

`RuntimeFragment` starts an IO coroutine in `onCreateView` to perform initialization, and after it completes decides whether the launcher can be entered directly. Its page state (for example, the progress of an ongoing download) is mainly reflected through UI controls rather than relying on View model persistence.

```mermaid
stateDiagram-v2
    [*] --> SplashOnCreate
    SplashOnCreate : "SplashActivity.onCreate()"
    SplashOnCreate --> EulaFragment : "Legal agreement not accepted"
    SplashOnCreate --> PermissionCheck : "Legal agreement accepted"
    EulaFragment --> SplashOnCreate : "Agreement declined, finish()"
    EulaFragment --> PermissionCheck : "Agreement accepted, onLegalAgreementAccepted()"
    PermissionCheck --> InitPaths : "Storage permission granted"
    PermissionCheck --> [*] : "Permission denied, finish()"
    InitPaths --> RuntimeFragment : "Components missing"
    InitPaths --> MainActivity : "Components complete"
    RuntimeFragment --> MainActivity : "enterLauncher()"
    MainActivity --> [*]
```

**Diagram sources**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Fcl/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [EulaFragment.java:60-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Fcl/src/main/java/com/tungsten/fcl/fragment/EulaFragment.java#L60-L140)
- [RuntimeFragment.kt:60-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Fcl/src/main/java/com/tungsten/fcl/fragment/RuntimeFragment.kt#L60-L130)

### MainActivity page layout and destruction policy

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

    MainActivity --> UIManager : "Creation and management"
    UIManager --> ViewPager2 : "Hosts pages"
    UIManager --> MainUI : "position 0"
    UIManager --> ManageUI : "position 1"
    UIManager --> DownloadUI : "position 2"
    UIManager --> ControllerUI : "position 3"
    UIManager --> MultiplayerUI : "position 4"
    UIManager --> SettingUI : "position 5"
    UIManager --> AccountUI : "position 6"
    UIManager --> VersionUI : "position 7"
```

**Diagram sources**
- [MainActivity.kt:270-295](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L270-L295)
- [UIManager.kt:20-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L20-L190)

The core rules of page recycling and state management are:

- Create `UIManager` in `onCreate` and set `pager.adapter` to the internal `UIAdapter`;
- Only `onBindViewHolder` actually constructs and mounts the page through `getUI(position).contentView`;
- `onViewRecycled` nulls out the UI reference at that position;
- The next entry goes through factory creation and `onCreate()` again.

Therefore, keeping a large number of expensive objects in UI instances is not safe; they should be placed in ViewModel or in data structures with a more stable lifecycle such as `Profiles` and `Versions`.

**Section sources**
- [UIManager.kt:60-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L60-L190)
- [MainActivity.kt:270-295](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L270-L295)

### JVMActivity and TextureView driving

The key moment of JVM startup is `onSurfaceTextureAvailable`:

```mermaid
flowchart TD
    Start(["onSurfaceTextureAvailable"]) --> CheckRunning{"isRunning?"}
    CheckRunning -->|Yes| ReuseSurface["Reuse SurfaceTexture<br/>Sync window size<br/>Push window events"]
    CheckRunning -->|No| FirstInit["First launch flow"]
    FirstInit --> ResolveSize["resolveWindowSize<br/>Determine width and height by menuType"]
    ResolveSize --> SetBuffer["defaultBufferSize(width, height)"]
    SetBuffer --> PrepareSDL["SdlBridge.prepareSurface"]
    PrepareSDL --> Execute["fclBridge.execute(nativeSurface, callback)"]
    Execute --> PushWindow["pushEventWindow(width, height)"]
    PushWindow --> Running["isRunning = true"]
    Running --> Update["onSurfaceTextureUpdated<br/>Capture the magnifier frame and forward graphics output"]
    ReuseSurface --> Update
    Update --> Destroyed["onSurfaceTextureDestroyed<br/>Notify that the surface is destroyed"]
```

**Diagram sources**
- [JVMActivity.java:314-380](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L314-L380)
- [FCLBridge.java:170-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L170-L220)

Three error-prone details need attention:

1. `nativeSurface` comes from `new Surface(surfaceTexture)`, so you must ensure that `surfaceTexture` is not null.
2. After the first `execute` succeeds, `isRunning` is set to true; a second `onSurfaceTextureAvailable` means that the surface was rebuilt, so execution is not repeated.
3. `onSurfaceTextureDestroyed` calls `setSurfaceDestroyed(true)`, which is how the game side determines that rendering resources are invalid.

**Section sources**
- [JVMActivity.java:300-380](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L300-L380)
- [FCLBridge.java:160-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L160-L220)

### Java to JVM in-process execution flow

The static initialization block of `FCLBridge` loads `libfcl.so` and `pojavexec_awt`. The actual Java execution entry point for the game lives on the native side:

```mermaid
sequenceDiagram
    participant Java as "FCLBridge.java"
    participant JNI as "libfcl.so"
    participant NS as "Android namespace"
    participant JRE as "OpenJDK JLI"
    participant Callback as "CallbackBridge"

    Java->>JNI: setenv(chdir/environment variables)
    Java->>JNI: chdir(gameDir)
    Java->>JNI: redirectStdio(logPath)
    Java->>JNI: dlopen(libjli.so)
    JNI->>NS: Obtain the application escape namespace
    NS-->>JNI: android_namespace_t* app_escapeNs
    JNI->>JRE: JLI_Launch(args...)
    Note over JRE: Establish a second JVM context inside the same Dalvik/ART process
    JRE->>Callback: Send back logs, mouse and keyboard, window size
    Callback->>Java: pushEventPointer / pushEventMouseButton
    Java->>JNI: execute(surface, callback) keeps dispatching events
```

**Diagram sources**
- [FCLBridge.java:100-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L220)
- [jre_launcher.c:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L120-L200)
- [global_state.h:1-11](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/global_state.h#L1-L11)

### JVM in-process launch mechanism

The key conclusion is: **this is not a traditional fork of an OS child process.**

`launchJVM` in `jre_launcher.c` directly calls:

1. `dlopen("libjli.so", RTLD_LAZY | RTLD_GLOBAL)`;
2. `dlsym` to find `JLI_Launch`;
3. Pass in the launcher name, full version, dot version and game arguments;
4. Enter the standard OpenJDK launch path.

Because `libfcl.so` is loaded by the static `System.loadLibrary("fcl")` in `FCLBridge`, it shares the same Android application process and the same VM process with the game JVM runtime. Therefore:

- Crash signals are intercepted by the native side, written to a pipe, and terminate the process that hosts the launcher;
- The Java-layer `GameMenu.onExit` and `JarExecutorMenu.onExit` call the crash display interface when the exit code is non-zero, and then `killProcess(myPid())` ends the current process;
- A crash of the launcher process is reported by Android in the form of `:crash`, which keeps the crash report independent of the game log.

Meanwhile, `global_state.h` exposes the escape namespace pointer, which is used by modules such as the Vulkan loader and the EGL bridge to locate libraries in a custom namespace environment; this further shows that the launch process happens inside the Android linker namespace system rather than in an isolated OS process sandbox.

**Section sources**
- [jre_launcher.c:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L120-L200)
- [global_state.h:1-11](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/global_state.h#L1-L11)
- [FCLBridge.java:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L140)
- [GameMenu.java:1112-1120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GameMenu.java#L1112-L1120)
- [JarExecutorMenu.java:190-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/JarExecutorMenu.java#L190-L220)

### ConfigHolder.isInit() fallback and the fast path after a process kill

`ConfigHolder` is a typical lazily loaded singleton:

| Member | Meaning |
|---|---|
| `CONFIG_PATH` | `files_dir/config.json` |
| `configInstance` | The serialized `Config` object |
| `newlyCreated` | Marks whether the configuration was newly created because the file does not exist |
| `isInit()` | Checks whether `configInstance != null` |
| `config()` | Throws an exception when it is null |
| `init()` | Idempotent loading, listener registration, calling `Settings.init()` |

In `SplashActivity.enterLauncher()`, `ConfigHolder.init()` is protected by `runCatching`. This shows that the launcher wants to enter `MainActivity` without crashing if at all possible.

The more critical fallback is in `MainActivity.onCreate()`: if the legal agreement has not been confirmed, it first jumps to `SplashActivity` and then calls `finish()`. Therefore, when the system kills the main launcher process and it restarts, two situations may occur:

- `ConfigHolder.configInstance` is still null, and `MainActivity` has already returned to `SplashActivity` because of the `isAccepted(this)` check;
- The user has already accepted the agreement and `MainActivity` is restored directly by the system; in this case `SplashActivity` may be skipped and `MainActivity` is entered directly, where the UI manager recreates the 8 pages.

This path means that any code assuming that `SplashActivity` is always passed through should instead use deterministic interfaces such as `ConfigHolder.isInit()` and `LegalAgreement.isAccepted()`.

**Section sources**
- [ConfigHolder.java:20-116](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L20-L116)
- [SplashActivity.kt:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L160-L200)
- [MainActivity.kt:120-175](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L120-L175)

## Dependency analysis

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

**Diagram sources**
- [FCLApp.java:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L20-L40)
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [UIManager.kt:20-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L20-L90)
- [JVMActivity.java:100-360](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L360)
- [FCLBridge.java:100-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L100-L220)
- [jre_launcher.c:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/jre_launcher.c#L160-L200)

In terms of dependency coupling, the direct calls from `SplashActivity` to `ConfigHolder`, `Controllers`, `JavaManager` and `RendererManager` are the heaviest startup coupling, but it appears only briefly during the onboarding flow. By contrast, the coupling from `UIManager` to the 8 pages is purely constructor based, which makes it easy to extend with new pages but also easier to introduce bugs when the mapping between `UIAdapter.getItemViewType` and position goes wrong. The coupling from `JVMActivity` to `FCLBridge` and the two Menus is concentrated in the runtime lifecycle and is reasonable high-frequency coupling.

**Section sources**
- [SplashActivity.kt:160-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L160-L200)
- [UIManager.kt:90-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L90-L170)
- [JVMActivity.java:100-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L160)

## Performance and lifecycle considerations

### Weak reference strategy of FCLApp

`currentActivity` always uses a `WeakReference` and is cleared in `onActivityDestroyed` after comparing the activity instance. This avoids the Application holding a strong reference to the foreground Activity. If business code frequently caches the results of `FCLApp.getAppContext()` or `getCurrentActivity()`, it should also check for null at an appropriate time instead of calling blindly.

### SplashScreen coroutines and state loss

The `lifecycleScope` task of `SplashActivity.init()` may be resumed after `onSaveInstanceState` because the Activity went to the background, so `start()` uses `commitAllowingStateLoss()`. This lowers the probability of crashes caused by configuration changes, but it also means that important business state should not be put into Activity transactions.

### Transience of UIManager pages

- `offscreenPageLimit = OFFSCREEN_PAGE_LIMIT_DEFAULT`, so adjacent pages may be destroyed;
- `onViewRecycled` clears the UI instance reference;
- `isSaveEnabled = false`;
- The view detaches from its old parent before binding, to avoid the `child already has a parent` conflict.

These designs make UI instances lightweight transient objects, but unsuitable as a data cache layer.

### JVM surface lifecycle

The handling of `TextureView` in `JVMActivity` follows these rules:

- Start `execute` only on the first `onSurfaceTextureAvailable`;
- Reuse the existing state when the surface is rebuilt, without executing again;
- `onSurfaceTextureUpdated` controls the first few graphics output callbacks;
- `onSurfaceTextureDestroyed` sends a destruction flag to the bridge layer;
- In forced resolution scenarios, recalculate the letterbox through layout callbacks.

## Common issue troubleshooting

### Crash caused by an uninitialized TextureView

**Symptom**  
It crashes soon after entering `JVMActivity`, and the log shows surface-related null references or a width and height of 0.

**Cause analysis**  
`onSurfaceTextureAvailable` is not called back before `textureView.setSurfaceTextureListener(this)`, but if the window size is relied on before the layout has finished drawing, `resolveWindowSize` may return 0.

**Troubleshooting suggestions**

| Check item | Method |
|---|---|
| Whether `textureView` was successfully obtained with `findViewById` | Check whether `R.id.texture_view` exists in the `JVMActivity` layout |
| Width or height is 0 | Check `onSurfaceTextureSizeChanged` and the global layout change callback |
| Whether the forced resolution layout takes effect | Confirm `FCLBridge.FORCE_RESOLUTION`, `FORCE_RESOLUTION_WIDTH`, `FORCE_RESOLUTION_HEIGHT` |
| Whether the window size is passed to the game correctly | Check `pushEventWindow`, `windowWidth`, `windowHeight` |

**Section sources**
- [JVMActivity.java:110-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L110-L160)
- [JVMActivity.java:210-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L210-L260)
- [JVMActivity.java:314-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L314-L365)

### onSurfaceTextureAvailable is not called back

**Symptom**  
`JVMActivity` has been created but the log does not contain "surface ready, start jvm now!".

**Cause analysis**  
It may be that `textureView` is hidden, covered by another View, the window size is zero, or the SurfaceTexture was destroyed by an upper layer and failed to be rebuilt.

**Troubleshooting suggestions**

| Step | Judgement |
|---|---|
| First check whether `onCreate` called `setSurfaceTextureListener` | If it was not set, the callback never happens |
| Then check whether `onSurfaceTextureUpdated` was called | If it is still not called back, the Surface has not been committed |
| Check whether destroy was called too early | `onSurfaceTextureDestroyed` calls `setSurfaceDestroyed(true)` |
| Check the surface rebuild branch | execute is skipped when `isRunning == true`, and only the size is synchronized |

**Section sources**
- [JVMActivity.java:100-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L100-L160)
- [JVMActivity.java:314-400](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMActivity.java#L314-L400)

### currentActivity is null

**Symptom**  
Calling `FCLApp.getActivity()` returns null, or the log shows "FCLApp is not initialized".

**Cause analysis**

| Condition | Possible cause |
|---|---|
| Returns null | `currentActivity` was not updated, or the corresponding Activity was destroyed but not cleared in time |
| Throws "not initialized" | `getAppContext()` was called before `attachBaseContext` |
| Always null | The application process was just rebuilt by the system and has not entered any Activity yet |

**Troubleshooting suggestions**

1. Confirm that `FCLApp` is declared in the Manifest and loaded first.
2. Confirm that at least one Activity has triggered `onActivityCreated` or `onActivityStarted`.
3. Do not hold a strong reference to the result of `getActivity()`; check for null first.
4. Attach to the crash report whether there was a foreground Activity at that time.

**Section sources**
- [FCLApp.java:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L20-L40)
- [FCLApp.java:70-103](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/FCLApp.java#L70-L103)

### Skipping Splash and entering MainActivity directly after a forced process kill

**Symptom**  
The next time the app is opened it does not go through the agreement page, or the `splash→launcher` sequence is incomplete.

**Cause analysis**  
After the system kills the main process and it restarts, Android can restore the last displayed Activity, so `MainActivity` may be entered without `SplashActivity`. However, `MainActivity.onCreate()` checks `LegalAgreement.isAccepted(this)` and still returns to `SplashActivity` when the check fails. The real risk is that if some initialization that depends on `SplashActivity` has not completed, the main UI may read uninitialized state.

**Troubleshooting suggestions**

| Check | Suggestion |
|---|---|
| `ConfigHolder.isInit()` | Use `isInit()` instead of assuming initialization is done |
| `LegalAgreement.isAccepted()` | Base the navigation on the agreement state |
| UI page has no data | Distinguish between "UI instance rebuilt" and "data not loaded" |
| Crash report | Collect both the Crash Activity log path and the process type |

**Section sources**
- [MainActivity.kt:120-175](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L120-L175)
- [ConfigHolder.java:40-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java#L40-L80)

### Crash differences between the game and Jar executors

Both hand a non-zero exit code to the crash display component and then end the current process. The differences are:

- The game menu also handles fullscreen, controller, screenshot, forced resolution, SDL focus and related logic;
- The Jar executor menu leans more towards AWT compatibility and log output, which suits ordinary tools;
- Both `onExit` implementations call `killProcess(myPid())` after showing the crash information, so the crash report usually belongs to the launcher process itself.

**Section sources**
- [GameMenu.java:1112-1120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GameMenu.java#L1112-L1120)
- [JarExecutorMenu.java:190-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/JarExecutorMenu.java#L190-L220)

## Conclusion

The launch system of FoldCraft Launcher keeps a fairly clear separation of responsibilities along the chain of onboarding, main UI, execution container and native JVM:

- `FCLApp` is only responsible for the minimal Application context and weak-reference Activity tracking;
- `SplashActivity` uses the three guards of agreement, permissions and runtime checks to ensure that the subsequent flow has the necessary capabilities;
- `MainActivity` + `UIManager` host the 8 vertical pages in a lightweight, recyclable way;
- `JVMActivity` uniformly exposes the `TextureView`-driven game and Jar execution container;
- `FCLBridge` + `libfcl.so` + `launchJVM` start the game JVM inside the Android main process through `dlopen libjli.so`, so that game crashes and launcher crashes are reported uniformly in the same process context.

When troubleshooting in practice, first confirm: whether the Surface is available, whether `onSurfaceTextureAvailable` has arrived, whether `currentActivity` is null, and whether `ConfigHolder.isInit()` and the agreement are satisfied after a forced kill. Checking along these deterministic verification lines makes it fairly quick to determine whether the problem lies in the UI lifecycle, the Surface lifecycle or the JVM native launch chain.