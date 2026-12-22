---
title: "Launch orchestration and fclauncher"
sidebar_label: "Launch orchestration and fclauncher"
---

# Launch orchestration and fclauncher

<cite>

**Files referenced in this document**   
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

## Contents
1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Dependency analysis](#dependency-analysis)
5. [Performance considerations](#performance-considerations)
6. [Troubleshooting guide](#troubleshooting-guide)
7. [Conclusion](#conclusion)

## Introduction

This chapter focuses on the implementation details of the whole launch chain of FoldCraft Launcher (FCL), from "the user tapping launch" to "the game JVM actually running", and revolves around three layers:

- **Task orchestration layer**: `com.tungsten.fcl.game.LauncherHelper` chains version resolution, mod scanning, dependency completion, login and pre-launch checks with coroutines; the actual launch action is delegated to `DefaultLauncher.generateCommandLine()` to assemble the command line, which is then handed to `FCLauncher.launchMinecraft()` on the `FCLLaunch` side of the native bridge layer.
- **Runtime environment assembly layer**: `Architecture.archAsString` / `archAsInt` derive the Android device ABI into a Java-readable architecture string; `FCLPath` centrally manages the runtime directory constants and is responsible for initializing all subdirectories.
- **In-process JNI bridge layer**: `FCLBridge` loads the native libraries through `System.loadLibrary`, exposes capabilities such as `setenv`, `redirectStdio`, `chdir` and `setLdLibraryPath` for the upper layers to call, and finally in `execute(...)` redirects logs, installs the window event pipe, and starts the bootstrap thread to run `VMLauncher.launchJVM(args)`.

In addition, this document covers the SDL embedding rework (the `org.libsdl.app` port), the `LD_LIBRARY_PATH` and `LIBRARY_PATH` assembly rules, and how to troubleshoot common problems such as ABI mismatch, a missing `/system/lib*/hw` and JNI symbol resolution failures.

[This section is a conceptual introduction and does not analyze specific source files]

## Project structure

FCL's launch-related code is spread across several modules with a clear separation of responsibilities:

| Package / path | Responsibility |
| --- | --- |
| `com.tungsten.fcl.game` | Launch orchestration: `LauncherHelper`, which maintains the `launchStages` stage list, dialogs and the coroutine lifecycle |
| `com.tungsten.fclcore.launch` | Command line generation: `DefaultLauncher.generateCommandLine()`, `launch()` |
| `com.tungsten.fclauncher` | JVM bootstrap: `FCLauncher` (including `getLibraryPath`, `appendCommonPaths`, `rebaseArgs`, `getJavaLibDir`, `getJvmLibDir`) |
| `com.tungsten.fclauncher.utils` | Runtime constants and environment probing: `FCLPath`, `Architecture` |
| `com.tungsten.fclauncher.bridge` | Outward-facing JNI API: `FCLBridge`, `FCLBridgeCallback` |
| `org.libsdl.app` | SDL's activity entry point on Android and its input/audio/sensor integration |
| `org.lwjgl.glfw` | LWJGL GLFW adaptation bridge (`CallbackBridge`, Android branch) |
| `com.oracle.dalvik` | The `VMLauncher.launchJVM(String[])` native entry point for Dalvik/ART |
| `jni/*` | Native code: `jre_launcher.c`, `egl_bridge.c`, `global_state.h`, `utils.*` |

```mermaid
graph TB
    subgraph "UI layer"
        MainActivity["MainActivity"]
        JVMActivity["JVMActivity"]
        TaskDialog["TaskDialog<br/>task list dialog"]
    end

    subgraph "Orchestration layer (Kotlin)"
        LauncherHelper["LauncherHelper<br/>coroutines + stage orchestration"]
    end

    subgraph "Core launch layer"
        DefaultLauncher["DefaultLauncher<br/>generateCommandLine / launch"]
        FCLConfig["FCLConfig"]
    end

    subgraph "JVM bootstrap layer"
        FCLauncher["FCLauncher<br/>getLibraryPath / appendCommonPaths"]
        VMLauncher["VMLauncher.launchJVM"]
    end

    subgraph "JNI bridge layer"
        FCLBridge["FCLBridge<br/>redirectStdio / setenv / chdir / setLdLibraryPath"]
        egl_bridge["egl_bridge.c"]
        jre_launcher["jre_launcher.c"]
    end

    subgraph "Runtime constants"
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

**Diagram sources**
- [LauncherHelper.kt:1-100](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L1-L100)
- [DefaultLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLBridge.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L120)
- [Architecture.java:1-111](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java#L1-L111)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

**Section sources**
- [LauncherHelper.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L1-L200)
- [DefaultLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L1-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [Architecture.java:1-111](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java#L1-L111)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

## Core components

This section walks through the key classes in the launch chain and their relationships one by one.

### FCLauncher — native bootstrap and library path assembly

`FCLauncher` is the actual entry point of the JVM process and takes on the following responsibilities:

- **Environment information logging**: `logStartInfo()` writes the Renderer, Device, Architecture, CPU, SDK Int, Language and FCL Version Code.
- **JRE path discovery**: `getJavaLibDir(javaPath)` reads the JRE's `release` file to obtain `OS_ARCH`; for x86 it uniformly maps to `i386/i486/i586`, then enumerates `<javaPath>/lib/<arch>` to find the real lib directory that exists, otherwise it throws `IOException("Unsupported architecture!")`.
- **JVM selection**: `getJvmLibDir(javaPath)` first determines whether it is JDK8 (there is a `/jre` prefix), then looks for whether `server/libjvm.so` exists to decide between `/server` and `/client`.
- **Library path concatenation**: `getLibraryPath(Context, javaPath, pluginLibPath, lwjglVersion)` and its overload work with `appendCommonPaths` to append, in order:
  - the JRE's `lib` and `lib/jli`;
  - the `/jre` prefix paths in the JDK8 scenario;
  - the app's bundled `runtime/jna`;
  - the plugin directory `pluginLibPath` (if valid);
  - `NativeLibPlugin.getPaths(split)`;
  - `FCLPath.MOD_RUNTIME_DIR`;
  - `/system/lib`, `/system/lib64`, `/vendor/lib*`, `/vendor/lib*/hw`, `/system_ext/lib*`;
  - LWJGL natives: `<FCLPath.LWJGL_DIR>/<lwjglVersion>/natives/<archAsStringAndroid>`;
  - finally `ApplicationInfo.nativeLibraryDir` is appended.
- **ABI detection helper**: `isValidPathString(path)` is used to avoid passing a `"null"` empty string that would pollute the final PATH/LD_LIBRARY_PATH.
- **Argument rewriting**: `rebaseArgs(config, libraryPath)` replaces the first argument with `${javaPath}/bin/java`, and switches the GL library to `NATIVE_LIB_DIR/libSimpleFPEWrapper.so` when the SFPEW compatibility layer is enabled.

```mermaid
flowchart TD
    Start(["getLibraryPath(...)"]) --> GetJavaLib["getJavaLibDir(javaPath)<br/>read release.OS_ARCH"]
    GetJavaLib --> CheckArch{"Is OS_ARCH available?"}
    CheckArch -->|"No"| ThrowErr["Throw IOException: Unsupported architecture!"]
    CheckArch -->|"Yes"| AddJavaLib["Append <javaPath>/lib and /lib/jli"]
    AddJavaLib --> IsJDK8{"Is it JDK8?"}
    IsJDK8 -->|"Yes"| AppendJre["Append /jre/<lib>/<jvm-lib>"]
    IsJDK8 -->|"No"| SkipJre["Skip the /jre prefix"]
    AppendJre --> AppendCommon["appendCommonPaths(...)"]
    SkipJre --> AppendCommon
    AppendCommon --> NativDir["Append runtime/jna"]
    NativDir --> PluginPath{"Is pluginLibPath valid?"}
    PluginPath -->|"Yes"| AddPlugin["Append pluginLibPath"]
    PluginPath -->|"No"| NativeLibPaths["Append NativeLibPlugin.getPaths()"]
    AddPlugin --> NativeLibPaths
    NativeLibPaths --> ModRuntime["Append MOD_RUNTIME_DIR"]
    ModRuntime --> SysPaths["Append /system/lib* /vendor/lib* hw /system_ext/lib*"]
    SysPaths --> LwjglNatives["Append LWJGL natives/<arch>"]
    LwjglNatives --> AppNatives["Append ApplicationInfo.nativeLibraryDir"]
    AppNatives --> Return(["Return the complete LIBRARY_PATH string"])
    ThrowErr --> End(["Exit"])
    Return --> End
```

**Diagram sources**
- [FCLauncher.java:100-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L100-L200)
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)

**Section sources**
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)

### Architecture — device architecture string derivation

`Architecture` provides a set of abstractions based on `Build.SUPPORTED_32_BIT_ABIS` / `Build.SUPPORTED_64_BIT_ABIS`:

- **Constant bitmap**: `ARCH_ARM64 = 0x1`, `ARCH_ARM = 0x2`, `ARCH_X86 = 0x4`, `ARCH_X86_64 = 0x8`.
- **64/32-bit determination**: `is64BitsDevice()` directly checks `Build.SUPPORTED_64_BIT_ABIS.length != 0`, and `is32BitsDevice()` is its negation.
- **Primary architecture identification**: `getDeviceArchitecture()` looks for x86 first and falls back to ARM, distinguishing the 64/32-bit branches.
- **ABI set traversal**: `isx86Device()` searches the full ABI array for a match (handling edge cases such as ASUS ZenFone listing arm first).
- **Type conversion**:
  - `archAsInt(String arch)` lowercases and trims the input and then does substring matching: `arm64/aarch64 → ARCH_ARM64`, `arm/aarch32 → ARCH_ARM`, `x86_64/amd64 → ARCH_X86_64`, `x86 or i?86 → ARCH_X86`, otherwise it returns `UNSUPPORTED_ARCH`.
  - `archAsString(int arch)` outputs `arm64 / arm / x86_64 / x86 / UNSUPPORTED_ARCH`.
  - `archAsStringAndroid(int arch)` outputs Android package-name style: `arm64-v8a / armeabi-v7a / x86_64 / x86 / UNSUPPORTED_ARCH`.

This class is widely depended upon by `VersionCore`, `FCLPath` (indirectly, through `FCLauncher.appendCommonPaths` when concatenating the LWJGL path) and `DefaultLauncher` (which sets `-Dorg.lwjgl.freetype.libname` and `-Dorg.lwjgl.librarypath`).

```mermaid
flowchart TD
    Entry([archAsString / archAsInt]) --> Parse["String to int: archAsInt"]
    Parse --> Arm64{"Contains arm64 or == aarch64?"}
    Arm64 -->|"Yes"| R64["Return ARCH_ARM64"]
    Arm64 -->|"No"| Arm{"Contains arm or == aarch32?"}
    Arm -->|"Yes"| RA["Return ARCH_ARM"]
    Arm -->|"No"| X64{"Contains x86_64 or amd64?"}
    X64 -->|"Yes"| RX64["Return ARCH_X86_64"]
    X64 -->|"No"| X86{"Contains x86 or i?86?"}
    X86 -->|"Yes"| RX86["Return ARCH_X86"]
    X86 -->|"No"| UN["Return UNSUPPORTED_ARCH"]
    R64 --> ToStr["archAsString / archAsStringAndroid output the name"]
    RA --> ToStr
    RX64 --> ToStr
    RX86 --> ToStr
    UN --> ToStr
```

**Diagram sources**
- [Architecture.java:1-111](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java#L1-L111)

**Section sources**
- [Architecture.java:1-111](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/Architecture.java#L1-L111)

### FCLPath — centralized management of runtime path constants

`FCLPath` uses static fields to uniformly manage FCL's runtime paths on Android. The core constants and their meanings are as follows:

| Constant | Path source | Purpose |
| --- | --- | --- |
| `NATIVE_LIB_DIR` | `Context.getApplicationInfo().nativeLibraryDir` | Directory holding the device's so libraries |
| `LOG_DIR` | external storage root + `/FCL/log` | Game runtime log output |
| `CACHE_DIR` | `context.getCacheDir()/fclauncher` | Temporary extraction directory for LWJGL/JNA |
| `RUNTIME_DIR` | `context.getDir("runtime", 0)` | Runtime root inside the app's private sandbox |
| `MOD_RUNTIME_DIR` | `context.getDir("runtime_mod", 0)` | Dedicated directory for the mod runtime |
| `JAVA_8/17/21/25_PATH` | `<RUNTIME_DIR>/java/jre{8,17,21,25}` | Paths of the bundled JREs |
| `JNA_PATH` | `<RUNTIME_DIR>/jna` | JNA native directory |
| `LWJGL_DIR` | `<RUNTIME_DIR>/lwjgl` | Host directory for LWJGL jars/natives |
| `FILES_DIR` | `context.getFilesDir()` | App internal data root (including plugins, ffmpeg_bin, background, skin) |
| `PLUGIN_DIR` | `FILES_DIR/plugins` | Plugin directory |
| `FFMPEG_BIN_DIR` | `FILES_DIR/ffmpeg_bin` | Directory of FFmpeg command symlinks |
| `CONTROLLER_DIR` | external storage root + `/FCL/control` | Controller configuration |
| `SHARE_DIR` | external storage root + `/FCL/share` | Shared content |
| `PRIVATE_COMMON_DIR` | `context.getExternalFilesDir(null)/.minecraft` or a manual fallback | Private common data |
| `SHARED_COMMON_DIR` | external storage root + `/FCL/.minecraft` | Minecraft data shared across versions |
| `AUTHLIB_INJECTOR_PATH` | `PLUGIN_DIR/authlib-injector.jar` | Login injector |
| `LIB_PATCHER_PATH` | `PLUGIN_DIR/MioLibPatcher.jar` | Native library patch loader |
| `MIO_LAUNCH_WRAPPER` | `PLUGIN_DIR/MioLaunchWrapper.jar` | Mojang wrapper |
| `LT_BACKGROUND_PATH` / `DK_BACKGROUND_PATH` / `LIVE_BACKGROUND_PATH` | `BACKGROUND_DIR/*.png / *.mp4` | Background resources |

After assigning the fields, `loadPaths(Context)` calls the private `init(path)` in batch, running `mkdirs()` for every directory that does not exist, so that no empty path can cause a `NullPointerException` at runtime.

Note the differences between Android storage partitions: `LOG_DIR`, `CONTROLLER_DIR`, `SHARE_DIR` and `SHARED_COMMON_DIR` live on external storage (`Environment.getExternalStorageDirectory()`), while `RUNTIME_DIR`, `CACHE_DIR`, `FILES_DIR` and `PLUGIN_DIR` belong to the app's private sandbox (inaccessible to other apps). This is a trade-off design that keeps private data safe but requires special permissions for cross-app reads and writes.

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
    EXT["External storage"] --> LOG["LOG_DIR"]
    EXT --> CTRL["CONTROLLER_DIR"]
    EXT --> SHARE["SHARE_DIR"]
    EXT --> SHARED["SHARED_COMMON_DIR"]
    EXTF["externalFilesDir"] --> PRIV["PRIVATE_COMMON_DIR"]
```

**Diagram sources**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

**Section sources**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

### FCLBridge — the JNI facade

`FCLBridge` is the only bridge object exposed to the Kotlin/Kotlink and Activity layers. Its main responsibilities:

- **Static block**: `System.loadLibrary("fcl")` and `System.loadLibrary("pojavexec_awt")`.
- **Set of native methods**: `nativeClipboardReceived`, `renderAWTScreenFrame`, `nativeSendData`, `nativeMoveWindow`, `redirectStdio`, `chdir`, `setenv`, `dlopen`, `setLdLibraryPath`, `initializeHooks`, `getJavaVMPointer`, `jObjectToString`.
- **Execution entry point**: `execute(Surface, FCLBridgeCallback)` stores the Handler, Callback and Surface, prints the `Before Start` log, and calls `redirectStdio(getLogPath())` to redirect stdout/stderr to the log file; if the Surface is not null it calls `handleWindow()`; then it runs the launch flow on a separate thread.
- **Coordinate conversion**: `pushEventPointer(x, y)` uniformly converges the normal mode and forced resolution (`FORCE_RESOLUTION`) coordinate conversions at the float layer, leaving rounding to the native side.
- **Cleanroom flag**: `cleanroomActive` is synchronized into `CallbackBridge.setCleanroomActive(cleanroomActive)` along with `execute`.

**Section sources**
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

### DefaultLauncher — command line assembly

`DefaultLauncher.generateCommandLine()` is the complete Java command line builder; its behaviour can be summarized as:

1. **Cacio arguments**: `getCacioJavaArgs(res, version, options)` inserts the width, height, Nimbus LookAndFeel and other information.
2. **Generic JVM arguments**: `options.getJavaArguments()` excludes `noXmx`, then `-Xmx` and `-Xms` are added.
3. **Character encoding**: depending on the Java version, `sun.stdout.encoding`/`sun.stderr.encoding` (\<19) or `stdout.encoding`/`stderr.encoding` (≥19) is chosen, defaulting to `COMPAT`.
4. **Security hardening**: the log4j2 RCE protection arguments are always set.
5. **Minecraft-specific properties**: `-Dminecraft.client.jar`, `-Dext.net.resolvPath`, `-Djava.io.tmpdir=FCLPath.CACHE_DIR`, `-Dos.name=Linux`, `-Dos.version=Android-{RELEASE}`.
6. **LWJGL library name injection**: `-Dorg.lwjgl.opengl.libname=${gl_lib_name}`, `-Dorg.lwjgl.egl.libname=${egl_lib_name}`, `-Dorg.lwjgl.openal.libname=.../libopenal.so`, `-Dorg.lwjgl.freetype.libname=.../{arch}/libfreetype.so`, `-Dorg.lwjgl.librarypath=.../{arch}`, `-Dorg.lwjgl.system.allocator=system`, `-Dorg.lwjgl.vulkan.libname=libvulkan.so`, `-Dorg.lwjgl.spvc.libname=spirv-cross-c-shared`.
7. **Platform and locale**: `-Duser.home`, `-Duser.language`, `-Duser.country`, `-Duser.timezone`, and `NativeLibPlugin.getJVMEnv()` is copied.
8. **JNA and LibPatcher**: when `MioLibPatcherManager.isEnabled()`, `-javaagent:` is inserted.
9. **Classpath**: `addLWJGLClassPath()` adds lwjgl.jar, the optional lwjgl-lwjglx.jar and the other jars in the same directory, then appends `FCLPath.MIO_LAUNCH_WRAPPER` and the version's main Jar.
10. **Variable template substitution**: `${classpath}`, `${game_assets}`, `${assets_root}`, `${natives_directory}` (which further falls back to `FCLPath.CACHE_DIR`).
11. **Main class concatenation**: `mio.Wrapper` and the version's main class are always added, followed by the game arguments and the authentication provider arguments (including server address resolution `--server/--quickPlayMultiplayer`).
12. **Removing forbidden entries**: `forbiddens` (such as `-Xincgc`, disabled on newer JDKs) are removed.

Its `launch()` method first verifies that the command line contains no empty segment, extracts the log4j2 configuration on demand, then uses `LibraryAnalyzer` to detect the mod loader, builds `FCLConfig` and delegates to `FCLauncher.launchMinecraft(config)`.

```mermaid
sequenceDiagram
    participant DH as "DefaultLauncher.launch()"
    participant DB as "CommandBuilder"
    participant LA as "LibraryAnalyzer"
    participant FC as "FCLConfig"
    participant FL as "FCLauncher.launchMinecraft()"

    DH->>DB: generateCommandLine()
    DB->>DB: getCacioJavaArgs(...)
    DB->>DB: Fill in -Xmx/-Xms, encoding, log4j2 protection
    DB->>DB: Fill in -Dos.name=Linux, -Dos.version=Android-*
    DB->>DB: Fill in LWJGL libname and librarypath
    DB->>DB: addLWJGLClassPath()
    DB->>DB: Resolve ${classpath}/${natives_directory} and other templates
    DB->>DB: Append mio.Wrapper and the main class
    DB-->>DH: CommandBuilder
    DH->>LA: analyze(version, gameVersion)
    LA-->>DH: Mod loader detection result
    DH->>FC: new FCLConfig(context, logDir, javaPath, gameDir, renderer, args)
    DH->>FL: FCLauncher.launchMinecraft(config)
```

**Diagram sources**
- [DefaultLauncher.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L60-L200)
- [DefaultLauncher.java:200-490](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L200-L490)

**Section sources**
- [DefaultLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L1-L200)
- [DefaultLauncher.java:200-490](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L200-L490)

### LauncherHelper — five manual confirmation points

`LauncherHelper` is currently the main launch orchestration class. It replaces the old `Task` task chain with coroutines and shows stage progress through `TaskDialog`. Its `launchStages` defines six visible stages:

| Stage key | Corresponding text resource | Trigger |
| --- | --- | --- |
| `launch.state.version` | Version maintenance/resolution | On first entry, calls `MaintainTask.maintain(...)` |
| `launch.state.mods` | Mod scanning | Full scan, used for lwjgl3ify, modloader and renderer checks |
| `launch.state.java` | Java check | Calls `checkGameState(...)`, i.e. Java version validation |
| `launch.state.dependencies` | Dependency completion | `completeDependencies(...)` (can be skipped via `isNotCheckGame`) |
| `launch.state.logging_in` | Login | `logIn()` |
| `launch.state.waiting_launching` | Waiting to launch | `prepareLaunch` + `runPreLaunchChecks` + `startGame` |

The five typical manual confirmation points and their behaviour are as follows:

1. **Integrity check — path validity**: `checkPathValid()` validates the characters of the version Jar absolute path; when invalid it shows the `message_check_path_valid` dialog, and tapping "Cancel" (POSITIVE) throws a `CancellationException` that aborts the launch.
2. **Integrity check — missing modpack files**: in `completeDependencies()`, if more than 20 missing modpack files are detected the prompt is collapsed and `modpack_completion_confirm` is shown; the button semantics are `POSITIVE=skip`, `NEGATIVE=continue`, `NEUTRAL=disable auto recovery`.
3. **Java version validation**: `checkGameState(versionRef.get())` decides which bundled JRE to use; here the POSITIVE button usually points to automatic selection rather than "Cancel", so the caller can rewrite the semantics with a custom positive text.
4. **Login failure**: `logIn()` may throw `AuthenticationException`, `CredentialExpiredException`, `CharacterDeletedException` and so on; after catching them, the retry/offline/cancel choice box corresponding to `loginStageText` is shown (`LoginChoice.RETRY / SKIP_OFFLINE / CANCEL`).
5. **LaunchOptions assembly and generateCommandLine**: `prepareLaunch()` obtains `LaunchOptions` through `repository.getLaunchOptions(selectedVersion, javaVersion, profile.gameDir, scaleFactor, cursorOffset)` and then hands it to `FCLGameLauncher(...).launch()`; at this stage, if JNA or a native library is missing it is completed on the spot (`JnaNatives.ensureNativeLibrary`), and the highest LWJGL version is selected.

`awaitChoice(message, positiveText, negativeText, neutralText)` is the uniform wrapper for all dialogs: `setCancelable(false)`, and cancellation events also tear down the UI through `cont.invokeOnCancellation { dialog.dismiss() }`, ensuring no dangling Dialog is left behind.

```mermaid
stateDiagram-v2
    [*] --> VERSION : enterStage("version")
    VERSION --> MODS : maintain + scanMods
    MODS --> JAVA : checkGameState
    JAVA --> DEPS : completeDependencies(skippable)
    DEPS --> LOGIN : unpackBuiltinJars + GameVerificationFixTask
    LOGIN --> WAITING : prepareLaunch
    WAITING --> RUNNING : runPreLaunchChecks + startGame
    WAITING --> FAILED : showLaunchErrorMessage
    RUNNING --> [*]
    FAILED --> [*]
```

**Diagram sources**
- [LauncherHelper.kt:120-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L120-L260)
- [LauncherHelper.kt:260-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L260-L500)
- [LauncherHelper.kt:500-700](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L500-L700)

**Section sources**
- [LauncherHelper.kt:120-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L120-L500)

### ConfirmDialog and TaskDialog working together

`LauncherHelper` uses `TaskDialog(context, TaskCancellationAction.NORMAL)` to host the stage list and registers the stages through `TaskDialog.setStages(launchStages)`; each stage's completion is driven by `succeedStage(stage)`, `beginStage(stage)` and `failStage(stage)`.

Key points of how the two work together:

- **Stage checkmark strategy**: `enterStage(stage)` first calls `succeedStage` on the previous stage and then `beginStage(current)`, so that the "in progress" stage is highlighted and the "completed" stages are checked.
- **Cancellation cascade**: `TaskDialog.setCancel(TaskCancellationAction(Runnable { launchJob?.cancel() }))` makes tapping cancel also cancel the coroutine; conversely, `awaitChoice` listens for `invokeOnCancellation` to close its own dialog.
- **Exception teardown**: `mainScope.cancel()` in the outer try/catch `finally` prevents the long-lived scope from leaking; the error branch calls `failStage` and then dismisses in a `NonCancellable + Main` context, avoiding suspension caused by Job cancellation.

```mermaid
flowchart TD
    Show["launch() shows TaskDialog"] --> SetStages["setStages(launchStages)"]
    SetStages --> Begin["beginStage(first)"]
    Begin --> Running{"Is the task running?"}
    Running -->|"Success"| Succeed["succeedStage(stage)"]
    Running -->|"Failure"| Fail["failStage(stage)"]
    Running -->|"Cancel"| Cancel["dismiss() + cancel()"]
    Succeed --> Next["enterStage(next)"]
    Fail --> Error["showLaunchErrorMessage(e)"]
    Cancel --> End(["End"])
    Error --> End
    Next --> Running
```

**Diagram sources**
- [LauncherHelper.kt:140-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L140-L220)

**Section sources**
- [LauncherHelper.kt:140-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L140-L220)

### LD_LIBRARY_PATH and LIBRARY_PATH assembly

On Linux-family systems, the order in which the dynamic linker looks for `.so` files is controlled by environment variables: `LD_LIBRARY_PATH` has the highest priority, then `/etc/ld.so.conf`, and finally the system default paths `/lib` and `/usr/lib`. FCL injects on both sides, in `FCLauncher.appendCommonPaths` and `FCLBridge.setLdLibraryPath`:

- **Prepend injection order**:
  1. JRE lib directories (`/lib`, `/lib/jli`);
  2. the `/jre` prefix under JDK8;
  3. the app's `runtime/jna`;
  4. the plugin library directory `pluginLibPath`;
  5. the plugin so directories returned by `NativeLibPlugin.getPaths(split)`;
  6. `FCLPath.MOD_RUNTIME_DIR` (the mods' own so files);
  7. `/system/lib`, `/system/lib64`, `/vendor/lib*`, `/vendor/lib*/hw`, `/system_ext/lib*` — this is where the OpenGL/EGL drivers actually live;
  8. `<LWJGL_DIR>/<version>/natives/<arch>` — holding `libglnativemalloc.so`, `libjemalloc.so`, `libOpenAL.so`, `libfreetype.so` and so on;
  9. `ApplicationInfo.nativeLibraryDir` — the so files unpacked from the bundled apkm.

- **Which libraries need to be injected first**:
  - `libjogl_egl.so`: the OpenGL/EGL bridge layer; when resolution fails before `/vendor/lib*/hw` it must be taken over by the LWJGL fallback path;
  - `libjinput_linux.so`: a pure Linux input backend; on Android it should be overridden by the AOSP/SDL input path;
  - GLFW dependencies (the `libglfw.so` series): they live in the LWJGL natives directory and must be searched before the system libs, otherwise an old system version may be loaded.
- **fail-fast error messages**: when `redirectStdio(logPath)` returns a non-zero value, `FCLBridge.execute` immediately prints `Can't exec redirectStdio! Error code: <code>`; `FCLauncher` directly throws `IOException("Unsupported architecture!")` when `getJavaLibDir` cannot find a valid architecture.

```mermaid
flowchart TD
    Start(["Before loading so"]) --> SetEnv["setenv(LD_LIBRARY_PATH, ...)"]
    SetEnv --> Search1["1. JRE lib / jli"]
    Search1 --> Search2["2. runtime/jna"]
    Search2 --> Search3["3. pluginLibPath / NativeLibPlugin"]
    Search3 --> Search4["4. MOD_RUNTIME_DIR"]
    Search4 --> Search5["5. system/lib* & vendor/lib* hw"]
    Search5 --> Search6["6. LWJGL natives/<arch>"]
    Search6 --> Search7["7. ApplicationInfo.nativeLibraryDir"]
    Search7 --> Found{"Library found?"}
    Found -->|"Yes"| RunOK["Launch normally"]
    Found -->|"No"| FailFast["Print Can't exec redirectStdio / Unsupported architecture"]
```

**Diagram sources**
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)
- [FCLBridge.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L120-L200)

**Section sources**
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)
- [FCLBridge.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L120-L200)

### SDL embedding rework

FCL introduces SDL as the foundation of the Android graphics and input bridge:

- **`org.libsdl.app` port**: centred on `SDLActivity`, it implements the `onSurfaceTextureAvailable` callback and exposes screen frame capture (`renderAWTScreenFrame`) and the event delivery channel to `com.tungsten.fclauncher.bridge.FCLBridge`; it also provides the full set of subsystems: HID device management (HIDDevice, HIDDeviceBLESteamController, HIDDeviceUSB, HIDDeviceManager), audio (SDLAudioManager), controllers (SDLControllerManager), sensors (SDLSensorManager), input method (SdlImeController), touch editing (SDLDummyEdit) and input connection (SDLInputConnection).
- **`org.lwjgl.glfw` special branches for Android**:
  - `GlfwMonitor` / `GlfwWindow`: map the Surface/SurfaceTexture provided by SDL to GLFW Monitor/Window handles, so that the JVM side does not depend directly on Android Views.
  - `GLFWImpl/android/*`: holds the Android-specific native bindings and EGL context creation logic.
  - `CallbackBridge`: centrally holds the global reference to `FCLBridge` and forwards JNI callbacks to the Kotlin layer when they arrive (such as the scroll event `sendScroll` and mouse button `sendMouseButton`).
- **Cooperation with the native `egl_bridge` layer**: the native `egl_bridge.c` owns the lifecycle of the EGL Display/Context/SwapBuffer, `FCLBridge.nativeSendData(...)` and `nativeMoveWindow(...)` exchange events and window positions between the C++ layer and the Java layer; `renderAWTScreenFrame` samples the current frame in AWT Headless mode and sends it back to the UI.

```mermaid
graph TB
    SDLActivity["SDLActivity<br/>onSurfaceTextureAvailable"] --> Bridge["FCLBridge<br/>renderAWTScreenFrame / nativeSendData"]
    SDLActivity --> CallbackBridge["CallbackBridge<br/>holds FCLBridge globally"]
    CallbackBridge --> SendMB["sendMouseButton"]
    CallbackBridge --> SendScroll["sendScroll"]
    Bridge --> EGL["egl_bridge.c<br/>EGL Context / SwapBuffer"]
    EGL --> JNI["FCL native layer"]
    JNI --> JNI["Game JVM side native code"]
```

**Diagram sources**
- [SDLActivity.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/libsdl/app/SDLActivity.java#L1-L200)
- [FCLBridge.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L120)

**Section sources**
- [SDLActivity.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/org/libsdl/app/SDLActivity.java#L1-L200)
- [FCLBridge.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L120)

## Dependency analysis

The diagram below shows the key dependency directions and coupling points in the launch chain.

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

**Diagram sources**
- [LauncherHelper.kt:200-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L200-L500)
- [DefaultLauncher.java:200-490](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L200-L490)
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)
- [FCLBridge.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L1-L200)

### Coupling points

| Dependency edge | Coupling | Risk |
| --- | --- | --- |
| `LauncherHelper → DefaultLauncher` | Constructed via `FCLGameLauncher(context, repository, version, authInfo, launchOptions, setting)` and `launch()` is called | Inconsistent version numbers/Java versions may invalidate the classpath |
| `DefaultLauncher → FCLPath` | A large number of `-Dxxx=` arguments concatenate paths | Not calling `FCLPath.loadPaths` leads to a `NullPointerException` |
| `DefaultLauncher → Architecture` | `archAsStringAndroid` concatenates freetype/librarypath | ABI misdetection makes GL symbols unresolvable |
| `FCLauncher → Architecture` | `archAsString` / `archAsInt` determine the lib suffix | The ABI list of old ROMs is incomplete |
| `FCLBridge → egl_bridge` | static loadLibrary | A missing so directly causes `UnsatisfiedLinkError` |
| `SDLActivity → FCLBridge` | `setFCLBridge` and the `CallbackBridge` global reference | Activity recreation loses the reference |

**Section sources**
- [LauncherHelper.kt:300-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L300-L500)
- [DefaultLauncher.java:200-490](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L200-L490)
- [FCLauncher.java:200-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L200-L330)

## Performance considerations

- **Lazy stage loading**: `LauncherHelper` lists only the stages that really need progress in `launchStages`; there is no extra blocking between `dependencies` and `logging_in`.
- **Single mod scan**: `scanMods()` scans only once and the result is passed to the lwjgl3ify, modloader and renderer checks, avoiding repeated IO.
- **In-memory manifest merging**: in GTNH/lwjgl3ify scenarios the RFB launch manifest is merged directly in memory and never written to disk, reducing disk pressure.
- **Asynchronous completion**: `completeDependencies` uses `dependencyManager.checkGameCompletionAsync(...)` to run in parallel with modpack completion, and the progress is uniformly attached to `TaskDialog`.
- **JVM stack size tuning**: `DefaultLauncher` sets `-Xss1m` on 32-bit devices to avoid the `StackOverflowError` that Minecraft 1.13 triggers on a 32-bit JVM because the default stack is too small.
- **LWJGL version convergence**: `setLwjglVersion` takes the maximum of the old and new LWJGL declarations, avoiding the conflict overhead of multiple sets of natives coexisting.

[This section is general guidance and does not analyze specific source lines]

## Troubleshooting guide

### Common build and launch failure causes

| Symptom | Common cause | Troubleshooting steps |
| --- | --- | --- |
| `java.lang.UnsatisfiedLinkError: no fcl in java.library.path` | The current APK does not contain the so for the target ABI | Confirm that `ndk.abiFilters` in `build.gradle.kts` includes the target ABI; check whether the so pointed to by `FCLPath.NATIVE_LIB_DIR` exists |
| `No Vulkan devices found` or a crash during EGL initialization | The GL driver so is not in `LD_LIBRARY_PATH` | Check whether `/vendor/lib*/hw` and `/system/lib*` have been added in `appendCommonPaths`; confirm whether the device kernel has loaded the corresponding driver |
| The game crashes and reports `Can't exec redirectStdio! Error code: <n>` | Log redirection I/O failure (invalid path / no write permission) | Check the return value of `FCLBridge.redirectStdio(getLogPath())`; check whether `FCL.LOG_DIR` is a writable path on external storage |
| `Unsupported architecture!` | The JRE's `release` file has no `OS_ARCH` or it fails to parse | Look at the `OS_ARCH` returned by `getJavaLibDir()`; confirm whether `Architecture.archAsInt` can hit one of the four known branches |
| `UnsatisfiedLinkError` (GLFW / OpenAL) | `org.lwjgl.librarypath` does not point to the correct `<arch>/` subdirectory | Check the `archAsStringAndroid(...)` concatenated into `-Dorg.lwjgl.librarypath` in `DefaultLauncher` |
| Black screen or abnormal resolution | The SDL Surface is not ready or the `FORCE_RESOLUTION` argument is misplaced | Check whether `SDLActivity.onSurfaceTextureAvailable` is called and whether `FCLBridge.pushEventPointer` has forced resolution enabled |
| Killed by the system after launch (OOM) | Memory allocation is too small | Check `-Xmx`/`-Xms` in `DefaultLauncher`; on 32-bit devices always keep `-Xss1m` |

### Dedicated troubleshooting for ABI mismatch

1. Confirm that the result of `Architecture.is64BitsDevice()` matches the CPU;
2. Confirm that the `is64BitsDevice() ? "lib64" : "lib"` choice in `FCLauncher` is correct;
3. Confirm that the LWJGL natives directory has an `<arch>` subdirectory containing the required so files (for example, `arm64-v8a` should contain `libfreetype.so`);
4. If the device returns `UNSUPPORTED_ARCH`, check whether the ABI list has been trimmed by the vendor ROM.

### Dedicated troubleshooting for JNI symbol resolution failures

- Confirm that the static block of `FCLBridge` really calls `System.loadLibrary("fcl")` and `"pojavexec_awt"`;
- Confirm that `FCLBridge.initializeHooks()` and `setupExitTrap` are called in `execute`;
- Confirm that `getJavaVMPointer()` and `jObjectToString` can stably inject the Dalvik/ART `JavaVM` pointer into the environment variables for the game JVM side to attach.

### Troubleshooting stuck login and integrity checks

- Observe which stage row of `TaskDialog` is stuck: being stuck at `logging_in` is usually a network problem or expired account credentials (`CredentialExpiredException`), and tapping retry or switching to offline resolves it; being stuck at `waiting_launching` is usually `FCLConfig` construction or an error thrown by `FCLauncher.launchMinecraft`.
- If `launch.state.dependencies` never completes, open the download log of that stage and locate which `library download` failed.

**Section sources**
- [FCLBridge.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/bridge/FCLBridge.java#L120-L200)
- [FCLauncher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/FCLauncher.java#L1-L200)
- [DefaultLauncher.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/launch/DefaultLauncher.java#L60-L200)
- [LauncherHelper.kt:120-500](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L120-L500)

## Conclusion

The launch chain of FoldCraft Launcher is a typical four-layer model of "upper-layer coroutine orchestration → core command line assembly → native bootstrap injection → game JVM running":

- `LauncherHelper` chains all the preparatory work with an explicit six-stage state machine and converges every check that needs manual intervention into the unified `awaitChoice` dialog;
- `DefaultLauncher.generateCommandLine()` becomes the single command line contract point, consolidating the Java version, character encoding, log4j2 security switches, LWJGL library name injection, classpath and game arguments into one verifiable command array;
- `FCLauncher` completes the integrated `LD_LIBRARY_PATH` injection of the JRE, JVM, plugins, MOD, system libraries, LWJGL and apkm so files through `getJavaLibDir` / `getJvmLibDir` / `getLibraryPath` / `appendCommonPaths`, and exposes environment defects as early as possible in a fail-fast manner;
- `Architecture` and `FCLPath` respectively solve the two most fundamental runtime questions, "what architecture is this machine" and "on which two dimensions are the files organized", and they are the prerequisite for the whole chain to be reusable;
- The Android specialization layers of SDL and GLFW transparently convert Android Surface/SurfaceTexture into LWJGL Window/Monitor, and `egl_bridge` performs the real EGL context switching.

Mastering the seven links above is enough to quickly locate the responsible module and give a fix when facing problems such as ABI mismatch, a missing `LD_LIBRARY_PATH` or JNI symbol resolution failure.

[This section is a summary and does not analyze specific source files]
