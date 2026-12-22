---
title: "Mod and modpack system (fclcore/mod)"
sidebar_label: "Mod and modpack system (fclcore/mod)"
---

# Mod and modpack system (fclcore/mod)

<cite>

**Files referenced in this document**   
- [ModManager.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java)
- [LocalModFile.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java)
- [ModLoaderType.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java)
- [ModChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt)
- [Lwjgl3ifyPatcher.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java)
- [ModrinthInstallTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java)
- [ForgeNewModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/ForgeNewModMetadata.kt)
- [ForgeOldModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/ForgeOldModMetadata.kt)
- [FabricModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/FabricModMetadata.kt)
- [QuiltModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/QuiltModMetadata.kt)
- [LiteModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/LiteModMetadata.kt)
- [05-fclcore-game-mod.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md)

</cite>

## Contents

1. [Introduction](#introduction)
2. [Project structure and module boundaries](#project-structure-and-module-boundaries)
3. [Mod data model and distinguishing criteria](#mod-data-model-and-distinguishing-criteria)
4. [Mod scanning flow ScanMods](#mod-scanning-flow-scanmods)
5. [ModChecker validation flow](#modchecker-validation-flow)
6. [lwjgl3ify patch generation process and trigger conditions](#lwjgl3ify-patch-generation-process-and-trigger-conditions)
7. [Modpack installation flow](#modpack-installation-flow)
8. [Mod manifest formats and metadata field reference](#mod-manifest-formats-and-metadata-field-reference)
9. [Dependency analysis](#dependency-analysis)
10. [Performance considerations](#performance-considerations)
11. [Common troubleshooting guide](#common-troubleshooting-guide)
12. [Conclusion](#conclusion)

## Introduction

The `fclcore/mod` subsystem of FoldCraftLauncher is responsible for three core capabilities: reading the mods inside a game instance, identifying which loader a mod belongs to, validating mods before launch, and parsing CurseForge / Modrinth / MultiMC / MCBBS modpacks and generating runnable instances. This chapter focuses on the following topics:

- The mod data model and how loaders are distinguished.
- The flow boundaries of mod scanning and metadata parsing.
- The runtime validation performed by ModChecker.
- How lwjgl3ify rewrites the in-memory version without writing anything to disk.
- Parsing and override strategies for Modrinth and Curse style modpacks, and the historical problems with reading old configurations.
- Troubleshooting approaches for common problems.

To lower the barrier to understanding, this document starts from the "mod list visible to the user", then drills down into JSON parsing, enum types, exception classification and the task execution chain, and finally presents flowcharts aimed at fault localization.

## Project structure and module boundaries

The `mod` subpackage is organized by responsibility while retaining the historical mixed Java/Kotlin codebase:

| Path | Responsibility |
|---|---|
| `com.tungsten.fclcore.mod` | Mod lifecycle: scanning, enabling and disabling, the local mod index, and the modpack skeleton. |
| `com.tungsten.fclcore.mod.modinfo` | Mod manifest parsers for each loader. |
| `com.tungsten.fclcore.mod.curse` | CurseForge modpacks and the remote repository. |
| `com.tungsten.fclcore.mod.modrinth` | Modrinth modpacks, install tasks and the completion stage. |
| `com.tungsten.fclcore.mod.mcbbs` | MCBBS modpack support. |
| `com.tungsten.fclcore.mod.multimc` | MultiMC instances and patch support. |
| `com.tungsten.fclcore.mod.server` | Server-side modpack installation and export. |
| `com.mio.minecraft` | Pre-launch mod checking logic; it belongs to the upper FCL layer rather than pure core. |

```mermaid
graph TB
    ModManager["ModManager<br/>mod scanning and management"] --> LocalModFile["LocalModFile<br/>enabled state and single-mod view"]
    ModManager --> ModLoaderType["ModLoaderType<br/>loader enum"]
    ModManager --> ForgeNew["ForgeNewModMetadata<br/>META-INF/mods.toml"]
    ModManager --> ForgeOld["ForgeOldModMetadata<br/>mcmod.info"]
    ModManager --> Fabric["FabricModMetadata"]
    ModManager --> Quilt["QuiltModMetadata"]
    ModManager --> Lite["LiteModMetadata"]
    Lwjgl3ifyPatcher["Lwjgl3ifyPatcher<br/>in-memory patch"] --> LocalModFile
    ModChecker["ModChecker<br/>pre-launch validation"] --> LocalModFile
    ModrinthInstallTask["ModrinthInstallTask<br/>modpack install task"] --> ModpackConfiguration["ModpackConfiguration"]
```

**Diagram sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [LocalModFile.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L200)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)
- [Lwjgl3ifyPatcher.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L120)
- [ModChecker.kt:1-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L60)
- [ModrinthInstallTask.java:1-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L90)

**Section sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [LocalModFile.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L200)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## Mod data model and distinguishing criteria

### Core objects

| Type | Role | Key attributes or behaviors |
|---|---|---|
| `LocalMod` | Aggregation of multiple files under the same modid | Holds `modId`, `modLoaderType`, all files and the set of historical files. |
| `LocalModFile` | Runtime wrapper for one specific mod file | File path, name, description, authors, version, compatible Minecraft versions, whether it is enabled, and the entry point for update information queries. |
| `ModLoaderType` | Mod loader type | `UNKNOWN`, `FORGE`, `NEO_FORGED`, `FABRIC`, `QUILT`, `LITE_LOADER`, `PACK`, `CLEANROOM`. |
| `Description` | Mod description structure | Used to parse rich-text descriptions uniformly. |
| `RemoteMod.Version` | Remote version | modid, publication date, game versions, loaders and so on, used for incremental update comparison. |

`LocalModFile` not only carries the metadata that has been read, but also holds the enabled state through a boolean property; the invalidation callback of that property renames the current file to switch between the `.disabled` and `.old` states, so the toggle in the UI is essentially a file rename. At the same time, it supports comparing remote publication dates at second precision, which avoids repeated false update reports caused by the difference between network millisecond values and locally cached second values.

**Section sources**

- [LocalModFile.java:1-293](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L293)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)

### How Mod / ForgeMod / FabricMod / LiteMod are distinguished

There are no four fully parallel independent model classes in the system; the distinction mainly happens at the following places:

1. **The reading stage selects a reader group by file extension.** `zip` and `jar` go through the generic reader table, while `litemod` is handed only to the LiteLoader reader.
2. **Loader priority is determined by `LibraryAnalyzer.getModLoaders()`.** If the current runtime environment supports only a certain loader, the corresponding reader is tried first.
3. **After a failure it falls back to loaders that are not supported by the current environment.** This is done to avoid discarding unknown mods outright.
4. **The `ModLoaderType` returned by the reader is written into `LocalMod`.** Forge and NeoForge share the new manifest parser; only the loader type differs.
5. **Final display and validation are both based on the loader type and the mod identifier stored in `LocalModFile`.**

Therefore, "distinguishing Mod / ForgeMod / FabricMod / LiteMod" is closer to a decision chain in the actual code: extension → available readers → loader enum → remote repository matching and conflict detection. For `NeoForged`, the source comments and the enum spelling make it explicit that it is `NEO_FORGED`, not `NEO_FORGE`.

```mermaid
flowchart TD
    Start(["Scan mod files"]) --> Extension{"Extension"}
    Extension -->|"jar/zip"| Readers["Forge old and new manifests, Fabric, Quilt, Pack"]
    Extension -->|"litemod"| LiteReader["LiteLoader manifest"]
    Readers --> Analyzer{"LibraryAnalyzer current loader"}
    Analyzer --> Supported["Try supported readers first"]
    Analyzer --> Unsupported["Try unsupported readers after all fail"]
    LiteReader --> LiteResult["Obtain LITE_LOADER"]
    Supported --> Result{"Can version metadata be read?"}
    Unsupported --> Result
    Result -->|"Yes"| Meta["Generate LocalMod + ModLoaderType"]
    Result -->|"No"| Unknown["Downgrade to UNKNOWN and use the file name as modId"]
```

**Diagram sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)

**Section sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)

## Mod scanning flow ScanMods

### Scan entry point

The real scanning main class is `ModManager`. Its externally visible behavior can be summarized in the following steps:

1. Obtain the `mods` directory under `<游戏根目录>/versions/<实例 id>`.
2. Obtain the set of loaders actually available in the current instance through `LibraryAnalyzer.analyze(resolvedPreservingPatchesVersion)`.
3. Traverse the `mods` directory and its subdirectories — including directories named after pure version numbers, which is the directory convention of old Forge versions.
4. Look up the `READERS` table by extension for each candidate file.
5. Open zip/jar files with a read-only compressed file system, trying the "loaders already supported by the environment" first and then the "unsupported loaders".
6. If the file cannot be opened, catch corruption exceptions such as `ZipError`, record them in `brokenFiles` and skip the file.
7. After successful parsing, add it to `localModFiles` and to the `localMods` map grouped by `(modId, modLoaderType)`.

### Why the mod list can be empty

An empty mod list usually has more than one possible cause:

- The instance has no `mods` directory, or the directory is not accessible due to permissions.
- `LibraryAnalyzer` fails to resolve any loader, so the supported readers are empty and the unsupported readers also fail to read the metadata.
- The archive is corrupted: the exception is recorded in `brokenFiles` and is not thrown to abort the whole list.
- A degraded `LocalModFile` is constructed on parsing failure, but if the additional exception thrown while reading metadata is not printed clearly, it may show up as "no mods visible".

### Differences in handling Forge, Fabric, LiteLoader, OptiFine, Cleanroom and Quilt

| Loader | Metadata source | Handling |
|---|---|---|
| Forge | `META-INF/mods.toml` and `mcmod.info` | New format first; the old format supports both the top-level array and the `{modList}` shape; NeoForge reuses the new parser but passes `NEO_FORGED`. |
| NeoForge | `META-INF/neoforge.mods.toml` | Try `neoforge.mods.toml` first, then `mods.toml` on failure, and change the loader type to `NEO_FORGED`. |
| Fabric | `fabric.mod.json` | authors accepts both string and object forms. |
| Quilt | `quilt.mixins.json` and quilt metadata | Requires a schema version; contributors is a map. |
| LiteLoader | `litemod.json` | Only the `litemod` extension takes this path. |
| OptiFine | Usually an optimization mod wrapped in a Forge manifest | Generally enters as a Forge mod; special behavior (such as the rendering layer and lwjgl3ify) is handled by other components. |
| Cleanroom | Extended by the loader model | `ModLoaderType.CLEANROOM` exists but does not appear in the default zip/jar reader table; it must be injected by another reading path or by extension logic. |
| PackMcMeta | `pack.mcmeta` | Resource packs and data packs; they do not participate in regular mod conflict detection. |

The key guarantee of scanning is that **a single mod parsing failure does not affect the whole list**. Failure logs attach the suppressed exceptions, which makes it easy to tell whether the cause is a `JsonParseException`, a missing required field, or a malformed manifest structure.

```mermaid
flowchart TD
    Entry["refreshMods"] --> Analyze["LibraryAnalyzer resolves loaders"]
    Analyze --> ScanDir["Scan mods and version number directories"]
    ScanDir --> ReadExt["Get the reader by extension"]
    ReadExt --> OpenZip["Open a read-only ZipFileSystem"]
    OpenZip --> TrySupported["Try supported loaders in order"]
    TrySupported --> TryUnsupported{"Still null?"}
    TryUnsupported -->|"Yes"| TryAny["Try unsupported loaders"]
    TryUnsupported -->|"No"| Save["Add to localModFiles"]
    TryAny --> Save
    Save --> BrokenCheck{"Decompression failed?"}
    BrokenCheck -->|"Yes"| RecordBroken["Record brokenFiles and skip"]
    BrokenCheck -->|"No"| Notify["Callback onScanned"]
```

**Diagram sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)

**Section sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## ModChecker validation flow

The responsibility of ModChecker is not a complete "version compatibility matrix validation", but **fast interception of key mods for Android and low-end device environments**. Its validation happens at the pre-launch bridge layer call site.

### Triggering

The caller hands each `LocalModFile` to `check(bridge, mod)` before launch. If a `ModCheckException` is raised inside the method, it is thrown upwards and the caller blocks the launch.

### Typical validation rules

| Mod identifier | Validation content | Failure result |
|---|---|---|
| `touchcontroller` | Sets the touch controller flag. | No exception thrown. |
| `physicsmod` | Reads the architecture of the specified native library and checks x86/x64. | Throws a mod missing architecture error. |
| `mcef` | Always rejected. | Throws a prohibition notice. |
| `valkyrienskies` | Always rejected. | Throws a prohibition notice. |
| `yes_steve_model` | Compares whether the native ARM64 library and the Android-specific library exist. | Reports an error when the Android-specific library is missing. |
| `imblocker`, `ingameime`, `inputmethodblocker` | Input method related mods. | Always rejected. |
| `replaymod` | Detects whether the FFmpeg plugin is available. | Returns a plugin download link when it is missing. |
| `borderlesswindow` | Fullscreen window mod. | Always rejected. |
| `axiom` | Reads the ImGui native library and checks whether NativeLibPlugin provides a replacement. | Reports an error when neither is available. |
| `sodium`, `embeddium` | Forbidden when rendering with GL4ES and Minecraft ≥ 1.17. | Throws a rendering compatibility error. |
| `flashback`, `ixeris` | Unconditionally rejected. | Throws a prohibition notice. |

### Design characteristics

- `runCatching` is used to collect the exception of a single check, and the outer layer then decides whether to throw it up the call stack.
- Architecture detection uses `getElfArchFromZip` to extract ELF information directly from the native path inside the jar, without unpacking to disk.
- The renderer decision relies on `RendererManager.RENDERER_GL4ES` and string comparison of the Minecraft version, which makes it a lightweight heuristic rule.
- `ModCheckException` only wraps a readable reason; the real wording comes from context resources.

To be explicit, ModChecker **is not responsible for complete mod conflict detection**. Conflicts and missing dependencies are mainly determined jointly by `ModDependenciesResolver`, remote repository matching, and components such as `ModAdviser`; ModChecker is more like a "blacklist of incompatible mods that must be blocked on the Android platform".

```mermaid
flowchart TD
    Start(["ModChecker.check"]) --> Match["Branch by mod.id"]
    Match --> Action["Architecture, dependency and renderer detection"]
    Action --> Ok{"Is blocking or warning required?"}
    Ok -->|"No"| Pass["Return normally"]
    Ok -->|"Yes"| Throw["Throw ModCheckException"]
    Throw --> Outer["Caught externally and launch is blocked"]
```

**Diagram sources**

- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)

**Section sources**

- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)

## lwjgl3ify patch generation process and trigger conditions

The lwjgl3ify patch is implemented in `Lwjgl3ifyPatcher`, a static utility class whose call site is usually in the version preparation stage.

### Trigger conditions

1. `patchIfNeeded` receives the repository, the version ID, the scanned mod list and an `AtomicReference<Version>`.
2. Look for an active `lwjgl3ify` in the mod list; when several are found, pick the one with the highest version number.
3. If none is found, check whether a `*.before-lwjgl3ify` backup exists: if it does, this is a legacy instance, so the on-disk JSON should be restored and the in-memory version rebuilt.
4. If the mod is found, extract the embedded relauncher `version.json` from its jar.
5. Ensure that the `config` directory exists.
6. Merge the embedded version into the in-memory `Version` object, and replace the version used for launch through `versionRef`.

### Patch contents

| Content | Description |
|---|---|
| Main class | Replaced with the RFB entry point, that is, the main class prefixed with `com.gtnewhorizons.retrofuturabootstrap`. |
| JVM arguments | Uses arguments such as `-add-opens` provided by the embedded version, making Java 17+ usable. |
| Library list | Replaced entirely with the library set from the embedded version.json, achieving a full closure for 1.7.10-Forge. |
| Download URL fallback | For libraries missing a download URL, rewrite the Maven source by groupId, and restore offline libraries from `forgePatches.zip` when necessary. |
| Disk changes | No version JSON is written to disk. |

### Why nothing is written to disk

The comments state explicitly: only the in-memory version object is rewritten, and the on-disk version JSON is left untouched. The benefits are:

- Enabling the mod takes effect automatically, and disabling it restores the original version.
- Other launchers can still launch the clean instance on disk directly.
- The downloads and verification the patch depends on still follow the completion logic of the existing launch chain; it only needs the in-memory version as the closure.

The cost is that a version patched with lwjgl3ify cannot be recognized directly by other launchers.

### Historical compatibility handling

Early implementations wrote the merged JSON to disk and stored the original JSON at a backup path. The current implementation automatically restores and rebuilds the in-memory version when it detects that the RFB main class remains on disk and that a backup exists. This branch handles existing instances that were already written to disk.

```mermaid
sequenceDiagram
    participant Launcher as "Launch chain"
    participant Patcher as "Lwjgl3ifyPatcher"
    participant Repo as "FCLGameRepository"
    participant Mods as "Mod list"
    participant Jar as "lwjgl3ify.jar"
    Launcher->>Patcher: patchIfNeeded(repository, versionId, mods, versionRef)
    Patcher->>Repo: getModManager(versionId).getMods()
    Patcher->>Mods: filter active lwjgl3ify with the highest version
    alt Mod not found
        Patcher->>Repo: check the before-lwjgl3ify backup
        Repo-->>Patcher: restore and rebuild the in-memory version if it exists
    else Mod found
        Patcher->>Jar: read the embedded version.json
        Patcher->>Repo: ensure the config directory
        Patcher->>Patcher: merge the main class, JVM arguments and library list
        Patcher-->>Launcher: update the memory Version
    end
```

**Diagram sources**

- [Lwjgl3ifyPatcher.java:1-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L160)

**Section sources**

- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)

## Modpack installation flow

### Common skeleton

Whether it is Curse, Modrinth, MultiMC, MCBBS or a server-side packaging scheme, the overall skeleton is the same:

```mermaid
classDiagram
    class ModpackProvider {
        +getName() String
        +readManifest(file) Manifest
        +createCompletionTask(...) Task
        +createUpdateTask(...) Task
    }

    class Modpack {
        +getInstallTask(...) Task
    }

    class ModpackConfiguration {
        +type String
        +manifest files list
        +overrides override files
    }

    class ModpackInstallTask {
        +execute() void
        -applyOverlays() void
    }

    class ModpackUpdateTask {
        +execute() void
        -backupBefore() void
        -restoreOnFailure() void
    }

    class ModpackCompletionException

    ModpackProvider <|-- CurseModpackProvider
    ModpackProvider <|-- ModrinthModpackProvider
    Modpack --> ModpackConfiguration : read and write
    Modpack --> ModpackInstallTask : creates
    Modpack --> ModpackUpdateTask : updates
    ModpackInstallTask --> ModpackCompletionException : throws on failure
```

**Diagram sources**

- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

### Modrinth installation steps

The main responsibilities of `ModrinthInstallTask` are:

1. Confirm that the version directory is not in use, or has not been created yet.
2. Build the `GameBuilder`, mapping the dependencies in the manifest to `minecraft`, `forge`, `neoforge`, `fabric` and `quilt` versions.
3. Register `onDone`: unless the failure reason is `ModpackCompletionException`, delete the entire version directory to prevent half-installed leftovers.
4. If an old `modpack.json` exists: deserialize it with Gson into the generic type of the current configuration, and verify that `type` still equals the Modrinth provider name; on JSON parsing or IO failure, silently fall back to a first-time installation.
5. Depend on two subtasks in order:
   - `ModpackInstallTask`: writes the override files and the file hash manifest.
   - `MinecraftInstanceTask`: generates the instance configuration required for running.
6. The completion stage runs `ModrinthCompletionTask`, which resolves the remote files in the manifest into real URLs and fills in the local files.
7. In update mode, `execute` deletes old override files that the new manifest does not list, and writes the manifest to `modrinth.index.json`.

### TypeToken misuse and the background of the CCE fix

The key historical point lies in the branch that reads the old configuration:

- The old `ModpackConfiguration` generic type was `ModpackConfiguration<CurseManifest>`.
- Modrinth was added later, but the old configuration deserialization in its `ModrinthInstallTask` used `TypeToken<ModpackConfiguration<ModrinthManifest>>`.
- Because of Gson generic erasure, the same runtime type happens to be able to read old configurations generated by curse; but this is a leftover of copy-paste.
- The more noteworthy problem is that `execute` deletes old files according to `config.getManifest().getFiles()` in update scenarios. If `config` is still of the Curse type while the runtime expectation is the Modrinth type, a class cast exception may be raised.
- The fix can be summarized as: correctly bind the `ModpackConfiguration<T>` generic of the current provider, and strictly validate the type field of an existing old `modpack.json`; otherwise treat it as an old instance of a different modpack type.

In addition, the Modrinth completion stage includes path traversal validation and skips environments unsupported by the client, avoiding damage to installed content caused by unsafe paths or non-client tasks.

### Override strategy

| Situation | Behavior |
|---|---|
| Present in the new manifest, absent in the old one | Write. |
| Present in both, deleted by the user | Keep it missing. |
| Present in both, hash equals the old manifest | Treated as unmodified and can be overwritten directly. |
| Modified by the user, hash differs from the old manifest | Keep the user's version. |
| Present in the old manifest, absent in the new one | Delete. |
| Integrity failure and not a completion stage exception | Delete the version directory to prevent half-finished leftovers. |

The core value of this strategy is that **it respects the user's personal modifications on top of the modpack, and does not delete manually adjusted files as dirty data**.

```mermaid
sequenceDiagram
    participant User as "User"
    participant Install as "ModrinthInstallTask"
    participant Builder as "GameBuilder"
    participant Installer as "ModpackInstallTask"
    participant Instance as "MinecraftInstanceTask"
    participant Completion as "ModrinthCompletionTask"
    User->>Install: submit the zip, manifest and name
    Install->>Install: validate the existing modpack.json
    Install->>Builder: create the game build task
    Builder-->>Install: asynchronous build
    Install->>Installer: write the override files and the SHA manifest
    Install->>Instance: generate the run instance configuration
    Installer-->>Completion: fetch files and complete after finishing
    Instance-->>User: instance ready
```

**Diagram sources**

- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

**Section sources**

- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## Mod manifest formats and metadata field reference

The unified parsing entry point for mod metadata is the `fromFile` method of each `ModMetadataXxx` class. They share the following characteristics:

- They use kotlinx.serialization.
- The JSON configuration ignores unknown keys and forces null values to be filled with the input value, improving robustness.
- On parsing failure, `ModManager` uniformly records the suppressed exceptions, avoiding pollution of the mod list.

| Format | Main file | Key notes |
|---|---|---|
| Forge old format | `mcmod.info` | Supports the top-level array and `{modList:[...]}`; the author fallback order is author → authors → authorList → credits. |
| Forge new format | `META-INF/mods.toml` | NeoForge tries `neoforge.mods.toml` first; `${file.jarVersion}` comes from MANIFEST.MF `Implementation-Version`; `dependencies.<modId>` is supported to correct the loader type. |
| Fabric | `fabric.mod.json` | authors elements can be strings or `{name}` objects. |
| Quilt | quilt metadata | Requires `schema_version==1`; `contributors` is a map. |
| LiteLoader | `litemod.json` | Only the `litemod` extension. |
| PackMcMeta | `pack.mcmeta` | `pack_format`, `min/max_format`; the description recursively parses MC text component colors. |

The range of values of `ModLoaderType` determines which mods can be matched by the remote repository index, and whether subsequent install tasks can correctly determine the loader type. Note in particular that `NEO_FORGED` is a real enum member; do not write it as `NEO_FORGE`.

```mermaid
erDiagram
    LOCAL_MOD_FILE {
        string file
        string name
        string version
        string gameVersion
        boolean isActive
        string modId
        string modLoaderType
    }

    MOD_LOADER_TYPE {
        string value
    }

    METADATA_JSON {
        string format
        string mainClass
        string arguments
        string[] libraries
    }

    REMOTE_VERSION {
        string modid
        string datePublished
        string[] gameVersions
        string[] loaders
    }

    LOCAL_MOD_FILE ||--|| MOD_LOADER_TYPE : "belongs to"
    METADATA_JSON ||--o{ LOCAL_MOD_FILE : "parsed into"
    REMOTE_VERSION ||--o{ LOCAL_MOD_FILE : "usable for incremental comparison"
```

**Diagram sources**

- [LocalModFile.java:1-293](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L293)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

**Section sources**

- [ForgeNewModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/ForgeNewModMetadata.kt)
- [ForgeOldModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/ForgeOldModMetadata.kt)
- [FabricModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/FabricModMetadata.kt)
- [QuiltModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/QuiltModMetadata.kt)
- [LiteModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/LiteModMetadata.kt)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## Dependency analysis

The coupling points between the mod system and the launch system are concentrated in three places:

1. **The scanning stage depends on GameRepository.** `ModManager` obtains the `mods` directory from `versions/<id>` and relies on `LibraryAnalyzer` to determine the resolved loaders.
2. **The launch stage depends on the in-memory Version.** `Lwjgl3ifyPatcher` reads and replaces `AtomicReference<Version>` without touching disk.
3. **The installation stage depends on the task chain.** `ModrinthInstallTask` chains `GameBuilder`, `ModpackInstallTask`, `MinecraftInstanceTask` and the completion stage task.

```mermaid
graph TB
    GameRepo["GameRepository"] --> ModManager["ModManager"]
    LibraryAnalyzer["LibraryAnalyzer"] --> ModManager
    ModManager --> LocalModFile
    LocalModFile --> RemoteModRepository
    ModManager --> ModLoaderType
    Lwjgl3ifyPatcher --> LocalModFile
    Lwjgl3ifyPatcher --> VersionRef["memory Version"]
    ModrinthInstallTask --> GameBuilder
    ModrinthInstallTask --> ModpackInstallTask
    ModrinthInstallTask --> MinecraftInstanceTask
    ModrinthInstallTask --> ModrinthCompletionTask
```

**Diagram sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [LocalModFile.java:1-293](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L293)
- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)
- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)

**Section sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)

## Performance considerations

There are several performance designs worth noting in the mod system:

1. **Isolation of corrupted files.** A decompression failure is only recorded in `brokenFiles` and does not interrupt scanning. This is especially important in large mod directories, where an individual corrupted jar can be tolerated.
2. **Scan snapshot.** `directorySnapshot` caches the result of the previous scan and decides by relative path, mtime and size whether a full rescan is needed, avoiding repeated decompression of large numbers of zips when the UI refreshes frequently.
3. **On-demand loading of remote information.** `checkUpdates` queries remote versions by mod id only when needed, and trims them in descending order of publication date.
4. **Second-precision alignment of publication dates.** The remote time contains milliseconds while the cache keeps only seconds, so the value is truncated to seconds before comparison, avoiding brief repeated update prompts caused by companion files within the same release.
5. **Fingerprints and negative caching.** The remote cache table allows `json=NULL` to indicate a negative hit, such as a Modrinth 404 or a fingerprint miss, thereby reducing repeated network requests.
6. **In-memory lwjgl3ify patch.** The mod list and the embedded JSON are read only once at the earliest stage of the launch flow, and after merging nothing is repeatedly written to disk.

Together these optimizations keep UI stutter and resource waste under control as the number of mods grows.

**Section sources**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [LocalModFile.java:1-293](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L293)
- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## Common troubleshooting guide

### The mod list is empty

Investigate in the following order:

1. Check whether a valid `mods` directory exists under the instance's `versions/<id>` directory.
2. Confirm that `LibraryAnalyzer` has resolved at least one available loader. If the instance has no Forge/Fabric/Quilt, the "supported" path in the default reader group is empty.
3. Check whether there are `brokenFiles` records, especially corrupted zip/jar files. In that case the exception information contains the suppressed original exception.
4. If a file name has been changed to end with `.disabled` or `.old`, that file will not become an active mod.
5. If the ZIP can be opened but metadata fields are missing, it falls into the degraded branch, using the file name as the modId and `UNKNOWN` as the loader.

### Forge version mismatch

The loader correction between Forge and the new manifest happens at the reading stage; if the `dependencies` table in the mod manifest writes the forge entry in a special way, the code tolerates it and tries to correct the loader. If recognition still fails:

- Check whether `MOD_LOADER=NEO_FORGE` was mistakenly used for NeoForge; the correct value is `NEO_FORGED`.
- Check which of `META-INF/neoforge.mods.toml` and `META-INF/mods.toml` actually exists.
- Confirm that the Forge version in the manifest is close to the instance loader version in the same major version.

### Modpack installation rolls back midway

A rollback usually happens when the task chain fails and the exception is not `ModpackCompletionException`. The `onDone` handler calls `removeVersionFromDisk(name)`. Investigation directions:

1. First confirm whether the failure reason comes from missing files in the completion stage or a failed URL lookup.
2. Then check whether the old configuration is still of the Curse type: if a Modrinth install task reads a Curse `ModpackConfiguration`, a class cast exception may occur in the update branch.
3. Check whether `execute` deleted other files by mistake because the files in the old manifest had already been deleted by the user.
4. If `modpack.json` cannot be parsed, the code silently falls back, so do not only check whether the JSON content is correct; also check whether type matches the current provider.

### ModChecker false conflict reports

ModChecker only handles the explicitly listed mod identifiers; other mods never enter its validation branches. If you encounter a "conflict reported even though it is not enabled", the following is recommended:

- Confirm that the mod name case and id match expectations.
- Distinguish between "platform restrictions" and "version compatibility". GL4ES + Sodium/Embeddium + a newer version belongs to the former and is an explicit block.
- Note that the architecture check only inspects the specified native file path; if a mod changed its file layout, false negatives may occur.
- If a rule is considered unsuitable for the local environment, evaluate whether to add an exception in `ModChecker` or in a higher-level launch validation, rather than blindly removing the mod.

### lwjgl3ify launch exceptions

Logs of lwjgl3ify related failures usually do not block a normal launch, because the application layer uses `try-catch Throwable` and degrades. The following can be checked:

- Whether Angelica and lwjgl3ify are enabled at the same time.
- Whether an old instance still has a `*.before-lwjgl3ify` backup while the main class in the version JSON has not been restored.
- Whether the embedded version.json is not in the RFB entry point format.
- Whether individual libraries in older mods lack a download URL and need a Maven source fallback.

**Section sources**

- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## Conclusion

Through clear boundary division, the mod and modpack system of FoldCraftLauncher splits "scanning mods", "distinguishing loaders", "pre-launch validation", "in-memory patching" and "modpack installation" into maintainable and extensible components:

- `ModManager` takes on scanning and metadata parsing, and guarantees the stability of the mod list through failure isolation.
- `LocalModFile` serves as the unified view, carrying the enabled state, the metadata and remote update comparison.
- `ModLoaderType` provides a unified loader vocabulary, and NeoForge and Cleanroom are integrated through enum extension.
- `ModChecker` focuses on strongly constrained mods on the Android platform, rather than implementing a complete version conflict matrix.
- `Lwjgl3ifyPatcher` implements a compatibility layer with an in-memory version patch, balancing reversibility and interoperability with other launchers.
- Modpack installation is built around `ModpackProvider` + `ModpackConfiguration`; the override strategy respects manual changes made by the user, and guards against the generic misuse of old Modrinth configurations.

In actual use, when a problem occurs, three things should be confirmed first: whether the mod has been identified as the correct loader, whether the failure happened in the scanning stage or in the install task stage, and which manifest or archive the suppressed exception in the log points to. These three paths usually pin down the vast majority of mod and modpack problems quickly.
