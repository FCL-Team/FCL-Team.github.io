---
title: "New code layer com/mio"
sidebar_label: "New code layer com/mio"
---

# New code layer com/mio

<cite>

**Files referenced in this document**
- [AbstractPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt)
- [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt)
- [DriverPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt)
- [PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [_Bundle.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/_Bundle.kt)
- [RendererConfigV2.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt)
- [RendererManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt)
- [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)
- [ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt)
- [VersionPinSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/VersionPinSetting.kt)
- [FavoriteManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt)
- [Renderer.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/Renderer.kt)
- [ModsChanged.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/ModsChanged.kt)
- [DownloadManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt)
- [DownloadService.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt)
- [DownloadListAdapter.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/ui/view/DownloadListAdapter.kt)
- [DownloadSlidePanel.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/ui/view/DownloadSlidePanel.kt)
- [TouchController.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt)
- [TouchControllerInputView.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchControllerInputView.kt)
- [ModChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt)
- [ResourcePack.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ResourcePack.kt)
- [ShaderPack.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ShaderPack.kt)
- [VersionDeepCleaner.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/VersionDeepCleaner.kt)
- [PlayerAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/PlayerAnimation.kt)
- [SkinAnimations.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SkinAnimations.kt)
- [WalkingAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/WalkingAnimation.kt)
- [SwimAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SwimAnimation.kt)
- [FlyingAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/FlyingAnimation.kt)
- [HitAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/HitAnimation.kt)
- [JavaManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/JavaManager.kt)
- [NativeLibPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt)
- [MioLibPatcherManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/MioLibPatcherManager.kt)

</cite>

## Contents
1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Architecture overview](#architecture-overview)
5. [Detailed component analysis](#detailed-component-analysis)
6. [Dependency analysis](#dependency-analysis)
7. [Performance considerations](#performance-considerations)
8. [Troubleshooting guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendix](#appendix)

## Introduction
This chapter focuses on the new code layer `com.mio` in FoldCraftLauncher (located at `FCL/src/main/java/com/mio`). This layer is the launcher's adaptation and extension surface on top of fclayer/fclcore, and takes on renderer management, plugin scanning and instantiation, DataStore persistence aggregation, download foreground keep-alive, touch controller, mod validation and skin animation. It exposes a stable public API while decoupling from the underlying `com.tungsten.fcl` / `com.tungsten.fclcore` by convention: `mio` does not hold the game runtime context directly, but assembles capabilities through static managers (objects) plus DataStore plus plugin manifests (meta-data) as bridges.

## Project structure
`com.mio` is organized into layers by responsibility: `plugin` (abstract base class and two plugin types), `manager` (the renderer entry point), `datastore` (DataStore aggregate models and migration), `download` (dual-channel download and sessions), `ui/view` (UI helper controls and panels), `touchcontroller` (touch layer), `minecraft` (mod/resource pack validation), `skin` (skin animations), `data` (domain data), plus a number of utility classes. The diagram below gives an overview.

```mermaid
graph TB
    subgraph "com.mio new code layer"
        PM["PluginManager<br/>plugin scanning / enable cache"]
        AP["AbstractPlugin<T><br/>lazy init + iterate enabledApps"]
        RP["RendererPlugin<br/>v1/v2 renderer parsing"]
        DP["DriverPlugin<br/>Turnip default + GPU gating"]
        NLP["NativeLibPlugin<br/>native library injection"]
        RM["RendererManager<br/>built-in Renderer set"]
        DS["AppSettings<br/>DataStore aggregation"]
        DM["DownloadManager / Service"]
        MC["ModChecker<br/>mod conflict checks"]
        SK["SkinAnimations + PlayerAnimation"]
        TC["TouchController"]
    end
    subgraph "fclayer / fclcore"
        FCL["com.tungsten.fcl"]
        CORE["com.tungsten.fclcore"]
    end
    PM --> AP
    AP --> RP
    AP --> DP
    AP --> NLP
    RP --> RM
    RM --> FCL
    DS --> PM
    DM --> CORE
    MC --> RM
    MC --> PM
    SK --> CORE
    TC --> CORE
```

**Diagram sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)

**Section sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)

## Core components
- **PluginManager**: scans installed plugin APKs once (identified by meta-data), maintains the disabled set (persisted via DataStore), and exposes the filtered result through `enabledApps`; it also provides `invalidate` / `refreshAll` so that uninstalls and installs invalidate the cache and trigger a rescan.
- **AbstractPlugin\<T\>**: abstract base class for plugin lists; it lazily initializes `items`, calls `onInit`, iterates `PluginManager.enabledApps` and calls `parse` on each entry, and provides `refresh` to rebuild the list.
- **RendererPlugin**: parses two kinds of renderer plugins, v1 (meta-data string keys) and v2 (JSON configuration resource id), maintains the v2 user environment variable preferences (DataStore), and converts the v2 configuration back into a v1-semantics `Renderer` registered in the list.
- **DriverPlugin**: loads the Turnip default driver and gates custom drivers by GPU family; exposes the currently selected entry as `selected`.
- **RendererManager**: centrally declares the built-in `Renderer` entries (GL4ES / VGPU / Zink / NGGL4ES / MobileGlues), loads `RendererPlugin` and `DriverPlugin` in turn inside `init`, and provides the `findRenderer` / `getRenderer` lookup interfaces plus in-place replacement via `replaceRenderer`.
- **DataStore aggregation**: `AppSettingsPreference` merges the eight setting categories gameItemBar, guide, launchCount, modSort, plugin, skinAnimation, vulkanCheck and versionPin into a single JSON file, and migrates automatically from the legacy split files through `LegacySettingsMigration`.
- **DownloadManager / DownloadService**: the registry for non-blocking downloads, notifying progress through `TaskExecutor` and `StateFlow`; `DownloadService` only acts as a foreground service keep-alive and stops once all tasks finish.
- **ModChecker**: performs runtime validation by mod.id (touch controller, PhysX architecture, Replay Mod FFmpeg, Axiom native libraries, Sodium/Embeddium compatibility with GL4ES, and so on).
- **Skin animation system**: `PlayerAnimation` plus multiple concrete animations (walking/swimming/flying/hit and so on) plus `SkinAnimations` for unified management, with the switches persisted through DataStore.
- **TouchController**: the touch input layer, including custom Views and layout parsing.

**Section sources**
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [PlayerAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/PlayerAnimation.kt)
- [SkinAnimations.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SkinAnimations.kt)
- [TouchController.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt)

## Architecture overview

```mermaid
classDiagram
    class PluginManager {
        +PluginType RENDERER/DRIVER/NATIVE_LIB/FFMPEG
        +META_PLUGIN = "fclPlugin"
        +META_PLUGIN_V2 = "fclPlugin_V2"
        +Meta META_NATIVE_PLUGIN
        +allApps(context): List
        +enabledApps(context): List
        +isEnabled(context, pkg): Boolean
        +setEnabled(context, pkg, enabled): void
        +invalidate()
        +refreshAll(context)
    }

    class AbstractPlugin~T~ {
        +items: MutableList~T~
        +init(context): void
        +refresh(context): void
        #onInit(context)
        #parse(app): void
    }

    class RendererPlugin {
        +rendererList: List~Renderer~
        +parse(app)
        -parseV1(app, bundle)
        -parseV2(app, bundle)
        -buildV2Renderer(pkg, entry)
        +envPrefs: Map
        +saveScope
    }

    class DriverPlugin {
        +DEFAULT_DRIVER_LIB
        +GPU_ADRENO/GPU_MALI/GPU_ANY
        +selected: Driver
        +driverList: List~Driver~
        +parse(app)
    }

    class RendererManager {
        +RENDERER_GL4ES/VGPU/ZINK/NGGL4ES/MOBILEGLUES
        +rendererList: MutableList~Renderer~
        +init(context): void
        +refresh(context): void
        +findRenderer(id): Renderer?
        +getRenderer(id): Renderer
        +replaceRenderer(renderer): void
    }

    class AppSettingsSerializer {
        +defaultVal: AppSettingsPreference
        +readFrom(input)
        +writeTo(data, output)
    }

    class DownloadManager {
        +tasks: StateFlow~List~
        +progress: StateFlow~Float~
        +submit(title, task, executor)
        +install(info)
        +discard(info)
        +cancel(info)
    }

    PluginManager --> AbstractPlugin : "shares enabledApps"
    AbstractPlugin <|-- RendererPlugin
    AbstractPlugin <|-- DriverPlugin
    RendererPlugin --> RendererManager : "register/replace"
    DriverPlugin --> RendererManager : "select driver"
    RendererManager --> PluginManager : "indirect dependency"
    RendererPlugin --> AppSettingsSerializer : "read env preferences"
    DownloadManager --> TaskExecutor : "fclcore"
```

**Diagram sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)

## Detailed component analysis

### 1) Manager and RendererManager: renderer management and session
`RendererManager` is an object that centrally defines the five built-in `Renderer` instances (GL4ES, VGPU, Zink, NGGL4ES/Krypton Wrapper, MobileGlues), builds and inserts them into `rendererList` in one pass inside `init(context)`, and then calls `RendererPlugin.init` and `DriverPlugin.init` so that plugin renderers and drivers become available together. It exposes:

- `rendererList`: lazily initialized, returns a mutable list consumed directly by UI adapters.
- `findRenderer(id)`: exact lookup, returning `null` when not found.
- `getRenderer(id)`: falls back to `RENDERER_NGGL4ES` when nothing is found, guaranteeing an exception-free path for callers.
- `refresh(context)`: clears the list, rebuilds it through `RendererPlugin.refresh`, and re-registers the built-in entries.
- `replaceRenderer(renderer)`: replaces a plugin renderer instance in place by id, used for hot updates after v2 environment variables change.

Lifecycle notes:
- `isInit` guards against repeated initialization; `refresh` sets the flag and rebuilds.
- Plugin renderers are appended at the end of `addRenderer()`, after the built-in entries, and the UI display order follows that order.

```mermaid
flowchart TD
    Start([call init]) --> Check{"already initialized?"}
    Check -->|yes| End([end])
    Check -->|no| BuildBuiltin["build the five built-in Renderer instances"]
    BuildBuiltin --> InitRP["RendererPlugin.init(context)"]
    InitRP --> InitDP["DriverPlugin.init(context)"]
    InitDP --> AddRenderers["add built-in entries + plugin entries"]
    AddRenderers --> SetFlag["isInit = true"]
    SetFlag --> End
```

**Diagram sources**
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)

**Section sources**
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)

