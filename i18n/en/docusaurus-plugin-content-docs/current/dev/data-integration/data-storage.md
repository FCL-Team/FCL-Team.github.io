---
title: "Data Storage Design"
sidebar_label: "Data Storage Design"
---

# Data Storage Design

<cite>

**Files referenced in this document**
- [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)
- [ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt)
- [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt)
- [FavoriteDatabase.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt)
- [FavoriteGroupEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt)
- [DownloadFavoriteEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt)
- [FavoriteGroupDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt)
- [DownloadFavoriteDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt)
- [FavoriteManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt)
- [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java)
- [1.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json)
- [2.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json)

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

## Introduction
This chapter revolves around the persistence layer of FoldCraftLauncher. Its goal is to help developers quickly understand the responsibility boundaries of the three kinds of data storage and how they collaborate:

1. **DataStore preference configuration system**: centered on the merged `AppSettingsPreference` data model, it describes the structure, default values and migration strategy of each domain configuration, as well as the special conventions for plugin renderer environment variables.
2. **Favorites database (Room)**: it describes the schema differences between version `v1 → v2`, entity responsibilities, DAO query semantics, and the design motivation behind FavoriteManager driving the UI through an in-memory mirror and `StateFlow`.
3. **Path and file system conventions**: it itemizes the path constants in `FCLPath` and their sources, and explains the division of labor among the three levels of runtime directories in the launch chain.

Finally, a configuration item summary table and a data flow diagram are given, making it easy to trace in both directions from "UI settings → disk persistence".

## Project structure
The persistence code involved in this analysis is mainly concentrated in the following module locations:

| Concern | Main files |
|---|---|
| DataStore settings model and migration | [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt), [ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt) |
| Renderer plugin environment variable reads and writes | [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt) |
| Room database definition and migration | [FavoriteDatabase.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt) |
| Favorite entities | [DownloadFavoriteEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt), [FavoriteGroupEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt) |
| DAO | [DownloadFavoriteDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt), [FavoriteGroupDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt) |
| Favorites business facade | [FavoriteManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt) |
| Runtime and user file paths | [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java) |
| Room schema snapshots | [1.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json), [2.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json) |

```mermaid
graph TB
    UI["UI pages<br/>mod sorting, plugin environment, favorites page"] --> Store["DataStore<br/>app_settings.json"]
    UI --> Room["Room database<br/>download_favorites.db"]
    Store --> AppSettingsModel["AppSettingsPreference<br/>multi-domain data class"]
    Room --> Entities["DownloadFavoriteEntity<br/>FavoriteGroupEntity"]
    UI --> Paths["FCLPath<br/>runtime path constants"]
    Store -. "PluginPreference.rendererEnvPrefs" .-> Plugin["RendererPlugin<br/>onInit / buildV2Renderer"]
    Room --> Manager["FavoriteManager<br/>in-memory mirror + StateFlow"]
    Manager --> DAOs["DownloadFavoriteDao<br/>FavoriteGroupDao"]
```

**Diagram sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [RendererPlugin.kt:100-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L100-L230)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [FavoriteManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L1-L190)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

**Section sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [FavoriteManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L1-L190)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

## Core components
The current persistence layer consists of three mutually independent components that together serve launch and the UI:

| Component | Responsibility | Key implementation location |
|---|---|---|
| DataStore preference system | Aggregates application configuration fields; handles migration from legacy split files; provides the serializer | [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt), [ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt) |
| Room favorites database | Out-of-process persistence for download resource favorite entries and custom groups | [FavoriteDatabase.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt), [DownloadFavoriteEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt), [FavoriteGroupEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt) |
| Path constants and directory initialization | Computes the JRE, JNA, LWJGL, plugin, skin, background and other paths and creates the directories automatically | [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java) |
| Renderer plugin environment variables | Reads plugin-level environment variables from DataStore and participates in JVM argument assembly during the renderer build stage | [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt) |
| Favorites business facade | Uses in-memory collections to avoid the state inconsistency of rapid repeated taps caused by Flow callback latency | [FavoriteManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt) |

### DataStore preference system essentials
- All application-level configuration is merged into a single `AppSettingsPreference` object; each domain is a `@Serializable data class` with default values.
- The serializer enables `ignoreUnknownKeys = true`, so adding or renaming fields does not cause the whole configuration to fall back to default values.
- The one-time migration from the legacy layout, which split configuration into multiple JSON files per domain, is completed by `LegacySettingsMigration`, which deletes the leftover files afterwards.
- The globally effective mod sorting preference separately exposes `ModSortManager`, encapsulating the first-load logic of `runBlocking { data.first() }`.
- Plugin environment variables live in `PluginPreference.rendererEnvPrefs`, structured as "package name → Map\<variable key, string value>".

