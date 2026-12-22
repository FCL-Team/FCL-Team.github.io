---
title: "JNI, the native layer and plugin extensions"
sidebar_label: "JNI, the native layer and plugin extensions"
---

# JNI, the native layer and plugin extensions

<cite>

**Files referenced in this document**
- [FCL/src/main/jni/CMakeLists.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt)
- [FCL/src/main/jni/fcl/fcl_loader.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/fcl/fcl_loader.c)
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c)
- [FCL/src/main/java/com/mio/plugin/PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt)

</cite>

## Contents
1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Architecture overview](#architecture-overview)
5. [Detailed component analysis](#detailed-component-analysis)
6. [Dependency analysis](#dependency-analysis)
7. [Performance considerations](#performance-considerations)
8. [FAQ troubleshooting](#faq-troubleshooting)
9. [Conclusion](#conclusion)
10. [Appendix: plugin meta-data key reference table](#appendix-plugin-meta-data-key-reference-table)

## Introduction
This chapter focuses on the JNI native build pipeline of FoldCraftLauncher, the prebuilt native library distribution strategy and the plugin-based extension mechanism. It covers the CMake build artifacts (androidnsbypass, fcl, linkerhook, awt_headless, awt_xaxt, pojavexec_awt, pojavexec, vulkan_check), the so distribution under four ABIs and the ABIT split strategy, the effect of the `CUSTOM_VKDRIVER_POSSIBLE` macro on the vulkan branch, and the lifecycle driven by PluginManager plus the AbstractPlugin abstract base class (`parse(app)` → `onInit(context)`), and it explains in detail the differences and migration paths between NativeLibPlugin, FFmpegPlugin, DriverPlugin and RendererPlugin (v1 / v2). Finally it gives approaches and techniques for locating typical problems.

## Project structure
The JNI sources live at `FCL/src/main/jni`, where the top-level `CMakeLists.txt` organizes them into multiple SHARED library modules, and Android Gradle then packages the distribution artifacts of the four ABIs (arm64-v8a, armeabi-v7a, x86, x86_64) into the APK through `jniLibs/{abi}`. The plugin extension Java/Kotlin code is concentrated in the `com.mio.plugin` package.

```mermaid
graph TB
    subgraph "CMake build artifacts"
        A["androidnsbypass"] --> B["fcl"]
        A --> C["linkerhook"]
        A --> D["pojavexec"]
        B --> D
        D --> E["jsound / flite / vkshim / glxshim"]
        C --> F["vulkan_check"]
        G["awt_headless"] --> H["awt_xaxt"]
        I["pojavexec_awt"] --- J["pojavexec"]
    end
    subgraph "Java plugin framework"
        K["PluginManager"] --> L["AbstractPlugin"]
        L --> M["RendererPlugin"]
        L --> N["DriverPlugin"]
        L --> O["NativeLibPlugin"]
        P["FFmpegPlugin"] --- K
    end
```

**Diagram sources**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)
- [FCL/src/main/java/com/mio/plugin/PluginManager.kt:1-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L288)
- [FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)

**Section sources**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

## Core components
This section describes the CMake modules and their responsibilities one by one, in add_library order.

| Module | Type | Main source files | Key notes |
| --- | --- | --- | --- |
| androidnsbypass | SHARED | android_linker_ns.cpp, elf_soname_patcher.c, nsbypass.c, nsbypass_dlfcn.c, utils.c | Android linker namespace bypass; exposes `androidnsbypass/include`; depends on `log` |
| fcl | SHARED | fcl_loader.c | fcl entry point; wraps stdio redirection, exit trap and environment variable injection |
| linkerhook | SHARED | driver_helper/internal_android_dlopen_hook/driver/hook.c | Intercepts the libvulkan loader to load custom Vulkan drivers (Turnip/panvk and so on), and globalizes symbols through `-z global` |
| awt_headless | SHARED | awt_headless/placeholder.c | Placeholder library, only satisfying the link dependency |
| awt_xaxt | SHARED | awt_xawt/xawt_fake.c | xawt_fake placeholder implementation, linked into awt_headless |
| pojavexec_awt | SHARED | awt_bridge.c | AWT bridge output library |
| pojavexec | SHARED | egl_bridge.c, ctxbridges/*, environ/environ.c, input_bridge_v3.c, virgl/virgl.c, jre_launcher.c, utils.c, jvm_hooks/*, native_hooks/* | Core aggregate library containing environment injection, context bridging, JVM hooks, SDL hooks and so on |
| vulkan_check | SHARED | vulkan_check/vulkan_checker.c | Enumerates Vulkan physical device capabilities; arm64-v8a additionally links EGL/GLESv2 |

In addition, the build script defines a set of extra modules for compatibility and feature completion:

| Module | Description |
| --- | --- |
| vkshim | When the driver lacks `VK_EXT_vertex_attribute_divisor`, synthesizes it from `VK_KHR_vertex_attribute_divisor` (or the Vulkan 1.3 core equivalent) |
| glxshim | Provides the `glXGetProcAddress` symbol for LWJGL versions earlier than 3.3.5 |
| jsound | OpenJDK libjsound plus an OpenAL backend, targeting several JREs |
| flite | Interface bridge for the flite speech engine, loaded by name through JNA by the game text2speech |
| fliteWrapper | Compatibility forwarding for text2speech 1.13.9 and earlier |
| flite_cmu_us_kal16 | Placeholder symbols that only provide a non-null voice pointer |

**Section sources**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

### CMake build key points
- `cmake_minimum_required(VERSION 3.18.1)`, with the C/C++ standard set to 11.
- ByteHook is pulled in through `find_package(bytehook REQUIRED CONFIG)`.
- `CUSTOM_VKDRIVER_POSSIBLE` is defined only when `ANDROID_ABI == arm64-v8a`, which affects the driver probing and GLES context validation logic inside `vulkan_check`.
- `vulkan_check` additionally links `EGL` / `GLESv2` under arm64-v8a, used for Adreno/Mali GPU family probing.

**Section sources**
- [FCL/src/main/jni/CMakeLists.txt:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L30)
- [FCL/src/main/jni/CMakeLists.txt:201-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L201-L230)

## Architecture overview
The way the JNI layer and the plugin framework combine is shown below: the upper `PluginManager` scans installed apps and each `AbstractPlugin` subclass parses its own meta-data, finally producing the Java-side models; at runtime `fcl` / `pojavexec` / `linkerhook` / `vulkan_check` perform stdio/exit interception, environment variable injection, Vulkan driver hijacking and device capability probing.

```mermaid
sequenceDiagram
    participant PM as "PluginManager"
    participant AP as "AbstractPlugin"
    participant RP as "RendererPlugin"
    participant DP as "DriverPlugin"
    participant NP as "NativeLibPlugin"
    participant FCL as "fcl(fcl_loader)"
    participant PH as "pojavexec"
    participant LH as "linkerhook"
    participant VKC as "vulkan_check"

    PM->>AP: init(context)
    AP->>PM: enabledApps()
    loop for each enabled plugin
        AP->>RP: parse(app)
        AP->>DP: parse(app)
        AP->>NP: parse(app)
    end
    RP-->>AP: items(renderer list)
    DP-->>AP: items(driver list)
    NP-->>AP: items(native library plugins)
    FCL->>PH: redirectStdio / setenv / setupExitTrap
    PH->>LH: trigger dlopen_ext interception through namespace + symbol priority
    PH->>VKC: enumerate physical device capabilities (arm64-v8a uses EGL/GLESv2)
```

**Diagram sources**
- [FCL/src/main/java/com/mio/plugin/PluginManager.kt:1-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L288)
- [FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FCL/src/main/jni/fcl/fcl_loader.c:1-199](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/fcl/fcl_loader.c#L1-L199)
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c#L1-L200)

## Detailed component analysis

### CMakeLists.txt build pipeline and module details

```mermaid
flowchart TD
    Start(["CMake configure"]) --> MinVer["set cmake_minimum_required 3.18.1<br/>C/C++ standard 11"]
    MinVer --> FindBH["find_package(bytehook REQUIRED CONFIG)"]
    FindBH --> CheckABI{"ANDROID_ABI == arm64-v8a ?"}
    CheckABI -->|yes| DefVk["define CUSTOM_VKDRIVER_POSSIBLE"]
    CheckABI -->|no| SkipVk["skip the Vulkan driver branch build"]
    DefVk --> ModA["add androidnsbypass"]
    SkipVk --> ModA
    ModA --> ModF["add fcl"]
    ModF --> ModL["add linkerhook (-z global)"]
    ModL --> ModAH["add awt_headless (placeholder)"]
    ModAH --> ModAX["add awt_xaxt"]
    ModAX --> ModPaw["add pojavexec_awt"]
    ModPaw --> ModPE["add pojavexec (aggregate)"]
    ModPE --> ModVC["add vulkan_check"]
    ModVC --> End(["produce so artifacts"])
```

**Diagram sources**
- [FCL/src/main/jni/CMakeLists.txt:1-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L230)

#### androidnsbypass
- Purpose: Android linker namespace bypass tool, internally containing `elf_soname_patcher` and `nsbypass` among others.
- Build properties: CXX_STANDARD 17, the include directory is `androidnsbypass/include`, and it links `log` privately.
- It is a common dependency of `linkerhook`, `pojavexec` and `vulkan_check`.

#### fcl
- Purpose: the fcl entry library, responsible for log pipe redirection, JNI environment operations and the process exit trap.
- Dependencies: `bytehook::bytehook`, `log`, `dl`, `android`.

#### linkerhook
- Purpose: intercepts the system `libvulkan` load path so that custom Vulkan drivers such as Turnip/panvk can be used.
- Build features: uses `-z global` to guarantee global symbols; privately depends on `androidnsbypass`.

#### awt_headless and awt_xaxt
- awt_headless: placeholder library, avoiding link failures caused by a missing AWT.
- awt_xaxt: `xawt_fake`, depends on awt_headless.

#### pojavexec_awt
- Exports only `awt_bridge.c`, existing on its own as the AWT bridge shared library.

#### pojavexec (core aggregate library)
- Source file set: `egl_bridge.c`, `ctxbridges/*` (loader/gl/osm/egl_loader/osmesa_loader/swap_interval_no_egl), `environ/environ.c`, `input_bridge_v3.c`, `virgl/virgl.c`, `jre_launcher.c`, `utils.c`, `jvm_hooks/*`, `native_hooks/*`.
- Includes: its own root directory, `ctxbridges`, `environ`, `virgl`.
- Dependencies: `fcl`, `androidnsbypass`, `log`, `dl`, `android`, `bytehook::bytehook`; arm64-v8a additionally links `EGL`/`GLESv2`.

#### vulkan_check
- Purpose: dlopens the system `libvulkan` or loads a custom driver through `liblinkerhook`, then enumerates the physical devices, reads `apiVersion`/extensions/features and returns them to Kotlin to evaluate MC Vulkan backend support.
- Under arm64-v8a it additionally links `EGL`/`GLESv2` for Adreno probing.

**Section sources**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

### Prebuilt so distribution and ABIT split strategy
- Artifact output location: `FCL/src/main/jniLibs/{arm64-v8a,armeabi-v7a,x86,x86_64}`, corresponding to the four ABIs.
- ABIT split: each ABI directory independently stores the native libraries for that ABI, and the Gradle build trims the APK per ABI so that the runtime matches the current CPU architecture.
- `CUSTOM_VKDRIVER_POSSIBLE`: defined only under arm64-v8a, letting `vulkan_check` inline GPU family probing (EGL/GLESv2) and the custom Vulkan driver loading chain; the other ABIs do not take part in that branch, avoiding unnecessary dependencies.

[This subsection is a conceptual summary and does not directly reference specific code lines]

### Plugin extension mechanism

#### Lifecycle: parse(app) → onInit(context)
- `AbstractPlugin<T>` provides the lazily initialized `items` and `init(context)`. `init` calls `onInit(context)` and then iterates `PluginManager.enabledApps` to run `parse(app)` for each plugin app.
- `refresh(context)` clears `items` and re-initializes.
- Each plugin exposes static accessors as a Kotlin `object`, which makes it convenient for the Java/Kotlin side to call them through `@JvmStatic`.

```mermaid
classDiagram
    class AbstractPlugin~T~ {
        -MutableList~T~ items
        -boolean isInit
        +init(context) void
        +refresh(context) void
        #onInit(context) void
        #parse(app) T
    }
    class PluginManager {
        +scan() void
        +enabledApps() List
        +allApps() List
    }
    class RendererPlugin
    class DriverPlugin
    class NativeLibPlugin
    class FFmpegPlugin

    RendererPlugin --|> AbstractPlugin
    DriverPlugin --|> AbstractPlugin
    NativeLibPlugin --|> AbstractPlugin
    PluginManager --> RendererPlugin : "refresh list"
    PluginManager --> DriverPlugin : "refresh list"
    PluginManager --> NativeLibPlugin : "refresh list"
```

**Diagram sources**
- [FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [FCL/src/main/java/com/mio/plugin/PluginManager.kt:1-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L288)

#### NativeLibPlugin
- Scan condition: `FCLNativePlugin` is true in meta-data.
- Meta-data keys: `environment` (a space-separated `KEY=VALUE` list), `des`, `minMCVer`, `maxMCVer`.
- Path placeholder: `{nativeLibraryDir}` is replaced with the `nativeLibraryDir` of the plugin APK; a safety check prevents path traversal.
- Public API: `pluginList`, `getPaths(split)`, `getJVMEnv()`.

#### FFmpegPlugin
- Fixed package name: `net.kdt.pojavlaunch.ffmpeg`, not declared in `meta-data`.
- Behaviour: maps `libffmpeg.so` and `libffprobe.so` inside the plugin to standard command names under `FCLPath.FFMPEG_BIN_DIR` (symlinks), and injects the `FFMPEG_PATH` environment variable into the process.
- Availability state: `isAvailable`, `libraryPath`, `binPath`.

#### DriverPlugin
- Built-in fallback: the default driver is `Turnip`, whose path is the launcher's own `nativeLibraryDir`.
- Meta-data parsing:
  - `driver`: the display name of the driver.
  - `driver_lib`: the driver library file name (when empty it takes `DEFAULT_DRIVER_LIB = libvulkan_freedreno.so`).
  - `driver_gpu`: the GPU family, with the values `adreno`/`mali`/`any` (default `adreno`).
- Public API: `selected`, `driverList`.

#### RendererPlugin (v1 and v2)
- v1: relies on meta-data `fclPlugin=true` and `renderer:des:boatEnv:pojavEnv:minMCVer:maxMCVer` (a colon-separated string). When `eglName`/`glName` starts with `/`, the plugin `nativeLibraryDir` is concatenated as per the convention.
- v2: the meta-data `fclPlugin_V2` value is a resource id pointing to a JSON configuration file in the plugin APK; the structure is `RendererConfigV2`, containing `displayName`, `rendererId`, `rendererGLPath`, `rendererEGLPath`, `dlopenLibPaths`, `env`, `minMCVer`, `maxMCVer`.
- EnvSpec: the configurable environment variables of v2 are uniformly modelled as `EnvSpec`, and `EnvType` has `SELECTABLE`, `CUSTOMIZABLE`, `TOGGLEABLE` and `ORDERED`.
- `OrderedSpec` validation: `options` must be non-empty and de-duplicated; `defaultOrder` must cover exactly all options; inheritance must provide `nativeValue`.
- Path prefix: v2 uses `NATIVE_PREFIX = "**|"`, which is replaced with the plugin `nativeLibraryDir` at startup; when converted to v1 semantics it becomes a `/` prefix and is concatenated at runtime.

```mermaid
flowchart TD
    Scan["scan plugin apps"] --> TypeCheck{"declares fclPlugin / META_PLUGIN_V2 / FCLNativePlugin ?"}
    TypeCheck -->|no| Skip["skip"]
    TypeCheck -->|yes| RP["RendererPlugin.parse(app)"]
    RP --> HasV2{"META_PLUGIN_V2 present ?"}
    HasV2 -->|yes| ParseV2["parse the RendererConfigV2 resource JSON"]
    HasV2 -->|no| ParseV1["parse renderer:des:boatEnv:pojavEnv:minMCVer:maxMCVer"]
    ParseV2 --> AddR["addRenderer(renderer)"]
    ParseV1 --> AddR
    RP2["DriverPlugin.parse(app)"] --> DAdd["add(Driver)"]
    RP3["NativeLibPlugin.parse(app)"] --> NAdd["add(NativePlugin)"]
```

**Diagram sources**
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)

**Section sources**
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
- [FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

### Actual integration flow of FCLDriverPlugin/Turnip
- The built-in driver is inserted at the head of the driver list as `Turnip` (with an empty `path`, meaning the launcher's own `nativeLibraryDir` is used), and `DriverPlugin.selected` is initialized to the first entry.
- When the user selects the `driver_lib` of an external plugin driver (for example `libvulkan_panfrost.so`):
  1. `linkerhook` obtains higher symbol priority through `-z global` and `androidnsbypass`, intercepting the load requests of the system `libvulkan`.
  2. `vulkan_check` (under arm64-v8a) creates an isolated namespace and preloads `liblinkerhook.so`, then tries to load the custom driver; `check_driver_gpu_family`/`check_driver_gpu` decide whether it is the target GPU family (Adreno/MALI/Any).
  3. On success it returns the driver loading state; on failure it falls back to the system driver.

```mermaid
sequenceDiagram
    participant DL as "driver selection"
    participant DP as "DriverPlugin"
    participant LH as "linkerhook"
    participant NS as "android_namespace_t"
    participant VKC as "vulkan_check"
    participant DRV as "custom Vulkan driver"

    DL->>DP: selected = plugin driver
    VKC->>NS: private_create_namespace("vulkan-check-loader-NS")
    VKC->>LH: linker_ns_dlopen("liblinkerhook.so")
    VKC->>NS: link_namespaces_all_libs(ns)
    VKC->>DRV: dlopen(VULKAN_LOADER_PATH)
    DRV-->>VKC: driver handle / status
    VKC-->>DL: device capability result
```

**Diagram sources**
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c#L1-L200)

**Section sources**
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c#L1-L200)
- [FCL/src/main/jni/CMakeLists.txt:201-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L201-L230)

## Dependency analysis

```mermaid
graph LR
    BH["bytehook"] --> F["fcl"]
    L["log"] --> A["androidnsbypass"]
    L --> F
    L --> D["pojavexec"]
    L --> VC["vulkan_check"]
    DLP["dl"] --> F
    DLP --> D
    DLP --> VC
    AND["android"] --> F
    AND --> D
    E["EGL/GLESv2 (arm64-v8a)"] --> PE["pojavexec"]
    E --> VC["vulkan_check"]
    ANS["androidnsbypass"] --> LH["linkerhook"]
    ANS --> PE
    ANS --> VC
```

**Diagram sources**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

**Section sources**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

## Performance considerations
- Plugin scanning uses a package name cache (`launcher` SharedPreferences) to reduce the cost of a full query each time; when a change is detected it defers a background verification and rescan, avoiding blocking the main startup thread.
- `vulkan_check` temporarily creates and destroys an EGL/GLES context while probing the GPU family, so it only takes effect under arm64-v8a.
- The JSound/flite family of modules provides compatibility layers on demand, and unused ports are turned off to reduce the footprint.

[This subsection is a general optimization discussion]

## FAQ troubleshooting

| Symptom | Possible cause | How to locate |
| --- | --- | --- |
| `UnsatisfiedLinkError` | The `jniLibs` directory of the current ABI lacks the corresponding so, or the ABI under nativeLibraryDir does not match | Check whether the corresponding library exists in `FCL/src/main/jniLibs/{abi}`; verify that the device ABI matches the compiled ABI |
| Custom Vulkan driver not loaded | `linkerhook` is not in effect (insufficient symbol priority) or the GPU family does not match | Check whether `linkerhook` is loaded early and whether symbols are globalized (`-z global`); look at the GPU family decision branch and logs in `vulkan_check` |
| `UNSUPPORTED_VK` or no usable Vulkan device | `CUSTOM_VKDRIVER_POSSIBLE` was not defined at build time (non arm64-v8a) | Confirm `ANDROID_ABI == arm64-v8a` in the build parameters; arm64-v8a should link EGL/GLESv2 |
| v2 plugin `OrderedSpec` validation fails | `options` is empty or contains duplicates; `defaultOrder` does not cover exactly all options; inheritance lacks `nativeValue` | Check the consistency of `ordered.options`/`defaultOrder`/`inheritFrom`/`nativeValue` in the plugin JSON |
| v2 plugin environment variables not visible | `META_PLUGIN_V2` is not declared or the corresponding `title.key` resource id is 0 | Check whether the meta-data resource id is configured; confirm that every entry in the env list is a `NormalEnvV2` |
| FFmpeg not on PATH | The plugin is not enabled or `libffmpeg.so` is missing | Look at `FFmpegPlugin.isAvailable` and `binPath`; confirm whether the symlinks were created |

**Section sources**
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c#L1-L200)

## Conclusion
FoldCraftLauncher modularizes its native capabilities through a clear CMake build pipeline, and takes on the plugin ecosystem with the unified abstraction of `PluginManager` + `AbstractPlugin`. The dual track of v1/v2 renderer declarations guarantees backward compatibility, while the `NATIVE_PREFIX = "**|"` prefix enables transparent path replacement at startup. Combined with `linkerhook` and `vulkan_check`, the project achieves a complete loop of custom Vulkan driver integration and capability detection on arm64-v8a.

## Appendix: plugin meta-data key reference table

| Plugin type | Meta-data Key | Meaning | Notes |
| --- | --- | --- | --- |
| Renderer v1 | `fclPlugin` | Switch | A value of true enables the renderer plugin |
| Renderer v1 | `renderer` | Renderer declaration | Colon-separated: `id:eglName:glName` |
| Renderer v1 | `des` | Description | Renderer name/description |
| Renderer v1 | `boatEnv` | Boat environment variables | Colon-separated key-value pairs |
| Renderer v1 | `pojavEnv` | Pojav environment variables | Colon-separated key-value pairs |
| Renderer v1 | `minMCVer` / `maxMCVer` | Minecraft version range | Optional bounds |
| Renderer v2 | `fclPlugin_V2` | Renderer configuration resource id | Integer resource id pointing to the JSON configuration |
| Driver plugin | `fclPlugin` | Switch | A value of true enables the driver plugin |
| Driver plugin | `driver` | Driver name | Name used for display |
| Driver plugin | `driver_lib` | Driver library file name | May be empty, defaults to `libvulkan_freedreno.so` |
| Driver plugin | `driver_gpu` | GPU family | `adreno`/`mali`/`any`, default `adreno` |
| Native library plugin | `FCLNativePlugin` | Switch | A value of true indicates a native library plugin |
| Native library plugin | `environment` | Environment variable key-value pairs | Space-separated `KEY=VALUE`, supports the `{nativeLibraryDir}` placeholder |
| Native library plugin | `des` / `minMCVer` / `maxMCVer` | Description and version range | Same as Renderer v1 |
| FFmpeg plugin | (no meta-data) | Fixed package name | Package name `net.kdt.pojavlaunch.ffmpeg` |

**Section sources**
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