### 2) plugin system: abstract base class, extension points and discovery flow

#### 2.1 Responsibilities of AbstractPlugin
`AbstractPlugin<T>` defines the unified contract for plugin lists:
- `items`: lazily initialized; on first access it calls `init(FCLApp.getAppContext())`, and afterwards it can be used directly.
- `init(context)`: marks itself initialized, calls the subclass `onInit(context)` (which may populate built-in entries), then iterates `PluginManager.enabledApps(context)` and calls `parse(it)`.
- `refresh(context)`: clears `items`, resets the initialization flag and re-runs `init`.
- `parse(app: PluginManager.PluginApp)`: implemented by subclasses for their own meta-data parsing.

In this way all plugin types share the scanning and enable-state logic and differ only in the parsing step.

```mermaid
sequenceDiagram
    participant Call as "caller"
    participant Plugin as "AbstractPlugin<T>"
    participant PM as "PluginManager"
    participant Impl as "subclass implementation (RendererPlugin/DriverPlugin)"
    Call->>Plugin: items
    Plugin->>Plugin: isInit? false -> init(context)
    Plugin->>Impl: onInit(context)
    Plugin->>PM: enabledApps(context)
    PM-->>Plugin: List<PluginApp>
    loop for each enabled plugin
        Plugin->>Impl: parse(app)
        Impl->>Plugin: add(parse result)
    end
    Plugin-->>Call: return list
```