**Section sources**
- [AppSettings.kt:20-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L20-L120)
- [AppSettings.kt:120-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L193)
- [ModSortSetting.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L1-L43)

### Favorites database essentials
- `FavoriteDatabase` uses `exportSchema = true` to export the schema at compile time; at runtime it declares version 2 and registers `MIGRATION_1_2`.
- `FavoriteConverters` uses `kotlinx.serialization.json.Json` to serialize `List<String>` into the `TEXT` of the `categories` and `groups` columns.
- The v2 migration adds the `groups` column to `download_favorites` and creates the `favorite_groups` table for the first time.
- FavoriteManager maintains an in-memory ID set and two `StateFlow`s: the favorites list in reverse order and the group list in ascending order.

**Section sources**
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [DownloadFavoriteEntity.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt#L1-L43)
- [FavoriteGroupEntity.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt#L1-L19)
- [DownloadFavoriteDao.kt:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt#L1-L22)
- [FavoriteGroupDao.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt#L1-L19)

### Path system essentials
- `FCLPath.loadPaths(context)` computes the runtime library paths, user file paths and shared paths in one pass, then runs `init(path)` on all directories to create them.
- `RUNTIME_DIR` is the space where the built-in JRE lives; the mod runtime is placed separately in `MOD_RUNTIME_DIR`, and user files all fall under `FILES_DIR`.
- Java 8 / 17 / 21 / 25, JNA, LWJGL, CacioCavallo, FFmpeg, plugins, background images, skins, controller configuration and the shared directory are all defined uniformly by this class.

**Section sources**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

## Architecture overview
The architecture diagram below shows how the UI layer consumes DataStore, Room and path constants at the same time:

```mermaid
sequenceDiagram
    participant User as "User interface"
    participant ModSort as "ModSortManager"
    participant DS as "appSettingsDataStore"
    participant RP as "RendererPlugin"
    participant FM as "FavoriteManager"
    participant DB as "FavoriteDatabase"
    participant Path as "FCLPath"

    User->>ModSort: "Select the sort field and ascending or descending order"
    ModSort->>DS: "updateData { modSort = ... }"
    DS-->>ModSort: "Written to app_settings.json on the next read"

    RP->>DS: "Read plugin.rendererEnvPrefs in onInit"
    DS-->>RP: "Return package name → environment variable map"
    RP->>RP: "buildV2Renderer assembles the Pojav environment variables"

    User->>FM: "toggle / setGroups"
    FM->>DB: "upsert / deleteById"
    DB-->>FM: "Flow callback triggers the StateFlow update"
    FM-->>User: "favorites and groups refresh directly"

    User->>Path: "Read RUNTIME_DIR / MOD_RUNTIME_DIR / FILES_DIR"
```

**Diagram sources**
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)
- [AppSettings.kt:160-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L160-L193)
- [RendererPlugin.kt:170-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L170-L230)
- [FavoriteManager.kt:50-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L50-L120)
- [FCLPath.java:60-115](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L115)

## Detailed component analysis

### DataStore preference configuration system

#### Data model layering
Application settings adopt an aggregate structure of "one main data class + multiple domain data classes". `AppSettingsPreference` aggregates the eight categories of settings — game item bar, guide, launch count, mod sorting, plugin, skin animation, Vulkan check and version pinning — into a single DataStore file.

Every domain field carries a factory default value:
- An empty device that has never migrated legacy data gets the complete default values.
- When existing data only lacks new fields, unknown keys are ignored and missing fields take default values, so field evolution is safe.

| Domain data class | Main fields | Purpose |
|---|---|---|
| `GameItemBarSetting` | `slideSelection`, `doubleTapSwapHands` | Slide selection and double-tap swap hands behavior of the game home toolbar |
| `GuidePreference` | `shownTags` | Feature guide tags already shown, avoiding repeated popups |
| `LaunchCountSetting` | `totalLaunchCount`, `pityCounter`, `pendingPopup` | Launch count statistics and prompt counters |
| `ModSortPreference` | `field`, `ascending` | Sort dimension and ascending or descending order of the mod list |
| `PluginPreference` | `disabledPlugins`, `rendererEnvPrefs`, `miolibpatcher*` series | Plugin disabling, renderer environment variables, MioLibPatcher injection switches and patch items |
| `SkinAnimationSetting` | `animationId`, `solidLayerEnabled`, `upperBodySeparated`, `tapSoundEnabled` | Player skin animation and sound switches |
| `VulkanCheckPreference` | `record` | Result of the most recent Vulkan capability check |
| `VersionPinPreference` | `pinned` | Profile name → list of pinned version ids |

**Section sources**
- [AppSettings.kt:20-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L20-L120)

#### `PluginPreference.rendererEnvPrefs` structure and UI value semantics
The data structure of plugin environment variables is "package name → Map\<variable key, string>", and the concrete value semantics are determined by `EnvType` in the plugin configuration:

| Environment variable type | UI control | Storage key and value semantics |
|---|---|---|
| `SELECTABLE` | Dropdown; an enable switch can be attached | `key` stores the selected value; if `checkable` exists, `key@enabled` is also saved to indicate whether it is enabled, with the value `"true"` or `"false"` |
| `CUSTOMIZABLE` | Text input box | `key` stores any string entered by the user |
| `TOGGLEABLE` | Switch | `key` stores no valid value; the actual enabled state is saved in `key@enabled` |
| `ORDERED` | Preference order of the options | The candidate set and the default order are described as metadata by the v2 configuration, while its final value is still written through the `EnvValue.value` flow |

During the UI build stage:
- Dropdown options first insert the default value, then merge the candidate values from the plugin configuration, and finally deduplicate.
- For an enableable `selectable`, the current enabled state is taken from `@enabled` first, otherwise it falls back to the default boolean in the plugin configuration.
- The current value of `customizable` is the text entered by the user; when there is no `default`, it falls back to an empty string.
- The current enabled state of `toggleable` is taken from `@enabled`; when unset, it falls back to the default enabled state in the plugin configuration.

`RendererPlugin.onInit()` reads `appSettingsDataStore.data.first().plugin.rendererEnvPrefs` once when plugin scanning starts and puts the result into the in-memory `envPrefs`; then `getConfigurableEnvs(packageName)` retrieves the flat key-value pairs by package name and passes the `EnvSpec` to the renderer environment variable dialog. After confirmation, `updateEnvConfigs()` updates the memory, calls `storeEnvPrefs()` to persist asynchronously, and rebuilds the `Renderer` of that plugin at the same time.

**Section sources**
- [RendererPlugin.kt:100-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L100-L230)
- [RendererPlugin.kt:230-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L230-L320)

#### Mod sort enum and `ModSortField`
`ModSortField` defines the sort dimensions of the mod list:

| Enum value | Sort semantics |
|---|---|
| `DEFAULT` | Displays incrementally in scan load order, without a full re-sort |
| `NAME` | Sorts by mod display name |
| `FILE_NAME` | Sorts by mod file name |
| `SIZE` | Sorts by mod file size |
| `DATE` | Sorts by mod time information |

The sort preference also saves `ascending` to control ascending or descending order. `ModSortManager.set()` first uses `current()` to ensure the first read has completed, then immediately overwrites the in-memory `MutableStateFlow` value, and calls `updateData` to write to DataStore in the IO scope. Since `ModSortPreference.field` has no corresponding standalone `VersionPinSetting`, version pinning is done by `VersionPinPreference.pinned`: it uses the Profile name as the outer key, the value is the list of pinned version ids of that profile, and the list order is the pinned order in the UI.

```mermaid
flowchart TD
    Start(["Set mod sort"]) --> LoadCurrent["current() first reads DataStore"]
    LoadCurrent --> SetMemory["Set the MutableStateFlow in-memory value"]
    SetMemory --> LaunchPersist["IO coroutine calls updateData"]
    LaunchPersist --> CopyPref{"Did modSort change after Copy"}
    CopyPref -->|"Yes"| WriteFile["Write app_settings.json"]
    CopyPref -->|"No"| End(["End"])
    WriteFile --> End
```

**Diagram sources**
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)

**Section sources**
- [ModSortSetting.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L1-L43)
- [AppSettings.kt:40-65](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L40-L65)
- [AppSettings.kt:100-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L100-L118)

### Favorites Database and schema migration

#### Room singleton and DAO responsibilities
`FavoriteDatabase` lazily creates the instance through a synchronized double check in its companion object, avoiding concurrent duplicate construction of the Room database, and uses the fixed file name `download_favorites.db`. It exposes two DAOs:
- `DownloadFavoriteDao`: Flow observation, full reads, insert/update and delete of favorite entries.
- `FavoriteGroupDao`: ASC-ordered Flow, insert/update and delete of the group table.

`FavoriteConverters` is responsible for converting `List<String>` into a JSON string and storing it in a `TEXT` column, falling back to an empty list when decoding fails; it is used for the `categories` and `groups` fields.

**Section sources**
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [DownloadFavoriteDao.kt:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt#L1-L22)
- [FavoriteGroupDao.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt#L1-L19)

#### Entity responsibilities
`DownloadFavoriteEntity` represents a favorite entry of a CurseForge or Modrinth download resource. The primary key is the platform prefix plus the platform project id, for example "CURSEFORGE:12345"; `source` and `type` keep the platform and resource category names respectively, `favoriteTime` records the favorite time, `categories` stores the category string array, and the new field `groups` holds the list of custom group ids it belongs to.

`FavoriteGroupEntity` represents a user-defined group, containing the group id, name and creation time. Favorite entries reference `favorite_groups.groupId` through `groups`, forming the relation "one entry can belong to multiple groups".

| Field | Type | Meaning |
|---|---|---|
| `id` | TEXT primary key | Favorite entry id |
| `source` | TEXT | Platform marker |
| `type` | TEXT | Resource category |
| `modId` | TEXT | Platform-side project id |
| `slug` | TEXT | Platform slug |
| `title` | TEXT | Title |
| `description` | TEXT | Description |
| `iconUrl` | TEXT | Icon address |
| `pageUrl` | TEXT | Detail page address |
| `downloadCount` | INTEGER | Download count |
| `categories` | TEXT | Category JSON array |
| `favoriteTime` | INTEGER | Favorite timestamp |
| `groups` | TEXT | Group id list JSON array |

**Section sources**
- [DownloadFavoriteEntity.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt#L1-L43)
- [FavoriteGroupEntity.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt#L1-L19)

#### Schema differences from v1 to v2
v1 only has the favorites table and contains no group field; v2 adds the group column and the group table.

| Comparison dimension | Schema v1 | Schema v2 | Impact |
|---|---|---|---|
| Favorites table | `download_favorites` | `download_favorites` | Table name unchanged |
| Favorites table primary key | `id` | `id` | No change |
| Category field | `categories`, TEXT | `categories`, TEXT | No change |
| Favorite time | `favoriteTime`, INTEGER | `favoriteTime`, INTEGER | No change |
| Group column | None | `groups`, TEXT, non-null, default `'[]'` | Existing entries are automatically filled with an empty group |
| Group table | None | `favorite_groups`, containing `groupId`, `name`, `createTime` | Adds the custom group master table |
| Database identityHash | `86f481024604a049112b4c4c06f58873` | `8d6138234b2d1c8442d073615542508a` | Requires an explicit `Migration` |
| Migration script | None | `ALTER TABLE` add column + `CREATE TABLE favorite_groups` | Executed by `MIGRATION_1_2` |

```mermaid
erDiagram
  DOWNLOAD_FAVORITES {
    TEXT id PK
    TEXT source
    TEXT type
    TEXT modId
    TEXT slug
    TEXT title
    TEXT description
    TEXT iconUrl
    TEXT pageUrl
    INTEGER downloadCount
    TEXT categories
    INTEGER favoriteTime
    TEXT groups
  }

  FAVORITE_GROUPS {
    TEXT groupId PK
    TEXT name
    INTEGER createTime
  }

  DOWNLOAD_FAVORITES ||--o{ FAVORITE_GROUPS : "groups list references groupId"
```

**Diagram sources**
- [1.json:1-97](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json#L1-L97)
- [2.json:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json#L1-L133)

#### FavoriteManager in-memory mirror and concurrency mutual exclusion
FavoriteManager has three design motivations:

1. **Avoid reading stale state on rapid repeated taps**. When toggling a favorite, the in-memory set and the `StateFlow` are updated immediately, without waiting for the Room Flow callback. This lets the swipe menu reflect the "favorited" determination immediately.
2. **Dual-channel update of the UI and the database**. `applyList` first updates the `favoriteIds` index set, then writes the `List`, turning the `isFavorited(id)` query into an O(1) set lookup.
3. **Prevent duplicate group creation**. Creating and renaming groups are both serialized through `groupMutex.withLock`; the lock is taken before the duplicate check, then a group with the same name is reused or failure is returned; when deleting a group, the `groups` of the affected entries are also deduplicated, and the favorite set whose `favoriteTime` already exists is written back in batches.

```mermaid
flowchart TD
    Click(["User taps favorite"]) --> Check{"Does the in-memory idSet already contain it"}
    Check -->|Favorited| Remove["deleteById removes the entry"]
    Check -->|Not favorited| Add["Set favoriteTime and the group list"]
    Remove --> UpdateMemory["Remove the id and refresh the StateFlow"]
    Add --> Upsert["upsert the favorite entry"]
    Upsert --> UpdateMemory
    UpdateMemory --> Done(["UI refreshes immediately"])
```

**Diagram sources**
- [FavoriteManager.kt:60-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L60-L140)

**Section sources**
- [FavoriteManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L1-L190)
- [FavoriteDatabase.kt:30-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L30-L64)

### Path and file system conventions

#### `FCLPath` path constants and actual value sources
`FCLPath.loadPaths(context)` uses the Android application context, external storage and the package name to assemble the runtime directory and the user file directory, then runs `mkdirs()` on all target directories.

| Constant | Actual value source | Purpose |
|---|---|---|
| `NATIVE_LIB_DIR` | `context.getApplicationInfo().nativeLibraryDir` | Directory where the JNI native libraries live |
| `LOG_DIR` | External storage `/FCL/log` | Application log output directory |
| `CACHE_DIR` | `fclauncher` under the application cache directory | Application cache |
| `RUNTIME_DIR` | `context.getDir("runtime")` | Root directory of runtime resources such as the built-in JRE, JNA and LWJGL |
| `JAVA_PATH` | `RUNTIME_DIR/java` | Base path of the Java runtime environment |
| `JAVA_8_PATH` | `RUNTIME_DIR/java/jre8` | Built-in Java 8 path |
| `JAVA_17_PATH` | `RUNTIME_DIR/java/jre17` | Built-in Java 17 path |
| `JAVA_21_PATH` | `RUNTIME_DIR/java/jre21` | Built-in Java 21 path |
| `JAVA_25_PATH` | `RUNTIME_DIR/java/jre25` | Built-in Java 25 path |
| `JNA_PATH` | `RUNTIME_DIR/jna` | JNA native library directory |
| `LWJGL_DIR` | `RUNTIME_DIR/lwjgl` | LWJGL runtime library directory |
| `CACIOCAVALLO_8_DIR` | `RUNTIME_DIR/caciocavallo` | CacioCavallo directory used by Java 8 |
| `CACIOCAVALLO_17_DIR` | `RUNTIME_DIR/caciocavallo17` | CacioCavallo directory used by Java 17+ |
| `MOD_RUNTIME_DIR` | `context.getDir("runtime_mod")` | Runtime directory dedicated to mods |
| `FILES_DIR` | `context.getFilesDir()` | User file root directory |
| `PLUGIN_DIR` | `FILES_DIR/plugins` | Plugins, Authlib Injector, MioLibPatcher, etc. |
| `FFMPEG_BIN_DIR` | `FILES_DIR/ffmpeg_bin` | FFmpeg plugin command directory |
| `BACKGROUND_DIR` | `FILES_DIR/background` | Login background images and videos |
| `SKIN_DIR` | `FILES_DIR/skin` | Skin resource directory |
| `CONTROLLER_DIR` | External storage `/FCL/control` | Controller configuration files |
| `SHARE_DIR` | External storage `/FCL/share` | Shared directory |
| `PRIVATE_COMMON_DIR` | `externalFilesDir/.minecraft` | Private common `.minecraft` directory |
| `SHARED_COMMON_DIR` | External storage `/FCL/.minecraft` | External shared `.minecraft` directory |

Other constants such as `AUTHLIB_INJECTOR_PATH`, `LIB_PATCHER_PATH`, `MIO_LAUNCH_WRAPPER`, `LT_BACKGROUND_PATH`, `DK_BACKGROUND_PATH` and `LIVE_BACKGROUND_PATH` are assembled from `PLUGIN_DIR` and `BACKGROUND_DIR`, and finally `getLatestGameLog()` returns the log file path.

**Section sources**
- [FCLPath.java:15-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L15-L60)
- [FCLPath.java:60-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L121)

#### The actual meaning of the three initializations in path loading
`init(path)` in `FCLPath` is only responsible for "creating the directory if it does not exist"; it does not distinguish the call timing. The so-called three initializations are essentially reflected in the unified initialization of the three categories of directories with different responsibilities in `loadPaths`:

| Initialization stage | Paths involved | Division of labor in launch orchestration |
|---|---|---|
| Application runtime environment initialization | `LOG_DIR`, `CACHE_DIR`, `RUNTIME_DIR` and their subdirectories | Resolves the local native libraries and prepares the JRE and graphics backend runtime resources, for direct use by the JVM or the rendering libraries |
| Mod runtime environment initialization | `MOD_RUNTIME_DIR` | Holds mod-related runtime content, isolated from the built-in application runtime to avoid mutual pollution |
| User file initialization | `FILES_DIR`, `PLUGIN_DIR`, `FFMPEG_BIN_DIR`, `BACKGROUND_DIR`, `SKIN_DIR` and the shared directories | Carries plugins, backgrounds, skins, controllers and `.minecraft` user data, which the user can modify, import or back up |

```mermaid
flowchart LR
    SubA["Built-in runtime"] --> Runtime["RUNTIME_DIR"]
    Runtime --> J8["JAVA_8_PATH"]
    Runtime --> J17["JAVA_17_PATH"]
    Runtime --> J21["JAVA_21_PATH"]
    Runtime --> J25["JAVA_25_PATH"]
    Runtime --> JNA["JNA_PATH"]
    Runtime --> LWJGL["LWJGL_DIR"]
    Runtime --> Cacio8["CACIOCAVALLO_8_DIR"]
    Runtime --> Cacio17["CACIOCAVALLO_17_DIR"]

    SubB["Mod runtime"] --> ModRuntime["MOD_RUNTIME_DIR"]

    SubC["User files"] --> Files["FILES_DIR"]
    Files --> Plugins["PLUGIN_DIR"]
    Files --> FF["FFMPEG_BIN_DIR"]
    Files --> BG["BACKGROUND_DIR"]
    Files --> Skin["SKIN_DIR"]
```

**Diagram sources**
- [FCLPath.java:25-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L25-L105)

**Section sources**
- [FCLPath.java:60-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L121)

## Dependency analysis
The internal dependencies of the data layer are as follows:

```mermaid
graph TB
    AppSettingsModel["AppSettingsPreference"] --> PluginPref["PluginPreference"]
    PluginPref --> EnvPrefs["rendererEnvPrefs<br/>Map<package name, Map<key, value>>"]
    RendererPlugin["RendererPlugin"] --> EnvPrefs
    AppSettingsModel --> ModSort["ModSortPreference"]
    ModSortManager["ModSortManager"] --> ModSort
    FavoriteDatabase --> DownloadEntity["DownloadFavoriteEntity"]
    FavoriteDatabase --> GroupEntity["FavoriteGroupEntity"]
    FavoriteDatabase --> DownloadDao["DownloadFavoriteDao"]
    FavoriteDatabase --> GroupDao["FavoriteGroupDao"]
    FavoriteManager --> DownloadDao
    FavoriteManager --> GroupDao
    FavoriteManager --> DownloadEntity
    FavoriteManager --> GroupEntity
    FCLPath --> RuntimeDirs["RUNTIME_DIR / MOD_RUNTIME_DIR / FILES_DIR"]
```

**Diagram sources**
- [AppSettings.kt:80-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L80-L120)
- [RendererPlugin.kt:170-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L170-L230)
- [FavoriteDatabase.kt:20-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L20-L64)
- [FavoriteManager.kt:20-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L20-L120)
- [FCLPath.java:25-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L25-L105)

The coupling characteristic between modules is that "the UI faces the facade rather than database details":
- Mod sorting is exposed uniformly by `ModSortManager`; the UI only cares about the field and ascending or descending order.
- Favorites operations are initiated uniformly by `FavoriteManager`; DAOs only appear centrally inside it.
- Plugin environment variables are managed by `RendererPlugin`; the UI only provides keys and values and does not participate in DataStore persistence details.
- Path access is provided by the `FCLPath` static entry point, and the launch chain reads it on demand.

**Section sources**
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)
- [FavoriteManager.kt:50-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L50-L190)
- [RendererPlugin.kt:230-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L230-L320)

## Performance considerations

1. **DataStore reads and writes**
   - `AppSettingsSerializer.writeTo` explicitly switches to `Dispatchers.IO` to write the byte array, avoiding blocking the main thread.
   - `ModSortManager.current()` uses an `AtomicBoolean` to ensure the first `data.first()` is triggered only once, preventing repeated cold-start IO caused by high-frequency reads.
   - Both `writeTo` and `readFrom` use `kotlinx.serialization`, combined with `ignoreUnknownKeys` to reduce the parsing failure cost during version migration.

2. **Migration path**
   - `LegacySettingsMigration.shouldMigrate` first checks whether legacy files exist before reading, avoiding a directory scan on every startup.
   - `cleanUp` clears the legacy files and possibly leftover temporary files in one pass, avoiding the accumulation of disk fragments.

3. **Room Flow and in-memory mirror**
   - `FavoriteManager` collects `observeAll()` and immediately writes into the in-memory set and the `StateFlow`, so the UI can respond to rapid repeated taps without waiting for the database callback.
   - The `favoriteIds` hash index downgrades the "is it favorited" determination from a traversal to a set lookup.
   - The group operations `createGroup` and `renameGroup` share the same `groupMutex`, serializing the duplicate check and the database write to avoid duplicate groups in multithreaded scenarios.

4. **Path initialization**
   - `FCLPath.init(path)` only creates a directory when it does not exist, avoiding pointless state rebuild overhead.
   - Directories such as `LOG_DIR`, `CACHE_DIR`, `RUNTIME_DIR`, `MOD_RUNTIME_DIR` and `FILES_DIR` are initialized in advance at application startup, reducing conditional branches in subsequent random IO.

## Troubleshooting guide

### DataStore related
| Symptom | Possible cause | Handling |
|---|---|---|
| Some settings revert to defaults after upgrading to a new version | Legacy data contains unrecognized keys | The current serializer already enables `ignoreUnknownKeys = true`, so only the affected unknown fields fall back to defaults; if the whole file fails to decode it also falls back to `AppSettingsPreference()` |
| Legacy split files still exist after upgrading | The legacy files have not all disappeared | After the first successful normal read and write, `cleanUp` deletes the legacy files and their temporary leftovers; make sure the application has started completely at least once |
| Mod sorting takes no effect immediately | Only the memory was set without persisting | It should be written through `ModSortManager.set(field, ascending)`; a pure `current()` does not change the data |
| Plugin environment variables do not take effect | `onInit` or `ensureInit` has not read DataStore yet | Make sure the plugin's `onInit(context)` has been called before opening the configuration dialog |
| Plugin environment variables fail to save | The DataStore write throws | The error is caught and logged as severe; check the storage permissions, the disk space and that `app_settings.json` is readable and writable |

**Section sources**
- [AppSettings.kt:120-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L193)
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)
- [RendererPlugin.kt:170-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L170-L230)

### Favorites database related
| Symptom | Possible cause | Handling |
|---|---|---|
| Favorites have no group after upgrading to v2 | The original v1 columns do not contain `groups` | `MIGRATION_1_2` automatically fills in a default empty list, which is assigned later through group management |
| The UI still shows a favorite after quickly unfavoriting | The database Flow has not called back yet | `toggle` now updates the memory and the `StateFlow` first; if it is still abnormal, check whether the toggle was called before the database was `init`ed |
| Two groups with the same name are created at the same time | Concurrent writes or the UI is not locked | Both `createGroup` and `renameGroup` use `groupMutex`, ensuring retries or rapid repeated taps are serialized |
| Some favorites still reference a deleted group after deleting it | The delete logic does not cover the affected entries | `deleteGroup` should first remove the group table entry, then deduplicate `groups` entry by entry and upsert |
| Categories or groups become empty lists | The JSON in legacy data is corrupted | `FavoriteConverters.toStringList` catches the exception and returns an empty list, which is a safe degradation |

**Section sources**
- [FavoriteDatabase.kt:30-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L30-L64)
- [FavoriteManager.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L60-L160)

### Path and file system related
| Symptom | Possible cause | Handling |
|---|---|---|
| The built-in JRE cannot be found | `RUNTIME_DIR` is not initialized or the runtime resources were not extracted | Make sure `FCLPath.loadPaths(context)` has been executed early in the application |
| The mod runtime reports a missing Java version | The target `JAVA_XX_PATH` is not in `RUNTIME_DIR` | Check the jre8/jre17/jre21/jre25 directories according to the mod requirements |
| Plugins are unavailable | The plugin jar under `PLUGIN_DIR` is missing | Make sure the plugin is installed into `FILES_DIR/plugins` and reload the plugin manager |
| Background or skin files are lost | `BACKGROUND_DIR` and `SKIN_DIR` were not created | `loadPaths` calls `mkdirs` at startup; after deleting them manually you can restart the application |
| Controller configuration is abnormal | `CONTROLLER_DIR` is on external storage | Check the external storage mount and the files directory corresponding to the package name |

**Section sources**
- [FCLPath.java:60-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L121)

## Data flow overview

Settings operations in the UI layer enter the DataStore, Room or path constant layer through the corresponding facade, and finally land in files or the database.

```mermaid
flowchart LR
    A["Mod sort UI"] --> B["ModSortManager.set"]
    B --> C["DataStore.updateData"]
    C --> D["app_settings.json"]

    E["Plugin environment variable dialog"] --> F["RendererPlugin.updateEnvConfigs"]
    F --> G["storeEnvPrefs"]
    G --> C
    G --> H["In-memory envPrefs"]

    I["Favorites UI"] --> J["FavoriteManager.toggle / setGroups"]
    J --> K["DownloadFavoriteDao.upsert"]
    K --> L["download_favorites.db"]
    L --> M["StateFlow updates favorites"]

    N["Launch and resource UI"] --> O["FCLPath constants"]
    O --> P["RUNTIME_DIR / MOD_RUNTIME_DIR / FILES_DIR"]
```

**Diagram sources**
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)
- [AppSettings.kt:160-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L160-L193)
- [RendererPlugin.kt:230-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L230-L320)
- [FavoriteManager.kt:70-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L70-L140)
- [FCLPath.java:60-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L121)

## Configuration item summary

The table below summarizes the name, default value, serialization key and corresponding UI entry of the main configuration items in DataStore. For data such as plugin environment variables that is "dynamically generated by the v2 configuration", the overall `rendererEnvPrefs` key still applies.

| Configuration domain | Configuration item | Default value | DataStore key | UI entry |
|---|---|---|---|---|
| Game item bar | `slideSelection` | `true` | `AppSettingsPreference.gameItemBar.slideSelection` | Game home settings |
| Game item bar | `doubleTapSwapHands` | `true` | `AppSettingsPreference.gameItemBar.doubleTapSwapHands` | Game home settings |
| Feature guide | `shownTags` | Empty list | `AppSettingsPreference.guide.shownTags` | Where the feature guide is triggered |
| Launch statistics | `totalLaunchCount` | `0` | `AppSettingsPreference.launchCount.totalLaunchCount` | Launch count related prompts |
| Launch statistics | `pityCounter` | `0` | `AppSettingsPreference.launchCount.pityCounter` | Launch count related prompts |
| Launch statistics | `pendingPopup` | `false` | `AppSettingsPreference.launchCount.pendingPopup` | Launch count related prompts |
| Mod sorting | `field` | `DEFAULT` | `AppSettingsPreference.modSort.field` | Mod list filter and sort page |
| Mod sorting | `ascending` | `true` | `AppSettingsPreference.modSort.ascending` | Mod list filter and sort page |
| Plugin management | `disabledPlugins` | Empty list | `AppSettingsPreference.plugin.disabledPlugins` | Plugin management page |
| Plugin management | `rendererEnvPrefs` | Empty map | `AppSettingsPreference.plugin.rendererEnvPrefs` | Plugin environment variable dialog |
| MioLibPatcher | `miolibpatcherEnabled` | `true` | `AppSettingsPreference.plugin.miolibpatcherEnabled` | MioLibPatcher switch |
| MioLibPatcher | `miolibpatcherAlc10` | `false` | `AppSettingsPreference.plugin.miolibpatcherAlc10` | MioLibPatcher switch |
| MioLibPatcher | `miolibpatcherSablerapier` | `true` | `AppSettingsPreference.plugin.miolibpatcherSablerapier` | MioLibPatcher switch |
| MioLibPatcher | `miolibpatcherAsmBackport` | `false` | `AppSettingsPreference.plugin.miolibpatcherAsmBackport` | MioLibPatcher switch |
| Skin animation | `animationId` | `"walking"` | `AppSettingsPreference.skinAnimation.animationId` | Skin animation settings |
| Skin animation | `solidLayerEnabled` | `true` | `AppSettingsPreference.skinAnimation.solidLayerEnabled` | Skin animation settings |
| Skin animation | `upperBodySeparated` | `true` | `AppSettingsPreference.skinAnimation.upperBodySeparated` | Skin animation settings |
| Skin animation | `tapSoundEnabled` | `true` | `AppSettingsPreference.skinAnimation.tapSoundEnabled` | Skin animation settings |
| Vulkan | `record` | `null` | `AppSettingsPreference.vulkanCheck.record` | Vulkan check page |
| Version pinning | `pinned` | Empty map | `AppSettingsPreference.versionPin.pinned` | Version pinning page |

**Section sources**
- [AppSettings.kt:20-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L20-L118)
- [RendererPlugin.kt:100-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L100-L170)

## Conclusion
The persistence layer of FoldCraftLauncher adopts a clear layering approach:

- **DataStore** is responsible for "configuration"; it stays compatible with both old and new formats through aggregate data classes and one-time migration, and supports field evolution through `ignoreUnknownKeys`.
- **Room** is responsible for "user data"; the schema is exported at compile time, the runtime transitions from v1 to v2 through explicit migration, and JSON lists are handled gracefully through type converters.
- **FavoriteManager** shields the asynchrony of Room Flow with an in-memory mirror, providing a consistent and safe UI experience together with `StateFlow` and `Mutex`.
- **RendererPlugin** isolates environment variables by plugin package name, combining the v2 configuration, user preferences and runtime environment variables into the renderer object.
- **FCLPath** splits the runtime environment and user files by directory responsibility, providing unified and predictable path constants for the launch chain.

If configuration items are extended further in the future, it is recommended to keep using the `AppSettingsPreference` aggregate model, keep migration methods as one-time execution, encapsulate IO details inside the business facade, and continue the package-name dimension convention of `rendererEnvPrefs`, so as to avoid tight coupling between the UI and the persistence layer.
