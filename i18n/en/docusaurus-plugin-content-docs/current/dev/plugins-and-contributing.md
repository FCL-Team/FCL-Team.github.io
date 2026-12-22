---
title: "Plugin Extension, Legacy Improvements and Contributing Guide"
sidebar_label: "Plugin Extension, Legacy Improvements and Contributing Guide"
---

# Plugin Extension, Legacy Improvements and Contributing Guide

<cite>

**Files referenced in this document**   
- [PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt)
- [DriverPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt)
- [NativeLibPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt)
- [FFmpegPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt)
- [RendererConfigV2.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [checkstyle.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml)
- [check-codes.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/check-codes.yml)
- [build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [bug-report.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/bug-report.yml)
- [feature-request.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/feature-request.yml)
- [config.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/config.yml)
- [weblate.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/weblate.md)
- [06-fcl-ui.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md)
- [08-fcl-activity-game-setting.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md)
- [09-com-mio.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md)
- [10-fclauncher-sdl.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md)
- [01-fclcore-task-event-launch.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md)
- [02-fclcore-fakefx.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/02-fclcore-fakefx.md)
- [DownloadUI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java)
- [FCLMultiPageUI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcllibrary/component/ui/FCLMultiPageUI.java)
- [Logging.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/Logging.java)

</cite>

## Contents

1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Architecture overview](#architecture-overview)
5. [Detailed component analysis](#detailed-component-analysis)
6. [Dependency analysis](#dependency-analysis)
7. [Performance considerations](#performance-considerations)
8. [Troubleshooting](#troubleshooting)
9. [Conclusion](#conclusion)

## Introduction

This chapter focuses on the extension capabilities, historical baggage and contribution workflow of Fold Craft Launcher. It is written mainly for developers who want to write renderer/driver plugins, contributors who are about to submit code, and people who maintain the repository documentation and translations. The content is divided into three parts:

- **Plugin extension guide**: explains how to write `RendererPlugin`, `DriverPlugin` and `NativeLibPlugin`, and how to integrate the fixed-package-name `FFmpegPlugin`; covers the plugin discovery mechanism, disable persistence, enabled-state switching and the `RendererConfigV2` configuration structure.
- **Legacy issues and improvement directions**: reviews the high-retention port leftovers in `fakefx` and the maintenance cost of having the `DownloadUI` and `FCLMultiPageUI` UI stacks side by side, and records the `volatile` and concurrent container considerations when concurrently reading and writing sensitive state; points out the synchronization risk of `docs/source-reading` and `AGENTS.md` drifting apart; lists the observation points that can be optimized in the control chain from `ControlSys` and `JNI_Pipe` to `GameProc`.
- **Contributing guide**: summarizes the Checkstyle rule boundaries, the recommended conventions for Kotlin and Android Studio default formatting, the CI checks, the PR requirements, the branch strategy, and the complete workflow for submitting localizations through the Weblate web interface.

This guide does not repeat implementation details; instead it condenses the extension points, configuration conventions, checks and FAQ into an actionable checklist.

## Project structure

Plugin-related implementations are concentrated in the `FCL/src/main/java/com/mio/plugin/` package. `PluginManager` scans the installed APKs uniformly and dispatches them to the individual plugin handlers according to their `meta-data` declarations. The `rendererV2Json` parsing lives in `RendererConfigV2.kt` in the same package and is used by the v2 renderer configuration.

```mermaid
graph TB
    PluginManager["Plugin manager<br/>PluginManager"] --> RendererPlugin["Renderer plugin<br/>RendererPlugin"]
    PluginManager --> DriverPlugin["Driver plugin<br/>DriverPlugin"]
    PluginManager --> NativeLibPlugin["Native library plugin<br/>NativeLibPlugin"]
    FFmpegPlugin["FFmpeg plugin probing<br/>FFmpegPlugin"] --> FFMPEG_PACKAGE["Fixed package name<br/>net.kdt.pojavlaunch.ffmpeg"]
    RendererPlugin --> ConfigV2["v2 configuration model<br/>RendererConfigV2"]
    NativeLibPlugin --> PATH_PLACEHOLDER["Native directory placeholder<br/>{nativeLibraryDir}"]
    DriverPlugin --> GPU_ADRENO["GPU family gating<br/>adreno / mali / any"]
```

**Diagram sources**
- [PluginManager.kt:1-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L288)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

The design idea of the plugin manager is: **scan all apps with a launcher entry once, identify plugins by their `meta-data` markers, and hand the results to the concrete plugin type for processing**. This layer is only responsible for lifecycle, caching, the disabled set and list rebuilding; it does not handle renderer paths or environment variable details. Therefore, when adding a new plugin type, you must update the scan result construction, the type set checks and the refresh logic at the same time.

### Plugin types and discovery rules

| Plugin type | Marker location | Has `meta-data` | Key discovery condition |
|---|---|---:|---|
| Renderer | `META_PLUGIN` or `META_PLUGIN_V2` | Yes | The `renderer` field or the JSON configuration resource id is valid |
| Driver | `META_PLUGIN` | Yes | The `driver` field exists |
| Native library | `META_NATIVE_PLUGIN` | Yes | The boolean switch is on and `environment` can be parsed |
| FFmpeg | Fixed package name `net.kdt.pojavlaunch.ffmpeg` | No | The package is installed and contains the main command file |

**Section sources**
- [PluginManager.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L120)
- [PluginManager.kt:201-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L201-L288)

## Core components

The plugin system is composed around four objects:

- **`PluginManager`**: global scanning, disabled set persistence, package name caching, background cache verification and list rebuilding.
- **`RendererPlugin`**: holds the renderer entries, supports both the v1 `meta-data` form and the v2 JSON configuration form; responsible for writing the user's environment variable preferences into the launch chain.
- **`DriverPlugin`**: uniformly manages Vulkan driver adaptation, bundles Turnip, and selects custom drivers through GPU family gating.
- **`NativeLibPlugin`**: collects native library plugins, merges JVM environment arguments, and performs safe path resolution for `{nativeLibraryDir}`.
- **`FFmpegPlugin`**: independent of meta-data scanning; it probes by fixed package name and creates the standard command symlinks.

`RendererConfigV2` describes the v2 renderer configuration, including the display name, renderer id, GL/EGL library paths, extra `dlopen` paths, configurable environment variables, the compatible Minecraft version range, and a serialization configuration that ignores unknown fields.

**Section sources**
- [PluginManager.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L120)
- [RendererPlugin.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L120)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

## Architecture overview

The diagram below shows the basic flow of a plugin from its installed state on the system to the list available in the launcher.

```mermaid
sequenceDiagram
    participant App as "Launcher process"
    participant PM as "PluginManager"
    participant PMgr as "PackageManager"
    participant RP as "RendererPlugin"
    participant DP as "DriverPlugin"
    participant NL as "NativeLibPlugin"

    App->>PM: First access to the plugin list
    PM->>PM: Read the disabled set and the scan cache
    alt Cache hit
        PM->>PMgr: Query the known package names
    else Cache miss
        PM->>PMgr: Full scan of apps with a launcher entry
        PM->>PM: Write back the package name cache
    end
    PM->>PMgr: Determine the plugin type by meta-data
    PM->>RP: parse(app)
    PM->>DP: parse(app)
    PM->>NL: parse(app)
    PM->>PM: refreshPlugins()
    PM->>PMgr: Refresh RendererManager, DriverPlugin, NativeLibPlugin
```

**Diagram sources**
- [PluginManager.kt:120-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L120-L220)

## Detailed component analysis

### RendererPlugin: renderer plugin

`RendererPlugin` takes on three kinds of responsibilities at the same time:

1. Register the identified renderers as unified entries.
2. In v2 mode, load the JSON configuration from the plugin resources and build the environment metadata, the title mapping and the user-selectable options.
3. Convert the user's current environment variable preferences into the final launch environment variables.

The loading path of the v2 configuration is: first check whether `META_PLUGIN_V2` exists in the `meta-data`; if it does, read the `@string` configuration resource id, parse it into `RendererConfigV2` with `rendererV2Json`, then look up the plugin resource id for the title keys in `EnvV2` to build the title mapping, and finally construct the `Renderer` entry. In v1 mode, the entry is constructed directly from string fields such as `renderer`, `des`, `boatEnv`, `pojavEnv` and the version range.

```mermaid
classDiagram
    class RendererPlugin {
        +List~Renderer~ rendererList
        +onInit(context)
        +parse(app)
        -parseV1(app, metaData)
        -parseV2(app, metaData)
        -buildV2Renderer(packageName, entry)
    }
    class EnvSpec {
        +String key
        +EnvType type
        +String title
        +List~String~ options
        +Boolean enabled
        +String value
    }
    class OrderedSpec {
        +List~OrderedOption~ options
        +List~String~ defaultOrder
        +String inheritFrom
        +String nativeValue
    }
    class RendererConfigV2 {
        +String displayName
        +String rendererId
        +String rendererGLPath
        +String rendererEGLPath
        +List~String~ dlopenLibPaths
        +List~EnvV2~ env
    }
    RendererPlugin --> OrderedSpec : "ordered configuration"
    RendererPlugin --> EnvSpec : "dialog specification"
    RendererPlugin --> RendererConfigV2 : "v2 configuration source"
```

**Diagram sources**
- [RendererPlugin.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L120)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

#### Implementation steps for writing a RendererPlugin

1. **Create a standalone Android APK module** and provide a launcher entry on its Application or Activity; otherwise `PluginManager.fullScan` will not recognize it as a plugin.
2. **Declare the plugin type**:
   - v1: set `fclPlugin=true` and provide `renderer`, `des`, `boatEnv`, `pojavEnv`, `minMCVer` and `maxMCVer`.
   - v2: provide `fclPlugin_V2` pointing at the JSON configuration resource id. v2 takes priority; if the old and the new declaration are both present, only the v2 branch is taken.
3. **Prepare the v2 configuration**: add `strings.xml` under `res/values/` and define `@string/config`; the fields must match the `@SerialName` annotations of `RendererConfigV2`. If the environment variables need localized titles, also add string resources matching `title.key` in the same APK resources.
4. **Organize the lib layout**: put the GL library and the EGL library into the plugin APK's `nativeLibraryDir`; in v2 mode the renderer paths are replaced with that directory as prefix.
5. **Declare mutable environment variables**:
   - `NormalEnv`: pass-through only.
   - `SelectableEnv`: provides candidate values, with an optional `check` acting as the enable switch.
   - `CustomizableEnv`: lets the user type freely.
   - `ToggleableEnv`: provides a fixed key/value pair and a switch.
   - `OrderedSpec`: expresses a backend preference order; `options` must be deduplicated, `defaultOrder` must cover every candidate, and `nativeValue` must be provided when inheriting.
6. **Export the static list**: obtain the renderer entries through `RendererPlugin.rendererList`; `items` is maintained internally by `AbstractPlugin` and needs no manual management.

#### v2 configuration item structure

| Configuration item | Type | Purpose | Notes |
|---|---|---|---|
| `displayName` | `String` | Display name and renderer id | The two may be the same |
| `rendererId` | `String` | Unique renderer identifier |
| `rendererGLPath` | `String` | GL library path; in v2 the plugin native directory is prepended automatically |
| `rendererEGLPath` | `String` | EGL library path |
| `dlopenLibPaths` | `List<String>` | Extra dynamically loaded libraries |
| `env` | `List<EnvV2>` | Environment variable declarations |
| `minMCVer` | `String?` | Minimum supported game version |
| `maxMCVer` | `String?` | Maximum supported game version |

#### Environment variable type behavior

| Type | Mutable | Default enable semantics | Typical usage |
|---|---:|---|---|
| `NormalEnv` | No | Always in effect | Pass through a fixed environment |
| `SelectableEnv` | Yes | Always enabled when `check` is `null` | Multiple backend candidates |
| `CustomizableEnv` | Yes | Not enabled when the value is empty | Free-form parameters |
| `ToggleableEnv` | Yes | `toggle` determines the default state | Switch plus parameter |
| ordered | Yes | `defaultOrder` is the initial preference | Backend priorities |

**Section sources**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

### DriverPlugin: driver plugin

`DriverPlugin` exposes the currently selected driver and the complete driver list. After startup it adds the bundled Turnip to the list and makes it the default selection; plugins can append driver entries through `meta-data`. The `gpu` field supports `adreno`, `mali` and `any`, and controls the driver loading branch of the subsequent linkerhook.

| Configuration item | Required | Default | Description |
|---|---:|---|---|
| `driver` | Yes | None | Driver display name |
| `driver_lib` | No | `libvulkan_freedreno.so` | Actual .so file name |
| `driver_gpu` | No | `adreno` | GPU family matching gate |

**Section sources**
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)

### NativeLibPlugin: native library plugin

`NativeLibPlugin` collects the APKs with `FCLNativePlugin=true` and produces `path` and `envMap`. It exposes two main capabilities:

- `pluginList`: the list of native library plugins that are not disabled.
- `getJVMEnv()`: merges the `envMap` of all plugins, for use when launching the game JVM.
- `getPaths(split)`: joins all `path` values with the given separator, typically used for `LD_LIBRARY_PATH`-style scenarios.

`environment` uses space-separated `key=value` pairs and allows a value to start with `{nativeLibraryDir}`. During parsing, the placeholder is replaced with the actual native directory of the plugin APK, and `normalize().toAbsolutePath()` is used to guard against path traversal; results that escape the base directory are rejected.

```mermaid
flowchart TD
    Start(["Parse environment"]) --> ReadEntry["Split key/value pairs by space"]
    ReadEntry --> SplitKey["Split into first=key, rest=value"]
    SplitKey --> CheckPlaceholder{"Does the value start with {nativeLibraryDir}"}
    CheckPlaceholder -->|No| PutMap["Write into the Map"]
    CheckPlaceholder -->|Yes| IsExact{"Is it equal to the complete placeholder"}
    IsExact -->|Yes| UseNativeDir["Use nativeLibraryDir directly"]
    IsExact -->|No| Resolve["baseDir.resolve(input).normalize()"]
    Resolve --> SafeCheck{"Is the result inside baseDir"}
    SafeCheck -->|Yes| UseResolved["Use the absolute path"]
    SafeCheck -->|No| Skip["Return null, block traversal"]
    UseNativeDir --> PutMap
    UseResolved --> PutMap
    PutMap --> Next{"Are there more entries"}
    Next -->|Yes| ReadEntry
    Next -->|No| End(["Return the environment Map"])
```

**Diagram sources**
- [NativeLibPlugin.kt:60-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L60-L114)

**Section sources**
- [NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)

### FFmpegPlugin: fixed package name plugin

`FFmpegPlugin` does not go through meta-data scanning; it uses the fixed package name `net.kdt.pojavlaunch.ffmpeg`. After calling `discover(context)`:

1. Reset the global state.
2. If the plugin is disabled or not installed, clean up the state and the old links.
3. Obtain `nativeLibraryDir` through `PackageInfo`.
4. Check whether `libffmpeg.so` exists.
5. If it exists, create symlinks for `ffmpeg` and `ffprobe` in `FCLPath.FFMPEG_BIN_DIR`, and set the process-level `FFMPEG_PATH`.
6. If the main command link fails, the plugin is treated as unavailable as a whole; if a single sub-command fails, only that item is skipped.

| State field | Meaning | When the plugin is unavailable |
|---|---|---|
| `isAvailable` | Plugin available | `false` |
| `libraryPath` | Plugin native directory | `null` |
| `binPath` | Command directory | `null` |

**Section sources**
- [FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)

### Plugin registration and custom discovery

There is no public "registration API" in the project. A plugin can only use one of the following two approaches:

1. **Deploy the APK to a device or emulator**: make sure there is a launcher entry in `<intent-filter>`; Gradle/AAPT merges the `meta-data` into the APK's `ApplicationInfo.metaData`.
2. **Fixed package name plugin**: only `FFmpegPlugin` uses this approach, and its package name cannot be changed.

The typical call order for discovering custom plugins inside the project is:

1. First access to `allApps` or `enabledApps`.
2. The `scannedApps` getter triggers `scan(context)`.
3. Read or fully scan the package name list.
4. Build `PluginApp` according to `meta-data` and fill in `types`.
5. Each plugin object's `parse(app)` completes its own parsing.
6. `refreshPlugins` notifies `RendererManager`, `DriverPlugin` and `NativeLibPlugin` to rebuild their view data.

If you need to refresh on another thread, call `refreshAll(context)`; if an external uninstall or install happens on the system side, call `invalidate()` first and then access the plugin list again.

**Section sources**
- [PluginManager.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L60-L160)
- [PluginManager.kt:201-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L201-L288)

## Dependency analysis

```mermaid
graph LR
    PluginManager["PluginManager"] --> AbstractPlugin["AbstractPlugin abstract base class"]
    PluginManager --> RendererPlugin
    PluginManager --> DriverPlugin
    PluginManager --> NativeLibPlugin
    RendererPlugin --> RendererConfigV2
    RendererPlugin --> RendererManager
    RendererPlugin --> DataStore
    DriverPlugin --> GPU_FAMILY["GPU family constants"]
    NativeLibPlugin --> PathValidator["Path traversal protection"]
    FFmpegPlugin --> PackageInfo["Android PackageManager"]
    FFmpegPlugin --> FsLinks["Symlinks and system environment variables"]
```

**Diagram sources**
- [PluginManager.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L120)
- [RendererPlugin.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L120)
- [FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)

### Scan and refresh sequence

```mermaid
sequenceDiagram
    participant UI as "Plugin management page"
    participant PM as "PluginManager"
    participant PMgr as "PackageManager"
    participant Plugins as "Plugin handlers"

    UI->>PM: invalidate()
    PM->>PM: Clear isScanInit, skipCacheOnce
    UI->>PM: allApps()
    PM->>PM: scan(context)
    PM->>PMgr: Query package names
    PM->>PM: buildApp() assembles types
    PM->>Plugins: parse(app)
    PM->>PM: refreshPlugins()
    PM->>Plugins: RendererManager, DriverPlugin, NativeLibPlugin refresh
```

**Diagram sources**
- [PluginManager.kt:90-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L90-L170)

## Performance considerations

Plugin scanning involves `PackageManager` queries, resource reads, JSON parsing and I/O, so the design includes several performance safeguards:

- Package names are cached in SharedPreferences to avoid traversing the whole device every time.
- Icons are lazily loaded with `LazyThreadSafetyMode.NONE` and read only when the management page needs them.
- The disabled set loads the small file synchronously only on first access.
- The background `scheduleCacheVerify` waits two seconds and writes the cache and rebuilds the list only after detecting a change in the installed packages.
- `RendererPlugin` restores the environment variable preferences from DataStore only at `onInit`.
- `FFmpegPlugin.createLinks` attempts the links one by one; a failure only skips that item and does not affect the remaining commands.

Note that `refreshAll`, `invalidate`, `allApps` and `enabledApps` are all `synchronized`, and modifications to `scannedApps` during scanning are still protected by the lock. If `setDisabled` is called repeatedly in high-frequency UI callbacks, it keeps triggering DataStore writes; it is better to batch frequent toggles before persisting them.

**Section sources**
- [PluginManager.kt:30-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L30-L170)
- [FFmpegPlugin.kt:70-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L70-L122)

## Troubleshooting

### Plugin does not appear after installation

1. Confirm that the package contains a launcher entry.
2. Confirm that it is not a system app (unless it is the fixed FFmpeg package name).
3. Confirm that the correct switch is used in `meta-data`.
4. Open the plugin management page or call `refreshAll` so that `invalidate` invalidates the layout cache.
5. Check whether the package name cache is corrupted; if the log shows a JSON deserialization exception, it degrades to a full scan.

### FFmpeg plugin reported unavailable

`isAvailable == false` can come from any of the following stages:

- The plugin is disabled.
- The package is not installed.
- `applicationInfo` is null.
- `nativeLibraryDir` is null.
- `libffmpeg.so` does not exist.
- Creating the command directory failed.
- Creating the main command symlink failed.

While investigating, watch whether `libraryPath` and `binPath` are null, and whether `FFMPEG_PATH` has been unset or set successfully.

### Native library plugin path traversal rejected

`safePath` requires the resolved absolute path to be a subpath of `baseDir`. If the `environment` value is written in a form that escapes the native directory, the result resolves to `null` and is skipped. In that case, change it to a valid path relative to the plugin directory, or use `{nativeLibraryDir}` for a complete replacement.

### RendererConfigV2 parsing fails

- Skipped when the configuration resource id is 0.
- `OrderedSpec.options` must not be empty or contain duplicates.
- `defaultOrder` must correspond exactly to the candidate values.
- `nativeValue` must be provided when inheriting from a parent entry.
- Unknown fields are ignored; field name casing must match `@SerialName`.

**Section sources**
- [PluginManager.kt:120-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L120-L288)
- [FFmpegPlugin.kt:40-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L40-L122)
- [NativeLibPlugin.kt:70-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L70-L114)
- [RendererConfigV2.kt:60-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L60-L105)

## Legacy issues and improvement directions

### fakefx leftover dead code cleanup plan

`fakefx` is a mechanical rename-only port of the OpenJFX data layer, covering beans, binding, collections, event, the JavaBean adapter chain and util/converter. What FCL actually uses is mainly the narrow interface of `Simple*Property`, `ObservableList`, `FXCollections`, `Bindings`, Listener and `StringConverter`.

Suggested cleanup priority:

1. **Annotate first rather than delete immediately**: add `@Deprecated` and a migration note to whole packages confirmed to have zero external imports.
2. **Delete the clear dead islands first**: for example the event subpackage with no external imports, the JavaBean adapter chain that only references itself within the package, and the converter subpackage.
3. **Keep the infrastructure**: `ListChangeBuilder`, `ChangeHelper`, `ElementObserver`, `MappingChange` and the various `ListenerHelper` classes are infrastructure depended on internally by the collection wrapper classes and must not be deleted as dead code.
4. **Change the consumers before the interfaces**: `setting/VersionSetting` and others already use plain fields plus listener callbacks; during migration you must ensure that `FakeFX` properties are no longer indirectly referenced by other modules.
5. **Verify compilation and runtime before deleting**: because configuration classes with `ignoreUnknownKeys=true` are tolerant, runtime checks alone may not reveal usages of deprecated APIs, so compile-time assertions should take priority.

### Recommendations for unifying the DownloadUI and FCLMultiPageUI dual stacks

In the current UI system, `UIManager` drives multiple `FCLCommonUI` instances with `ViewPager2`, while `FCLMultiPageUI` provides paging, the temporary page stack and back handling. Another important page, the download page `DownloadUI`, builds its own three-layer content and temporary page stack and does not reuse the standard paging protocol of `FCLMultiPageUI`. This causes three practical problems:

- The temporary page stack semantics are scattered: `showTempPage/dismissCurrentTempPage/dismissAllTempPages` and the `DownloadUI` overlay are stacked inside the same Activity.
- Switching tabs requires manually handling `dismissAllTempPages()`, visibility switching and `switchType`.
- Many cross-UI jumps hard-code explicit page ids, including `LocalModListAdapter`, `ResourcePackListPage`, `ShaderPackListPage` and `FavoritePage`.

Suggested evolution path:

1. **Freeze the page id and tab id constants first** to avoid mis-switching during the unification refactor.
2. **Encapsulate the `DownloadUI` temporary page stack as a testable stack service**, consolidating `Overlay`, fade in/out and swipe-down-to-go-back into one shared behavior.
3. **Change cross-UI jump parameters from raw int to a data class** containing at least the target page id, the filter conditions and the context profile.
4. **Gradually make `DownloadUI` reuse the lifecycle semantics of `FCLMultiPageUI`** instead of continuing to copy the `setupPages/showTempPage/dismissAllTempPages` pattern.
5. **Finally unify the entry point**: dispatch through `UIManager` or a new `NavigationService`, and forbid each UI from directly holding an `Activity` and page id constants for deeply coupled jumps.

### Concurrency safety considerations

Several concurrency semantics in the plugins and the UI deserve special attention:

| Scenario | Current risk | Recommendation |
|---|---|---|
| Plugin scan cache flags | `verifyScheduled`, `skipCacheOnce` and `disabledLoaded` use `@Volatile` | Keep volatile, but do not rely on visibility alone to solve races; the modification logic should be combined with `synchronized` or a coroutine lock |
| Disabled set | In memory it uses `MutableStateFlow`, persistence is written asynchronously | Update memory immediately after writing; a persistence failure should not roll back the UI |
| Scan results | add/clear/getAll of `scannedApps` are `@Synchronized` | The list snapshot should use `toList()` when read |
| Environment variable preferences | v2 entries are built at initialization | Do not share intermediate maps directly during parsing |
| FFmpeg state | `isAvailable`, `libraryPath` and `binPath` are `var` | State reset and link creation must run serially to avoid parallel discover calls overwriting each other |
| Plugin management page list | Views are removed on recycle and the adapter is rebuilt on tab switch | Network requests must be cancelled on detach to avoid callbacks after the view holder is stale |
| RecyclerView binding | `LocalModListAdapter` starts a remote query on attach and debounces it | Cancel the Job immediately after unbinding to prevent memory leaks |
| Download search state | `DownloadSearchViewModel.State` is kept in the ViewModelStore | Avoid losing state when the Activity is recreated |

About `ConcurrentHashMap`: the project does not use this type in the plugin package, but if it is introduced in new code, avoid check-then-act compound operations on it; complex actions should go into `compute`, `computeIfAbsent` or a transactional callback. In addition, iteration over a `HashMap` does not support modification; additions and removals inside a loop must explicitly iterate over a copy or use `removeIf`.

**Section sources**
- [PluginManager.kt:30-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L30-L120)
- [FFmpegPlugin.kt:30-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L30-L122)
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)

### Potential optimizations in ControlSys → JNI_Pipe → GameProc

The source reading documents show that the control layer is passed from `ControlSys` through `JNI_Pipe` to the game process `GameProc`. Common problems in this kind of bridging chain include:

1. **No back pressure on the message queue**: if the upstream produces faster than JNI can send, the buffer may grow. Limit the queue capacity or pause upstream collection.
2. **Unstable serialization format**: a field name change on either side of the JNI boundary causes crashes or silently dropped frames. Add a version number or schema validation when the protocol changes.
3. **Insufficient error propagation**: when one side closes, both directions of the pipe should be notified, otherwise the other end may wait forever.
4. **Hot reload timing**: control layout changes should be driven by upper-layer events rather than re-parsing every frame.
5. **Log alignment**: the logs of `ControlSys` and of the JNI side need to be correlated by session id or control session id, which makes it easier to investigate key drift, auto-repeat and dropped keys.
6. **JNI blocking risk**: avoid long-running IO or main-thread waits inside JNI callbacks; dispatch back to Kotlin/Java coroutines or a Handler instead.
7. **Thread affinity**: the call boundaries between the game rendering thread, the input collection thread and the Java business threads must be clear; avoid holding UI references directly on non-Java threads.

These points are best addressed incrementally: add boundary checks and logging first, then sequence number validation, and only finally rework the queue and scheduling strategy.

**Section sources**
- [01-fclcore-task-event-launch.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md)
- [07-fcl-control.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md)
- [Logging.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/Logging.java)

## Contributing guide

### Code style

Checkstyle uses `config/checkstyle/checkstyle.xml` and is integrated through the Gradle checkstyle plugin. The design principles of the rule set are as follows:

- Based on the upstream HMCL rule set, with no line length constraint, no mandatory javadoc and no ban on star imports.
- Only keep checks that the existing code already satisfies.
- Ported or third-party code does not participate in the checks, including lwjgl, libsdl and fakefx.
- New code is still expected to use the Android Studio default formatting style.

The key items covered by the current rules include: tabs, duplicate keys in properties, the file length limit, javadoc missing `@deprecated`, missing `@Override`, package annotation location, the exception variable name in an empty catch, brace position, array type syntax, immutable exceptions, long integer literals, redundant modifiers, simplified return values, string comparison, the number of top-level classes, the number of thrown methods, OuterTypeFilename, the position of switch default, empty statements, equals/hashCode, finalize, switch fall-through, illegal instantiation, parameter count, generic whitespace, redundant imports and illegal imports.

**Recommended practices:**

- Use `Ctrl+Alt+L` in Android Studio for consistent formatting.
- Indent with 4 spaces.
- Opening brace on the same line, K&R style.
- Keep `} else {` and `} catch {` on one line.
- Do not use `==` for string comparison.
- Pass a `Locale` for locale-sensitive case conversion.
- Files larger than 2000 lines should have utility classes extracted by function.

**Section sources**
- [checkstyle.xml:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml#L1-L105)
- [build.gradle.kts:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L40)

### Kotlin formatting

The repository has no separate ktlint or spotless configuration, so Kotlin code should stay consistent with the IDE default formatting and avoid mixed-style conflicts with the Java Checkstyle rules. When adding Kotlin files, follow these rules:

- Use the camel case and underscore naming recommended by Kotlin.
- Use sealed class/interface for enum-like data structures, such as `EnvV2`.
- Prefer data class for pure data.
- Avoid side effects in the primary constructor; put I/O in an initialization function or a factory method.
- Coroutine callbacks should carry an explicit scope and release it on destruction.

### Commit conventions and PR workflow

The repository enables structured issue templates and has disabled blank issues:

| Template | Purpose | Main requirements |
|---|---|---|
| Bug Report | Report a bug | Fill in the launcher version, device information, Java version, renderer, game version, mod information and logs |
| Feature Request | Propose a new feature | State the requirement, the reason and any optional solutions |
| config | Blank issues are forbidden | Cannot be submitted without selecting a template |

Recommended PR workflow:

1. Create or reference an issue first.
2. Create a feature branch on your personal fork.
3. You should be able to run the code checks locally before submitting.
4. CI must pass Build and Check Codes.
5. The PR description should include the impact scope, the testing approach and the rollback strategy.
6. Documentation changes should be synchronized with `docs/source-reading` and the relevant README.
7. Large changes should be split into logically independent PRs.

**Section sources**
- [bug-report.yml:1-131](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/bug-report.yml#L1-L131)
- [feature-request.yml:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/feature-request.yml#L1-L45)
- [config.yml:1-1](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/config.yml#L1-L1)

### CI checks

The repository CI consists mainly of two workflows:

**Build workflow**

- Builds on the multi-architecture matrix `all`, `arm`, `arm64`, `x86`, `x86_64`.
- Team branches build with release signing; external forks and PRs use a debug build.
- Uploads the apk artifact of each architecture.
- Ignores triggers from changes to `.github/workflows`, `.md` and `version_map.json`.

**Check Codes workflow**

- Watches `*.java` and `*.kt`.
- Runs checkstyle on JDK 17.
- Generates a reviewdog report and uploads the artifact when a PR fails.

This means that after submitting a Java change, even if the build succeeds, it may still fail to merge because of a style check failure.

**Section sources**
- [build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [check-codes.yml:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/check-codes.yml#L1-L54)

### Branch strategy

The Weblate workflow requires translation commits to be pushed to the `weblate` branch and merged into `main` manually by a maintainer, and it must use a merge commit rather than squash. The recommended setup is therefore:

- `main`: the stable mainline branch, with branch protection enabled and PR review required.
- `weblate`: the branch that Weblate pushes translations to for review.
- Temporary feature branches: `feature/<name>`, `fix/<name>`, `refactor/<name>`, merged and deleted immediately after submission.
- Large refactor branches: state the impact scope in advance, submit in batches, and avoid diverging from the mainline for a long time.

### Weblate localization contribution workflow

We can contribute translations without installing any translation tool:

1. Register an account on the Weblate website.
2. Open the `Fold Craft Launcher` project page.
3. Select a language and click "Translate".
4. Edit the corresponding entries of `values-*/strings.xml` directly.
5. After submitting, Weblate automatically pushes to the `weblate` branch and creates a PR.
6. Maintainers review on GitHub and merge with a merge commit.

Important constraints:

- The file mask of the component is `FCL/src/main/res/values-*/strings.xml`.
- The source language is English.
- For new language directories, use Android language codes in the `pt-rBR` style.
- Strings with `translatable="false"` are read-only and do not participate in translation.
- Android has built-in validation for format placeholders such as `%s` and `%1$s`, so no extra tool is needed to check them.
- Do not push language files manually to `main`; synchronize with Weblate instead.

The project slug in the badge link must be `foldcraftlauncher`, and the component slug must be `fcl`.

**Section sources**
- [weblate.md:1-65](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/weblate.md#L1-L65)

### Acknowledgements and related project references

This project references and integrates several upstream capabilities, including but not limited to HMCL, the RendererPlugin-v2 serialization convention of ZalithLauncher, LWJGL, SDL-related ports and the Weblate hosted translation platform. Thanks to:

- All contributors who have submitted code.
- Users who contribute translations in multiple languages through Weblate.
- Plugin authors who provide renderer, driver and FFmpeg plugins.
- Users who report problems, attach logs and help reproduce issues.

For related project references, see the README at the repository root, the English README, the Russian README and the documents under `docs/source-reading`.

## FAQ

### Q1: Should I develop a v1 or a v2 renderer plugin?

Prefer v2. v2 provides a structured `RendererConfigV2` through `@string/config` and supports richer environment variables, localized titles and the `OrderedSpec` preference order. v1 uses meta-data string fields and is less flexible, but it is still supported.

### Q2: Can a plugin APK provide only one renderer?

Yes. Each `meta-data` declaration corresponds to one plugin APK; the same APK can also declare several types at once, such as renderer, driver and native library, with the exception of FFmpeg, whose type is determined by the fixed package name.

### Q3: What if I changed the environment variables but they did not take effect?

First check whether `envPrefs` was written to DataStore correctly; then confirm that `EnvType` matches the UI control type; finally check whether the v1/v2 parsing branch selected the expected renderer entry. Note that v2 takes priority, so an old v1 declaration is not used again when both are present.

### Q4: Why does the game still not find the command after adding the FFmpeg plugin?

Confirm that `libffmpeg.so` exists in the plugin native directory; confirm that `FCLPath.FFMPEG_BIN_DIR` is writable; confirm that the `ffmpeg` link was created successfully; confirm that `FFMPEG_PATH` was not cleared accidentally. A single command link failure does not interrupt the remaining commands, but a main command failure makes the whole plugin unavailable.

### Q5: Why is the cache not refreshed after a plugin is disabled?

`PluginManager` maintains the disabled set in memory, but system events for APK installation/uninstallation are not synchronized automatically. Call `invalidate()` first and then re-enter the plugin management page, or call `refreshAll` directly.

### Q6: Checkstyle reports many warnings I do not care about, should I fix them?

If the warnings come from ported code under the lwjgl, libsdl or fakefx directories, Checkstyle already excludes those paths. If the warnings come from the launcher's own Java code, fix them one by one according to the Checkstyle configuration file; if something really cannot be fixed immediately, you can suppress it locally by adding `//CHECKSTYLE:OFF ... //CHECKSTYLE:ON` in a comment, but do not abuse it.

### Q7: What if I broke a translation file by hand?

Restore the original strings file on `main` and let Weblate push again. Pushing hand-edited language files directly to `main` causes Git conflicts with the Weblate pushes.

### Q8: How do I test whether unifying the two UI stacks breaks existing functionality?

Focus on verifying that:

1. Every tab of `DownloadUI` can still `switchType` correctly.
2. The temporary page stack is cleared correctly on back and on tab switch.
3. Cross-UI jumps use unified parameters instead of scattered integer constants.
4. The jump parameters of `LocalModListAdapter`, `ResourcePackListPage`, `ShaderPackListPage` and `FavoritePage` are consistent.
5. The existing `showTempPage/dismissAllTempPages` calls of `FCLMultiPageUI` are unaffected.

**Section sources**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [FFmpegPlugin.kt:40-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L40-L122)
- [PluginManager.kt:60-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L60-L170)
- [checkstyle.xml:10-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml#L10-L30)
- [06-fcl-ui.md:40-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L40-L96)

## Conclusion

The plugin system separates the installed state on the system, meta-data, resource configuration and data models quite cleanly: `PluginManager` handles discovery and state, `RendererPlugin`, `DriverPlugin`, `NativeLibPlugin` and `FFmpegPlugin` each handle their own semantics, and `RendererConfigV2` provides a stable v2 configuration contract. This layering keeps the cost of adding a new plugin type manageable, but it also requires developers to follow the existing discovery conventions, disable persistence and refresh sequence.

Regarding legacy improvements, the high-fidelity port in `fakefx` still contains a large amount of code with zero external references, which can be cleaned up in stages following the dead code list; the `DownloadUI` and `FCLMultiPageUI` dual stacks should be unified gradually to reduce the scattering of temporary page stacks, page ids and jump parameters; concurrency-sensitive state should keep the combined strategy of volatile plus list snapshots, and compound check-then-act operations should be avoided when using concurrent containers; the JNI bridge of the control chain should first be hardened in terms of logging, numbering and error propagation.

The contribution workflow already has Checkstyle, multi-architecture Build, Weblate and localization guidance. Contributors are advised to submit in small steps, test before opening a PR, keep documentation in sync with code, and follow the merge commit rule for translation merges. This makes it possible to keep improving the extensibility and multilingual experience of Fold Craft Launcher without sacrificing stability.