**Diagram sources**
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

#### 2.2 RendererPlugin: renderer extension point
`RendererPlugin` extends `AbstractPlugin<Renderer>`; its main behaviour is:

- **v1 mode**: reads fields such as `renderer`(gl:eGL:native) / `boatEnv` / `pojavEnv` / `minMCVer` / `maxMCVer` from meta-data, builds a `Renderer` and registers it.
- **v2 mode**: takes precedence over v1; `fclPlugin_V2` in meta-data points to a JSON configuration file inside the APK resources (`@string/config`), and `RendererConfigV2` describes the full schema:
  - `displayName`, `rendererId`, `rendererGLPath`, `rendererEGLPath`, `dlopenLibPaths`
  - `env`: contains `NormalEnv` / `SelectableEnv` / `CustomizableEnv` / `ToggleableEnv`
  - `minMCVer` / `maxMCVer`
- **Environment variables and preferences**: data structures such as `EnvSpec`, `OrderedSpec`, `EnvValue` and `EnvType` describe how the dialog is presented and how values are returned; `envPrefs` is read from DataStore and saved asynchronously through `saveScope`, keyed by package name to flat key-value pairs.
- **v2 to v1 conversion**: `buildV2Renderer` turns a v2 configuration into a v1-semantics `Renderer` (for example `rendererGLPath` / `rendererEGLPath` carry a `**|` prefix meaning they are replaced with the plugin nativeLibraryDir, while the v1 convention of starting with `/` concatenates the plugin directory at runtime).
- The `EnvType` enum (SELECTABLE / CUSTOMIZABLE / TOGGLEABLE / ORDERED) and `OrderedSpec` (the candidate set must be unique and must exactly cover the default order; inheritance must specify nativeValue).

