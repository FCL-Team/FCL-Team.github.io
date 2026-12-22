---
title: "Data storage and external system integration"
sidebar_label: "Data storage and external system integration"
---

# Data storage and external system integration

<cite>

**Files referenced in this document**
- [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java)
- [FavoriteDatabase.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt)
- [DownloadFavoriteEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt)
- [FavoriteGroupEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt)
- [DownloadFavoriteDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt)
- [FavoriteGroupDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt)
- [1.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json)
- [2.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json)
- [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)
- [PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [java.nio.file.spi.FileSystemProvider](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider)
- [build.gradle.kts (ZipFileSystem)](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [CMakeLists.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt)
- [TerracottaAndroidAPI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)

</cite>

## Contents
1. [Introduction](#introduction)
2. [Project structure overview](#project-structure-overview)
3. [Core components](#core-components)
4. [Architecture overview](#architecture-overview)
5. [Detailed component analysis](#detailed-component-analysis)
6. [Dependency relationship analysis](#dependency-relationship-analysis)
7. [Performance considerations](#performance-considerations)
8. [Troubleshooting guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This chapter focuses on the two main lines of FoldCraft Launcher, "data storage" and "external system integration": the persistence layer is responsible for user configuration, the favorites database and the runtime path conventions, while the integration layer covers authentication protocols, remote resource sources, LAN multiplayer networking, the touch controller proxy, Discord RPC, the built-in HTTP service and the plugin extension points. The JNI / native layer runs through the runtime capabilities (OpenGL/Vulkan, audio, input method bridging, JVM hooks), and its build configuration exposes the interfaces externally through CMake and the distribution of precompiled so files.

## Project structure overview
The sources directly related to this chapter live in three Gradle modules: the application main module `FCL`, the ZipFileSystem utility module and the Terracotta networking JNI wrapper module. Storage-related code is concentrated in `com.mio.data.favorite` (Room) and `com.mio.datastore` (DataStore), the path and file system conventions in `com.tungsten.fclauncher.utils.FCLPath`, and the plugin mechanism and extension points in `com.mio.plugin`. The ZipFileSystem module registers its own `FileSystemProvider` implementation through the SPI, so that game assets can be accessed through zipfs URIs.

```mermaid
graph TB
    subgraph "Persistence"
        DS["AppSettings<br/>DataStore"]
        DB["FavoriteDatabase<br/>Room v2"]
        PATH["FCLPath<br/>path constants"]
        ZIPFS["ZipFileSystemProvider<br/>SPI"]
    end
    subgraph "External integration"
        AUTH["Authentication protocols<br/>Mojang/OAuth/authlib-injector"]
        RSRC["Remote resource sources<br/>CurseForge/Modrinth"]
        NET["LAN multiplayer networking<br/>EasyTier + Terracotta"]
        TOUCH["TouchController proxy client"]
        DISC["Discord RPC"]
        HTTP["NanoHTTPD built-in HTTP"]
    end
    subgraph "JNI and native artifacts"
        CMK["CMakeLists.txt<br/>ndkVersion"]
        SO["Precompiled so<br/>jniLibs/*ABI*"]
    end
    subgraph "Plugin extensions"
        PM["PluginManager"]
        NP["NativeLibPlugin / FFmpegPlugin / DriverPlugin"]
        RP["RendererPlugin"]
    end

    DS --> PM
    DB --> RSRC
    PATH --> DS
    PATH --> DB
    ZIPFS --> RSRC
    PM --> RP
    PM --> NP
    NET --> TOUCH
    RSRC --> AUTH
    HTTP --> AUTH
    CMK --> SO
```

**Diagram sources**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)
- [CMakeLists.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt)

**Chapter sources**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## Core components
- **Preferences (DataStore)**: a single `AppSettingsPreference` aggregates all domain settings, including guide display, launch count, mod list sorting, the plugin disabled list, renderer environment variables, the Vulkan check record and the version pin table. JSON serialization enables ignoring unknown keys so that historical data stays compatible after fields are renamed or removed. Legacy per-file settings are merged and migrated through a one-off `DataMigration`.
- **Favorites database (Room)**: `FavoriteDatabase` maintains download favorite entries and custom groups, providing Flow observation and upsert. The v1→v2 migration adds the column and creates the table through `addMigrations(MIGRATION_1_2)`, and the schema files are exported at the same time.
- **Paths and file system (FCLPath + ZipFileSystem)**: `FCLPath` centrally defines all runtime directories and initializes them uniformly in `loadPaths`; ZipFileSystem registers `ZipFileSystemProvider` in `META-INF/services` through the SPI, providing an NIO file view over the contents of zip archives.
- **Plugin extension mechanism (PluginManager)**: a single scan of all apps installed on the device identifies the four plugin kinds Renderer / Driver / NativeLib / FFmpeg by their meta-data declarations, maintaining the disabled state (DataStore), the cache and on-demand rescanning.

**Chapter sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)

## Architecture overview
The sequence diagram below shows the whole call chain from "scanning and loading plugins" to "renderer/driver available", illustrating how PluginManager acts as the single scanning entry point and shares the results with every extension.

```mermaid
sequenceDiagram
    participant UI as "Plugin management UI"
    participant PM as "PluginManager"
    participant PMGR as "PackageManager"
    participant DS as "appSettingsDataStore"
    participant RM as "RendererManager"
    participant DP as "DriverPlugin"
    participant NL as "NativeLibPlugin"

    UI->>PM: refreshAll(context)
    PM->>PM: invalidate()
    PM->>PM: scan(context)
    PM->>PMGR: queryIntentActivities(...)
    PMGR-->>PM: ActivityInfo[]
    PM->>PM: Parse meta-data to determine the type
    PM->>PM: Update scannedApps
    PM->>RM: refresh(context)
    PM->>DP: refresh(context)
    PM->>NL: refresh(context)
    UI->>DS: updateData(disabledPlugins)
    DS-->>PM: disabledPackages Flow update
```

**Diagram sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## Detailed component analysis

### 1) Data storage design

#### 1.1 Preferences (DataStore)
`AppSettingsPreference` in `AppSettings.kt` is the global preference aggregate root and contains sub-objects such as `gameItemBar`, `guide`, `launchCount`, `modSort`, `plugin`, `skinAnimation`, `vulkanCheck` and `versionPin`. Besides the disabled package names, `PluginPreference` also contains `rendererEnvPrefs` (an environment variable map keyed by plugin package name) and several MioLibPatcher switches. Serialization uses `ignoreUnknownKeys` and falls back to the default values when reading fails; writes run on `Dispatchers.IO` to avoid blocking the main thread.

The migration strategy is implemented by `LegacySettingsMigration`: on the first read or write it decodes the legacy per-file settings under the `datastore` directory one by one into the corresponding fields and overwrites them, then deletes the legacy files and the temporary files, which keeps the operation idempotent.

```mermaid
flowchart TD
    Start(["First read of app_settings.json"]) --> Read["Read the DataStore file"]
    Read --> Parse{"Parsed successfully?"}
    Parse -->|No| Default["Fall back to AppSettingsPreference defaults"]
    Parse -->|Yes| CheckLegacy{"Do legacy per-file settings exist?"}
    CheckLegacy -->|No| Done(["End"])
    CheckLegacy -->|Yes| Merge["Decode and merge file by file"]
    Merge --> Clean["Delete legacy files and temporary files"]
    Clean --> Done
    Default --> CheckLegacy
```

**Diagram sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

**Chapter sources**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

#### 1.2 Favorites database (Room, Schema v1 → v2)
`FavoriteDatabase` declares the entities `DownloadFavoriteEntity` and `FavoriteGroupEntity`, is at version 2, and exports the schema to the `schemas` directory through `exportSchema = true`. The `MIGRATION_1_2` migration appends the non-null column `groups` (defaulting to an empty array JSON) to the `download_favorites` table and creates the new `favorite_groups` table. On the DAO side it provides the `observeAll()` Flow for reactive UI refresh, plus `getAll()`, `upsert` and `deleteById`.

Schema differences:
| Dimension | v1 (1.json) | v2 (2.json) |
|---|---|---|
| Database version | 1 | 2 |
| identityHash | 86f481024604a049112b4c4c06f58873 | 8d6138234b2d1c8442d073615542508a |
| Entity count | 1 (`download_favorites`) | 2 (`download_favorites`, `favorite_groups`) |
| `download_favorites` fields | id/source/type/modId/slug/title/description/iconUrl/pageUrl/downloadCount/categories/favoriteTime | adds `groups` TEXT NOT NULL DEFAULT '[]' |
| `favorite_groups` table | Does not exist | groupId/name/createTime, primary key groupId |
| setupQueries | Inserts the v1 identityHash | Inserts the v2 identityHash |

**Chapter sources**
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [DownloadFavoriteEntity.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt#L1-L43)
- [FavoriteGroupEntity.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt#L1-L19)
- [DownloadFavoriteDao.kt:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt#L1-L22)
- [FavoriteGroupDao.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt#L1-L19)
- [1.json:1-97](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json#L1-L97)
- [2.json:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json#L1-L133)

#### 1.3 Path and file system conventions (FCLPath)
`FCLPath` centrally declares all path constants, including:
- Runtime directory family: `RUNTIME_DIR`, `MOD_RUNTIME_DIR`, `JAVA_8_PATH`, `JAVA_17_PATH`, `JAVA_21_PATH`, `JAVA_25_PATH`, `JNA_PATH`, `LWJGL_DIR`, `CACIOCAVALLO_*_DIR`
- File directory family: `FILES_DIR`, `PLUGIN_DIR`, `FFMPEG_BIN_DIR`, `BACKGROUND_DIR`, `SKIN_DIR`, `CONTROLLER_DIR`, `SHARE_DIR`, `PRIVATE_COMMON_DIR`, `SHARED_COMMON_DIR`
- Injection and background files: `AUTHLIB_INJECTOR_PATH`, `LIB_PATCHER_PATH`, `MIO_LAUNCH_WRAPPER`, `LT_BACKGROUND_PATH`, `DK_BACKGROUND_PATH`, `LIVE_BACKGROUND_PATH`
- Logs and cache: `LOG_DIR`, `CACHE_DIR`, `LATEST_GAME_LOG`

`loadPaths(Context)` computes all directories and calls `init(path)` to make sure they exist; `NATIVE_LIB_DIR` comes from the application's nativeLibraryDir, and `PRIVATE_COMMON_DIR` points to `externalFilesDir/.minecraft`.

**Chapter sources**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

#### 1.4 ZipFileSystem (OpenJDK zipfs port)
The ZipFileSystem module replicates the OpenJDK zipfs implementation as a standalone library, providing classes such as `JarFileSystemProvider`, `ZipFileAttributes`, `ZipPath`, `ZipDirectoryStream` and `ZipUtils`, and exposing the provider as a standard Java SPI. The SPI descriptor file has a single line pointing to `com.sun.nio.zipfs.ZipFileSystemProvider`, and the build script places it into `META-INF/services`.

```mermaid
classDiagram
    class ZipFileSystemProvider {
        +supportsFileAttributeView()
        +newFileSystem(Path, Map)
    }
    class JarFileSystemProvider {
        +createJarFileSystem(uri)
    }
    class ZipPath {
        +toFile()
        +getFileName()
    }
    class ZipFileAttributes {
        +isDirectory()
        +isRegularFile()
    }
    class ZipDirectoryStream {
        +iterator()
    }
    class ZipUtils {
        +readEntry(zipFile, name)
    }
    ZipFileSystemProvider <|-- JarFileSystemProvider
    ZipFileSystemProvider --> ZipPath : "Creates"
    ZipFileSystemProvider --> ZipFileAttributes : "Returns attributes"
    ZipFileSystemProvider --> ZipDirectoryStream : "Lists directories"
    ZipFileSystemProvider --> ZipUtils : "Reads entries"
```

**Diagram sources**
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)

**Chapter sources**
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)
- [build.gradle.kts (ZipFileSystem)](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)

### 2) External system integration

#### 2.1 Authentication protocols
The authentication chain revolves around Mojang/Microsoft OAuth and the authlib-injector middleware: `FCLPath.AUTHLIB_INJECTOR_PATH` points to `authlib-injector.jar` in the plugin directory, which `MioLaunchWrapper.jar` injects during JVM startup to forward verification requests to a self-hosted or third-party authlib service. The OAuth flow depends on the built-in HTML page callback (`assets/microsoft_auth.html`) and the built-in HTTP service.

**Chapter sources**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

#### 2.2 Resource sources (CurseForge / Modrinth)
The `source` and `type` of the favorites system entity `DownloadFavoriteEntity` mark the resource platform and the resource category (MOD / MODPACK / RESOURCE_PACK / SHADER_PACK / WORLD) respectively. The full query provided by the DAO supports offline browsing as well as import and export. Remote API calls combine jsoup and OkHttp: jsoup focuses on HTML scraping and parsing, while OkHttp handles structured JSON API requests and concurrency control.

**Chapter sources**
- [DownloadFavoriteEntity.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt#L1-L43)
- [DownloadFavoriteDao.kt:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt#L1-L22)

#### 2.3 EasyTier + Terracotta JNI
LAN multiplayer networking is based on EasyTier at the bottom, while the upper wrapper module `Terracotta` provides the Android API facade `TerracottaAndroidAPI`. The module itself also packages precompiled native libraries (ABIs such as `jniLibs/arm64-v8a`), which Gradle packs into the AAR so that the host process can load them with `System.loadLibrary`.

```mermaid
sequenceDiagram
    participant App as "Launcher app"
    participant TC as "TerracottaAndroidAPI"
    participant JNI as "Terracotta JNI"
    participant ET as "EasyTier"
    App->>TC: Start joining a channel / establishing a connection
    TC->>JNI: System.loadLibrary("terracotta")
    JNI->>ET: Establish the P2P tunnel
    ET-->>JNI: Node discovery / channel ready
    JNI-->>TC: Callback on state change
    TC-->>App: onChannelJoined / onDataReceived
```

**Diagram sources**
- [TerracottaAndroidAPI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java)

**Chapter sources**
- [TerracottaAndroidAPI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java)

#### 2.4 TouchController proxy client
TouchController is used indirectly by the launcher as an input bridging dependency (control layout and key mapping interaction); the launcher communicates with external touch devices through the Proxy Client SDK it provides, so that key presses and sticks can be simulated in scenarios without a keyboard or mouse.

**Chapter sources**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

#### 2.5 Discord RPC
Discord RPC is integrated as an optional feature (MIT license) and exposes Rich Presence through JNI, allowing the game state to be pushed to Discord during startup and at runtime. Whether it is enabled does not affect the main flow.

**Chapter sources**
- [README.md:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L1-L130)

#### 2.6 NanoHTTPD built-in HTTP service
NanoHTTPD is introduced under the BSD license and is used for the local development server and auxiliary tasks (such as static file hosting, diagnostic pages and OAuth callback listening); the port choice must avoid occupying common system ports and has to be coordinated with the firewall policy.

**Chapter sources**
- [README.md:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L1-L130)

### 3) JNI and native artifacts

#### 3.1 Build configuration (CMakeLists.txt and ndkVersion)
The JNI layer organizes the C/C++ sources through `FCL/src/main/jni/CMakeLists.txt` and uses a fixed `ndkVersion` (27.0.12077973) to guarantee consistency across machines and CI. The top-level `settings.gradle.kts` includes modules such as `Terracotta` and `ZipFileSystem` for unified management.

#### 3.2 Module division (egl_bridge / input_bridge_v3 / jre_launcher)
- `egl_bridge.c/h`: OpenGL ES context bridging, adapted to different GPU backends (ANGLE/VirGL/Zink).
- `input_bridge_v3.c`: maps GLFW/SDL input events to touch/mouse/keyboard events visible to the virtual machine.
- `jre_launcher.c`: assembles the Java runtime arguments, cleans the working directory and the environment, then fork/execs a new process to start the JRE.

#### 3.3 Additional subsystems (virgl / flite / jvm_hooks / ctxbridges)
- `virgl/`: the VirGL rendering bridge, used for the OpenGL → Vulkan translation path.
- `flite/`: lightweight TTS voice prompts (optional).
- `jvm_hooks/`: injects JVM lifecycle hooks through ByteHook/jvmti.
- `ctxbridges/`: context bridging implementations for various drivers/SDKs.

#### 3.4 Headers and detection tools (awt_headless / driver_helper / vulkan_check / environ)
- `awt_headless/`: stub implementations of AWT behaviour in a headless environment.
- `driver_helper/`: GPU driver detection and parameter tuning.
- `vulkan_check/`: detects the Vulkan capability and writes it to `VulkanCheckPreference.record` in DataStore.
- `environ/`: prepares the environment handles before startup (environment variables, symbolic links).

#### 3.5 Precompiled so distribution (jniLibs/ABI)
The `.so` of the corresponding platform is placed under each ABI and Gradle packages them into the APK automatically; the JVM layer loads them by ABI name with `System.loadLibrary`; if the corresponding ABI is missing, an UnsatisfiedLinkError is thrown.

**Chapter sources**
- [CMakeLists.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)

### 4) Plugin extension mechanism

#### 4.1 Plugin model and scanning (PluginManager)
`PluginManager` is an `object` singleton enumerating the four types `RENDERER / DRIVER / NATIVE_LIB / FFMPEG`; the FFmpeg plugin has a fixed package name and needs no meta-data. The full scan runs `queryIntentActivities(Intent.ACTION_MAIN)`, drops system apps, and decides whether an app is a plugin from `fclPlugin`, `FCLNativePlugin` or `fclPlugin_V2` in ApplicationInfo.metaData. Scan results are sorted by label and cached in memory keyed by package name; when apps are uninstalled or installed you must call `invalidate()` explicitly and rebuild.

#### 4.2 Enabled state and persistence
The disabled list is broadcast inside the process through `MutableStateFlow<Set<String>>`, and `setEnabled` synchronously updates `plugin.disabledPlugins` in DataStore. `ensureDisabledLoaded` reads from DataStore only on first access; the single IO cost of a small file is acceptable.

#### 4.3 Extension point classification
- `RendererPlugin` + `RendererConfigV2` (`FCLRendererPlugin`): provides renderer metadata (version number, supported features) and user-level environment variable configuration (`rendererEnvPrefs`).
- `DriverPlugin` (`FCLDriverPlugin`): declares driver plugins such as Turnip and their install packages, for the driver manager to verify and install.
- `NativeLibPlugin` / `FFmpegPlugin`: declares the required native libraries or command aliases, and `FCLPath.FFMPEG_BIN_DIR` is their command directory.

```mermaid
flowchart TD
    Scan["Package Manager scan"] --> Decide{"Does meta-data contain fclPlugin?<br/>or META_NATIVE_PLUGIN / META_PLUGIN_V2"}
    Decide -->|No| Skip["Skip"]
    Decide -->|Yes| Classify{"Determine the type"}
    Classify -->|RENDERER| RegisterR["RendererManager.register()"]
    Classify -->|DRIVER| RegisterD["DriverPlugin.register()"]
    Classify -->|NATIVE_LIB| RegisterN["NativeLibPlugin.register()"]
    Classify -->|FFMPEG| FF["FFmpeg fixed package name registration"]
    RegisterR --> Enabled{"Is the package name in disabledPlugins?"}
    RegisterD --> Enabled
    RegisterN --> Enabled
    FF --> Enabled
    Enabled -->|No| Use["Enter the available extension set"]
    Enabled -->|Yes| Ignore["Filtered out"]
```

**Diagram sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

**Chapter sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## Dependency relationship analysis
The diagram below shows the dependency direction between the modules.

```mermaid
graph LR
    App["FCL main module"] --> DStore["DataStore(AppSettings)"]
    App --> Room["Room(FavoriteDatabase)"]
    App --> Path["FCLPath"]
    App --> Plugin["PluginManager"]
    Plugin --> DStore
    Plugin --> Renderer["RendererManager"]
    Plugin --> Driver["DriverPlugin"]
    Plugin --> Native["NativeLibPlugin"]
    Room --> Favorite["FavoriteEntity / GroupEntity"]
    ZipFS["ZipFileSystem module"] --> SPI["META-INF/services"]
    Terracotta["Terracotta module"] --> JNI["prebuilt so(jniLibs)"]
```

**Diagram sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)

**Chapter sources**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## Performance considerations
- DataStore writes switch to the IO dispatcher; reads use `first().xxx` to pull the minimum initial value, avoiding a full hot reload.
- The historical data merge is triggered only when legacy files exist, and the leftovers are deleted right after merging so that disk usage does not grow.
- The Room DAO drives the UI with Flow and only updates incrementally; `getAll()` is used for one-off snapshots (such as export/share).
- `FavoriteConverters` wraps the List↔String conversion in try/catch, which prevents dirty data from making the whole database unopenable.
- Plugin scanning uses a package name cache and only performs a full scan on explicit invalidation, which avoids traversing the app table every time the app goes to the background.

[This section does not directly analyze specific source files]

## Troubleshooting guide
- Permission problems
  - Accessing external shared directories requires read/write external storage permission; `Environment.getExternalStorageDirectory()` used by `FCLPath` should be combined with scoped storage and SAF on newer Android versions.
  - Package management and meta-data reading are subject to query restrictions on some ROMs; at `@SuppressLint("QueryPermissionsNeeded")` note that `queryIntentActivities` may return empty.
- Database migration
  - If `identityHash` does not match or the v1→v2 migration fails, check whether the schema JSON is consistent with the entity fields; the `groups` column is NOT NULL with a DEFAULT, so legacy entries are filled with an empty array.
- Plugin not visible
  - The `fclPlugin` / `FCLNativePlugin` / `fclPlugin_V2` meta-data was not added to the `application` or `activity` manifest.
  - The package name is disabled in `plugin.disabledPlugins`; you need to re-enable it on the plugin management page.
- Plugin scan is stale
  - System install/uninstall does not update the in-memory cache in real time; you must call `PluginManager.invalidate()` before accessing `allApps()` / `enabledApps()`.
- JNI crash
  - A missing `.so` for the corresponding ABI throws `UnsatisfiedLinkError`; confirm that `jniLibs/<ABI>/libxxx.so` exists in the final APK.
  - An inconsistent ndkVersion may change ABI symbols; lock it to 27.0.12077973.
- Network and authentication
  - CurseForge/Modrinth access depends on the network and HTTPS; when certificate errors occur, check the system time and time zone.
  - A missing authlib-injector jar makes login redirection fail; make sure `authlib-injector.jar` exists under `FCLPath.PLUGIN_DIR`.

**Chapter sources**
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## Conclusion
The persistence layer of FoldCraft Launcher aggregates preferences with DataStore, hosts structured favorites data with Room, and evolves smoothly through one-off migrations; the path constants are centralized in `FCLPath` and, together with the SPI registration of ZipFileSystem, form a self-consistent file system. The external integrations cover authentication, resource sources, networking, input, RPC and the built-in HTTP service, all plugged in a replaceable way; the JNI layer is built uniformly with CMake and deployed per ABI. The plugin extension points use meta-data as the core identification signal and are scanned, deduplicated, disabled and refreshed uniformly by `PluginManager`, which is the key hub for understanding the extensibility of this system.

[This section does not directly analyze specific source files]