```mermaid
flowchart TD
    PStart(["parse(app)"]) --> HasV2{"meta contains fclPlugin_V2 ?"}
    HasV2 -->|yes| ParseV2["read configResId → parse RendererConfigV2<br/>collect titles → V2Entry"]
    ParseV2 --> BuildV2["buildV2Renderer → build Renderer and addRenderer"]
    HasV2 -->|no| HasV1{"meta contains fclPlugin ?"}
    HasV1 -->|yes| ParseV1["split by renderer:egl:native<br/>build Renderer and addRenderer"]
    HasV1 -->|no| Noop["skip"]
    BuildV2 --> Done(["done"])
    ParseV1 --> Done
    Noop --> Done
```

**Diagram sources**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)
- [_Bundle.kt:1-10](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/_Bundle.kt#L1-L10)

`RendererConfigV2` uses a sealed interface to express the four environment variable shapes, and `Json` sets `ignoreUnknownKeys = true` to stay forward compatible.

**Section sources**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)
- [_Bundle.kt:1-10](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/_Bundle.kt#L1-L10)

#### 2.3 DriverPlugin: driver extension point
`DriverPlugin` likewise extends `AbstractPlugin<Driver>`:
- The built-in Turnip (`libvulkan_freedreno.so`) acts as the fallback; `onInit` adds it and sets it as `selected`.
- `parse` reads `driver` / `driver_lib` / `driver_gpu` from meta-data; when they are not declared explicitly it falls back to the defaults.
- The `gpu` value constants are `GPU_ADRENO` / `GPU_MALI` / `GPU_ANY`, which gate whether a custom driver is loaded.
- `add(driver)` first de-duplicates (by path) and then appends, avoiding duplicate registration.

`Driver.selected` is the single entry point for driver selection; it is back-filled from the per-version settings when the game is launched (the behaviour described in the documentation comments).

**Section sources**
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)

#### 2.4 PluginManager discovery and instantiation flow
- **Identification strategy**: `fullScan(pm)` iterates all non-system apps that have a launcher entry (`ACTION_MAIN`) and treats an app as a plugin when it declares one of `META_PLUGIN` / `META_NATIVE_PLUGIN` / `META_PLUGIN_V2`; `scan` additionally always includes the FFmpeg plugin package name.
- **Caching**: `PREF_SCAN_CACHE` caches the plugin package names already detected, so later runs only query those packages; the full scan result is written to the cache, and when the cache hits a background verification (`scheduleCacheVerify`) is triggered so that uninstalls are noticed.
- **Disabled state**: `disabledPackages` is an in-memory cache backed by a `MutableStateFlow`; on first use it synchronously pulls `plugin.disabledPlugins` from DataStore, and `setEnabled` updates both memory and DataStore.
- **Invalidation and refresh**: `invalidate()` clears the scan flag and prepares to skip the cache once; `refreshAll` calls each plugin's `refresh` to rebuild its list (internally through `refreshPlugins`) without re-running discovery.
- **Lazy icon loading**: `PluginApp.icon` uses `lazy(LazyThreadSafetyMode.NONE)` to defer loading the APK icon, resolving it only when the management page needs it.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Scanning : "first access to allApps / enabledApps"
    Scanning --> CacheHit : "package name cache hit"
    Scanning --> FullScan : "skip cache / first run"
    CacheHit --> FilterDisabled : "read disabled set"
    FullScan --> ScanApps : "iterate PackageManager"
    ScanApps --> ScanApps : "classify by meta-data"
    ScanApps --> FilterDisabled : "collect distinctBy + sort"
    FilterDisabled --> RefreshPlugins : "refresh each plugin list"
    RefreshPlugins --> Ready(["ready"])
    FullScan --> Ready
```

**Diagram sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

**Section sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

### 3) data / datastore: persistence scheme and DataStore usage patterns
`datastore/AppSettings.kt` is the core of persistence:
- **Aggregate root**: `AppSettingsPreference` merges eight domain data classes into a single JSON file (`app_settings.json`), and the field default values are the factory settings.
- **Serializer**: `AppSettingsSerializer` implements `Serializer<AppSettingsPreference>`; `readFrom` uses `Json { ignoreUnknownKeys = true }` to ignore unknown keys and falls back to the default value on `SerializationException`, which allows fields to be renamed or removed, while `writeTo` switches to `Dispatchers.IO` to write to disk.
- **Legacy migration**: `LegacySettingsMigration` scans the legacy split files under `filesDir/datastore/` (`game_item_bar_settings.json`, `guide_settings.json`, `launch_count_settings.json`, `mod_sort_settings.json`, `plugin_settings.json`, `skin_animation_settings.json`, `vulkan_check.json`), decodes and merges them one by one, and `cleanUp` deletes the leftover temporary files.
- **Context extension**: `appSettingsDataStore` is a Kotlin property delegate providing the `data` flow and `updateData`.
- **Other settings**: `ModSortSetting.kt` and `VersionPinSetting.kt` carry the local models for mod sorting and version pinning respectively (used alongside the aggregate).

```mermaid
flowchart TD
    Read(["read appSettingsDataStore.data"]) --> Deserialize["Json.decodeString<br/>ignoreUnknownKeys=true"]
    Deserialize --> Ok{"decode succeeded?"}
    Ok -->|yes| ReturnPref["return AppSettingsPreference"]
    Ok -->|no| UseDefault["fall back to AppSettingsPreference()"]
    UseDefault --> ReturnPref
    ReturnPref --> Use(["caller writes back with updateData"])
```

**Diagram sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

**Section sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt)
- [VersionPinSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/VersionPinSetting.kt)

### 4) ui / util / touchcontroller: feature classification and public API
- **ui/dialog series**: dialogs related to renderers, Java management, touch mapping and so on (such as `RendererAdvancedDialog`, `JavaManageDialog`, `GamepadMapDialog`), which usually take the results of `RendererManager` / `PluginManager` for display and editing.
- **ui/view series**:
  - `DownloadListAdapter` / `DownloadSlidePanel`: linked with `DownloadManager.tasks` / `progress`, showing in-progress downloads and handling clicks to open the panel or to run install/discard actions.
  - `CursorView`, `DraggableTextView`, `GuideOverlayView`, `WaveProgressView`: general-purpose UI helper controls.
  - `SwipeMenuLayout`, `FCLAppBarLayout`: list gesture and AppBar behaviour wrappers.
- **ui/adapter series**: `PluginManageAdapter`, `RendererSelectItemAdapter`, `RendererOverrideItemAdapter`, `ManageJavaItemAdapter`, `GamepadMapItemAdapter`, which bind lists around `RendererManager`, `PluginManager`, Java and gamepad configuration.
- **util**: general utilities such as `AndroidUtil`, `AnimUtil`, `CenterCropDrawable`, `DialogUtil`, `DisplayUtil`, `GuideUtil`, `LauncherUtil`, `ParseUtil.java`, `LayoutConverter.kt`.
- **touchcontroller**: `TouchController` and `TouchControllerInputView` form the touch input layer; it is enabled where the `ModChecker.touchcontroller` mod is detected (`bridge.setHasTouchController(true)`), and it is the touch bridge provided by `com.mio`.

Public API conventions:
- UI code should obtain renderer data through `RendererManager.findRenderer/getRenderer` and `RendererManager.rendererList` instead of operating on the lower layers directly.
- Download progress is observed through the `StateFlow` exposed by `DownloadManager.tasks` / `progress`.
- Plugin state is read and modified through `PluginManager.isEnabled` / `setEnabled` / `allApps` / `enabledApps`.
- Settings reads and writes always go through `context.appSettingsDataStore`.

**Section sources**
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadListAdapter.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/ui/view/DownloadListAdapter.kt)
- [DownloadSlidePanel.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/ui/view/DownloadSlidePanel.kt)
- [TouchController.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt)
- [TouchControllerInputView.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchControllerInputView.kt)
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)

### 5) minecraft/ModChecker and the skin animation system

#### 5.1 Implementation points of ModChecker
`ModChecker.check(bridge, mod)` branches on `mod.id`:
- `touchcontroller`: enables `bridge.setHasTouchController(true)`.
- `physicsmod`: extracts the architecture of the specified ELF so from the ZIP (`getElfArchFromZip`), and throws an error when the device is not x86 but the so architecture is x86.
- `valkyrienskies`, `mcef`, `imblocker` / `ingameime` / `inputmethodblocker`, `borderlesswindow`, `flashback`, `ixeris`: throw immediately to block loading.
- `yes_steve_model`: checks whether the main so and the android so exist and throws when either is missing.
- `replaymod`: first calls `FFmpegPlugin.discover(context)`; if no FFmpeg plugin is available it throws and provides a download link hint.
- `axiom`: checks the ImGui native so; if it is absent and no environment variable containing `imgui.library` is found in `NativeLibPlugin.pluginList`, it throws.
- `sodium` / `embeddium`: throws when the current renderer is GL4ES and the Minecraft version is >= 1.17.

```mermaid
flowchart TD
    Enter(["check(mod)"]) --> Switch{"mod.id"}
    Switch -->|touchcontroller| SetTC["bridge.setHasTouchController(true)"]
    Switch -->|physicsmod| CheckPHX["compare so architecture inside ZIP → may throw"]
    Switch -->|valkyrienskies / mcef| BlockIM["throw directly"]
    Switch -->|yes_steve_model| CheckYSM["so existence check"]
    Switch -->|replaymod| CheckFF["discover FFmpeg plugin → throw on miss"]
    Switch -->|borderlesswindow| BlockBW["throw"]
    Switch -->|axiom| CheckAxiom["check so and NativeLibPlugin imgui.library"]
    Switch -->|sodium/embeddium| SodiumBlock["throw when GL4ES + version >= 1.17"]
    Switch -->|flashback/ixeris| BlockOther["throw"]
    SetTC --> Next(["continue"])
    CheckPHX --> Next
    BlockIM --> Err(["throw ModCheckException"])
    CheckYSM --> Next
    CheckFF --> Next
    BlockBW --> Err
    CheckAxiom --> Next
    SodiumBlock --> Err
    BlockOther --> Err
```

**Diagram sources**
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)

In addition, `ResourcePack.kt` / `ShaderPack.kt` / `VersionDeepCleaner.kt` handle resource pack and shader concerns as well as deep version cleanup; `javaManager.kt` provides Java version management.

**Section sources**
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [ResourcePack.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ResourcePack.kt)
- [ShaderPack.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ShaderPack.kt)
- [VersionDeepCleaner.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/VersionDeepCleaner.kt)
- [JavaManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/JavaManager.kt)

#### 5.2 Skin animations (Walking / Swimming / Flying / Hit)
Skin animations use `PlayerAnimation` as the abstract base class and derive multiple behaviours:
- `IdleAnimation`, `WalkingAnimation`, `RunningAnimation`, `CrouchAnimation`, `SpinJumpAnimation`
- `HandsUpRunningAnimation`, `HandsUpJumpingAnimation`
- `SwimAnimation`, `FlyingAnimation`, `HitAnimation`, `WaveAnimation`
- `SkinAnimations`: unified management of the registration and switching of the animations above, working with `SkinAnimationSetting` (DataStore) to control `animationId`, `solidLayerEnabled`, `upperBodySeparated`, `tapSoundEnabled` and so on.
- Helpers: `BoxMesh`, `PlayerModel`, `SolidSkinLayer`, `SkinTextureLoader`, `SkinTapSound`, `AnimationDialog`.

In terms of data flow, the animation ID comes from `AppSettingsPreference.skinAnimation.animationId` (default `"walking"`); after switching, `SkinAnimations` updates the state of `PlayerAnimation` and drives updates in the render loop.

**Section sources**
- [PlayerAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/PlayerAnimation.kt)
- [SkinAnimations.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SkinAnimations.kt)
- [WalkingAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/WalkingAnimation.kt)
- [SwimAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SwimAnimation.kt)
- [FlyingAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/FlyingAnimation.kt)
- [HitAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/HitAnimation.kt)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

### 6) com.mio/download dual-channel download and concurrency fixes
`DownloadManager` is the global registry for non-blocking downloads:
- `Submit(title, task, executor)` and its overloads (supporting `installAction` / `cleanupAction`) wire a task in, increment the id, push it into `_tasks` and expose it to the UI through a `StateFlow`.
- When the first task arrives it tries to start `DownloadService` as a foreground service; if that fails it degrades to holding only a wake lock and continuing the download.
- It listens for changes on `task.progressProperty()` to refresh the notification and the aggregated progress; `ChangeContent` comes from `fclcore`.
- For the modpack pending install mode: on success it sets `ready = true` and keeps the entry in the list, so the user can run `install(info)` to perform the install action or `discard(info)` to clean up temporary files.
- `cancel(info)` directly calls `executor.cancel()`.

Concurrency fix notes (stated explicitly in the comments):
- When removing the listener in `TaskListener.onStop`, **do not call removeTaskListener immediately**, because `AsyncTaskExecutor` is concurrently iterating the listener list (a non-thread-safe ArrayList), and cancelling multiple tasks would trigger a `ConcurrentModificationException`; since `onStop` is the final callback of the task chain, the `executor` is reclaimed when the chain ends, so no manual removal is needed.

```mermaid
sequenceDiagram
    participant Caller as "caller"
    participant DM as "DownloadManager"
    participant Task as "Task<*> (fclcore)"
    participant Exec as "TaskExecutor"
    participant Svc as "DownloadService"
    participant Notif as "NotificationManager"
    Caller->>DM: submit(title, task, executor, ...)
    DM->>DM: _tasks.update{...} add entry
    DM->>DM: requestNotificationPermissionIfNeeded()
    alt first task
        DM->>Svc: startForegroundService(...)
        DM->>Exec: addTaskListener(onStop)
    else existing task
        DM->>Exec: addTaskListener(onStop)
    end
    loop progress changes
        Task-->>DM: progressProperty changed
        DM->>Notif: refreshNotification()
    end
    Exec-->>DM: onStop(success)
    DM->>DM: ready / remove / releaseWakeLock / refreshNotification
```

**Diagram sources**
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

About the concurrency fixes for `CacheRepository`: the repository implementation lives in the fclcore layer (`DefaultCacheRepository` and `com.tungsten.fcl.game.FCLCacheRepository`), and its design targets concurrent de-duplication and failure retry for download tasks; `com.mio.download` cooperates with it by chaining download and install together through the `TaskExecutor` / `Task` combination, ensuring consistent notifications and panel data under concurrency.

**Section sources**
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

### 7) Decoupling conventions and migration advice between the new code layer and fclayer/fclcore
- **Do not hold runtime objects directly**: `com.mio` exposes stable interfaces through `static`/`object` managers (`RendererManager`, `PluginManager`, `DownloadManager`) as much as possible, avoiding coupling Activity/Fragment lifecycles into the core logic.
- **Exchange configuration through DataStore**: all user-configurable items are centralized in `AppSettingsPreference`; new domains should add fields to `AppSettingsPreference` rather than creating new files.
- **Register plugins through meta-data and JSON**: hard-coding plugin package names is forbidden; new renderers/drivers should declare `META_PLUGIN` / `META_PLUGIN_V2` / `META_NATIVE_PLUGIN` in the plugin APK so that `PluginManager` discovers them automatically.
- **Renderer and driver selection always goes through `RendererManager` / `DriverPlugin`**: do not re-implement lookup and fallback logic in callers.
- **Migration advice**:
  1. Migrate the boolean/string settings scattered around into `AppSettingsPreference`.
  2. Legacy split files are already migrated automatically (`LegacySettingsMigration`); new fields should stay backward compatible (`ignoreUnknownKeys=true`).
  3. Renderer v2 configuration should gradually replace v1 meta-data string assembly, moving uniformly to `RendererConfigV2`.
  4. Download logic should reuse `DownloadManager.submit` instead of starting foreground services or handling notification permissions on its own.
  5. Plugin-related logic should go uniformly through `PluginManager.*` instead of calling `PackageManager.queryIntentActivities` directly.

[This section does not reference specific source line numbers; it describes overall conventions]

### 8) FAQ troubleshooting

#### 8.1 Plugin not loaded
- **Symptom**: the expected entries are missing from the renderer/driver list.
- **Investigation order**:
  1. Confirm whether the plugin APK `<meta-data>` contains `META_PLUGIN` (`fclPlugin`) or `META_NATIVE_PLUGIN` (`FCLNativePlugin`), or uses `META_PLUGIN_V2` to specify the v2 JSON resource id.
  2. For v2, check whether `configResId` is 0 (`Parser` returns immediately).
  3. Check whether the plugin is disabled: `PluginManager.setEnabled(context, packageName, false)` writes the package name into `pref.plugin.disabledPlugins`.
  4. If the process cache was not invalidated after a system install/uninstall, call `PluginManager.invalidate()` and then open the plugin management page to trigger `refreshAll`.
  5. The env titles and options of a v2 renderer depend on the same-named string ids in meta-data being non-zero, otherwise the item is skipped.

**Section sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)

#### 8.2 Data writes not taking effect
- **Symptom**: settings are lost after modifying them and restarting immediately.
- **Causes and countermeasures**:
  1. DataStore `writeTo` switches to `Dispatchers.IO`; asserting disk visibility directly on the UI thread races, so wait for `updateData` to complete or use `first()`.
  2. If a corrupted legacy JSON causes a `SerializationException`, everything falls back to the default values; this is the expected protection, and the old file needs to be repaired or reconfigured.
  3. Legacy split-file migration only happens on the first read or write (`shouldMigrate`), and `cleanUp` deletes the leftovers afterwards; if a crash occurs mid-migration, the leftover files are cleaned up again on the next cleanUp.

**Section sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

#### 8.3 Skin animation not triggered
- **Symptom**: the character has no animation after entering the game.
- **Investigation order**:
  1. Confirm whether `AppSettingsPreference.skinAnimation.animationId` matches one of the animation ids registered in `SkinAnimations` (default `"walking"`).
  2. Confirm whether the `solidLayerEnabled` / `upperBodySeparated` / `tapSoundEnabled` configuration affects the display layers (for example turning solidLayer off makes the solid layer invisible).
  3. Check whether `SkinAnimationSetting` is read and written correctly (the `readFrom` exception guard does not silently overwrite other fields).
  4. When using behavioural animations such as `hit` / `swim` / `fly`, confirm that the upper-level state machine really switched to the corresponding animation instance.

**Section sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [SkinAnimations.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SkinAnimations.kt)

#### 8.4 Download notification disappears or stalls
- **Cause**: `DownloadService` calls `stopSelf()` when no tasks remain; `onBind` returns `null`. When the notification permission is not granted it degrades to holding only a wake lock.
- **Countermeasure**: confirm that at least one task is still in `DownloadManager._tasks`; if the system restricts the foreground service, the logs will show the exception-catching branch.

**Section sources**
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

## Dependency analysis

```mermaid
graph LR
    RP["RendererPlugin"] --> RM["RendererManager"]
    RP --> PM["PluginManager"]
    DP["DriverPlugin"] --> PM
    NLP["NativeLibPlugin"] --> PM
    RM --> FCL["com.tungsten.fcl"]
    RM --> CORE["com.tungsten.fclcore"]
    DM["DownloadManager"] --> CORE
    DM --> SVC["DownloadService"]
    MC["ModChecker"] --> RM
    MC --> PM
    MC --> DL["Download (for links)"]
    DS["AppSettings/DataStore"] --> PM
    DS --> RP
    SK["SkinAnimations"] --> CORE
    TC["TouchController"] --> CORE
```

**Diagram sources**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

## Performance considerations
- **Plugin scan cache**: `PluginManager` uses a package name cache to avoid a full `queryIntentActivities` scan every time; the full scan only runs on `invalidate` or the first scan.
- **Lazy icon loading**: `PluginApp.icon` resolves the APK icon only when the management page displays it, avoiding cold start overhead.
- **Serialized DataStore writes**: `AppSettingsSerializer.writeTo` goes through `Dispatchers.IO`, and the aggregated write reduces fragmented IO.
- **Throttled notification updates**: `DownloadManager` posts UI updates through `Schedulers.androidUIThread().execute` in `onStop`, avoiding long blocking on the main thread, and uses `lastStartToast` debouncing to prevent Toast spam.
- **Renderer list**: `RendererManager.init` is idempotently guarded and only `refresh` rebuilds the list, so repeated UI access to the list does not recreate objects.

[This section is general performance guidance and does not reference specific source lines]

## Troubleshooting guide
- Plugin not loaded → check meta-data declarations, disabled state and cache invalidation (see 8.1).
- Data writes not taking effect → check JSON readability and DataStore migration logs (see 8.2).
- Skin animation not triggered → verify `animationId` and `SkinAnimationSetting` (see 8.3).
- Download notification anomalies → watch the foreground service degradation branch and the notification permission (see 8.4).
- `ModChecker` throws → look at the hint text of the corresponding mod.id branch (for example physics library architecture, FFmpeg plugin, Sodium/GL4ES mutual exclusion).

**Section sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)

## Conclusion
The `com.mio` layer is the extensible adaptation surface of FoldCraftLauncher: through the scanning and dispatch model of `PluginManager` + `AbstractPlugin`, the meta-data/v2 registration contracts of `RendererPlugin` / `DriverPlugin`, the centralized management of `RendererManager` and the DataStore aggregation of `AppSettingsPreference`, it achieves low coupling, easy extension and migratable capability assembly. On the download side, `DownloadManager` plus foreground service keep-alive and the `TaskExecutor` chain balance background stability with UI experience. Following the decoupling conventions in this chapter, new features can evolve steadily without intruding into fcllayer/fclcore.

## Appendix
- **Plugin type enum**: `PluginType.RENDERER / DRIVER / NATIVE_LIB / FFMPEG`
- **Meta-data constants**: `META_PLUGIN = "fclPlugin"`, `META_PLUGIN_V2 = "fclPlugin_V2"`, `META_NATIVE_PLUGIN = "FCLNativePlugin"`
- **Download notification ID**: `NOTIFICATION_ID = 1301`, channel `download_v2` (compatible with the legacy channel `download`)
- **Built-in Renderer constants**: `RENDERER_GL4ES`, `RENDERER_VGPU`, `RENDERER_ZINK`, `RENDERER_NGGL4ES`, `RENDERER_MOBILEGLUES`
- **Default driver constants**: `DEFAULT_DRIVER_LIB = "libvulkan_freedreno.so"`, `GPU_ADRENO` / `GPU_MALI` / `GPU_ANY`

**Section sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
