---
title: "Version and game management (fclcore/game)"
sidebar_label: "Version and game management (fclcore/game)"
---

# Version and game management (fclcore/game)

<cite>

**Files referenced in this document**   
- [Version.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java)
- [GameVersion.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java)
- [ReleaseType.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java)
- [ClassicVersion.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java)
- [SimpleVersionProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java)
- [DefaultGameRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java)
- [GameRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameRepository.java)
- [VersionProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/VersionProvider.java)
- [LaunchOptions.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/LaunchOptions.java)
- [Library.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Library.java)
- [GameComponentType.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameComponentType.java)
- [DownloadInfo.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DownloadInfo.java)
- [DownloadType.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DownloadType.java)
- [version-alias.csv](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/assets/game/version-alias.csv)
- [versions.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/assets/game/versions.txt)
- [GameVersionNumber.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java)

</cite>

## Contents

1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Detailed component analysis](#detailed-component-analysis)
5. [Dependency analysis](#dependency-analysis)
6. [Performance considerations](#performance-considerations)
7. [Troubleshooting guide](#troubleshooting-guide)
8. [Conclusion](#conclusion)

## Introduction

This section focuses on the version model, the version repository resolution logic and the game package information extraction capability in `com.tungsten.fclcore.game`. The goal is to provide traceable technical documentation for the "select version → validate → patch → launch arguments" chain. Note in particular: this analysis only covers the version and game model classes that have been found; within the scanned source range, no entry method named `Versions.launch` was found, so no non-existent method signature will be constructed; and implementations such as LWJGL adaptation and lwjgl3ify artifact location are not concentrated in this package, so conceptual explanations are given here and boundaries are marked where necessary.

## Project structure

The `fclcore/game` package uses a layered organization of "data model + abstract repository + concrete repository + lightweight version provider":

```mermaid
graph TB
    Version["Version model<br/>Version"]
    GameVersion["Game version inference tool<br/>GameVersion"]
    ReleaseType["Release type enum<br/>ReleaseType"]
    ClassicVersion["Classic version object<br/>ClassicVersion"]
    VersionProvider["Version access interface<br/>VersionProvider"]
    SimpleVersionProvider["In-memory map based implementation<br/>SimpleVersionProvider"]
    DefaultGameRepository["On-disk version repository implementation<br/>DefaultGameRepository"]
    GameRepository["Game repository interface<br/>GameRepository"]
    LaunchOptions["Launch options aggregate<br/>LaunchOptions"]

    Version --> ReleaseType
    Version --> LaunchOptions
    GameVersion --> LaunchOptions
    SimpleVersionProvider --> VersionProvider
    DefaultGameRepository --> GameRepository
    DefaultGameRepository --> VersionProvider
    DefaultGameRepository --> GameVersion
```

The figure above is a conceptual structural illustration used to explain the responsibility boundaries of each type.

**Diagram sources** 
- [Version.java:1-513](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L1-L513)
- [GameVersion.java:1-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L1-L138)
- [ReleaseType.java:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java#L1-L40)
- [ClassicVersion.java:1-52](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java#L1-L52)
- [SimpleVersionProvider.java:1-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L1-L47)
- [DefaultGameRepository.java:1-516](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L516)
- [LaunchOptions.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/LaunchOptions.java)

**Section sources** 
- [Version.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L1-L200)
- [DefaultGameRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L200)

## Core components

### Version model hierarchy

#### Version: immutable description object

`Version` is the complete Minecraft version description object. It is designed as an immutable or semi-immutable object: it exposes several `setXxx` methods that return a new `Version`, and internally generates a new version instance by copying fields through the constructor. The main semantics are as follows:

| Field | Semantics |
|---|---|
| `id` | Version identifier, also the basis for naming the version directory and the jar |
| `version` | Additional version number, usually meaningful only for patch versions |
| `priority` | Patch priority; a small default value is used when unset, ensuring that external patches take part in ordered merging |
| `arguments` / `minecraftArguments` | Collection or string extension points related to game arguments |
| `mainClass` | Main class name, which can be overridden by patches |
| `inheritsFrom` | The id of the version inherited from, forming an inheritance chain |
| `jar` | Client jar name; derived from `id` when empty |
| `assetIndex` / `assets` | Asset index object and asset alias |
| `javaVersion` | Required Java version constraint |
| `libraries` | Dependency library list |
| `compatibilityRules` | Environment compatibility rules |
| `downloads` | Download manifest grouped by download type |
| `logging` | Logging configuration map |
| `type` | Release type |
| `time` / `releaseTime` | Metadata timestamps |
| `minimumLauncherVersion` | Minimum launcher requirement |
| `hidden` / `root` | Whether it is hidden and whether it participates in resolution as a root version |
| `patches` | Additional patch objects |
| `resolved` | Whether inheritance and patch merging have been completed |

`Version` also maintains the `isResolvedPreservingPatches()` check: when `inheritsFrom` is empty and the version has not been resolved yet, the "preserving patches" path can be used safely. This property directly determines the JSON shape that `DefaultGameRepository.saveAsync` finally writes.

#### ReleaseType: release type

`ReleaseType` is serialized into the version manifest using its `id` field. Besides `RELEASE` and `SNAPSHOT`, which are emphasized in the problem description, this class also provides types such as `MODIFIED`, `OLD_BETA`, `OLD_ALPHA`, `PENDING`, `UNOBFUSCATED` and `UNKNOWN`; when not explicitly specified it degrades to `UNKNOWN`.

#### ClassicVersion: legacy version bridge object

`ClassicVersion` extends `Version` and is used to handle the version structure of 1.5.x and earlier. Its constructor fills in the main class, the working directory argument and the three built-in classic libraries `lwjgl`, `jinput` and `lwjgl_util` in one go. `hasClassicVersion(File)` is used to detect whether `bin/lwjgl.jar`, `bin/jinput.jar` and `bin/lwjgl_util.jar` exist under the base directory; when they do, `DefaultGameRepository.refreshVersionsImpl` first inserts a `Classic` object into the version map and then loads the modern versions installed by the user.

#### GameVersion: in-game version inference tool

`GameVersion` is a pure utility class that holds no business state; it is mainly used to extract the real running version from the client jar:

1. If the jar contains `version.json`, read its `id`, and for an id containing `" / "` take the segment before the slash.
2. If `version.json` is not found, try reading the constant pool strings in the client bytecode, look for a marker shaped like `"Minecraft Minecraft "` and extract the content that follows.
3. Normalize early Alpha and Beta versions to obtain a unified format such as `a1.0.17_04` or `b1.7.3`.
4. For server versions, scan backwards through the numeric lines near the `"Can't keep up!"` message and try to extract the version number again.
5. Finally the inference result is returned through `Optional<String>`; on exception, empty file or unrecognizable content, an empty result is returned without throwing a runtime exception.

**Section sources** 
- [Version.java:45-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L45-L200)
- [Version.java:201-513](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L201-L513)
- [ReleaseType.java:15-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java#L15-L40)
- [ClassicVersion.java:22-52](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java#L22-L52)
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)

### The entry point convention of Versions.launch

Within the currently inspectable code range, no method definition named `Versions.launch` was found. Therefore the description of that method's "entry signature, return value and exception contract" cannot be verified from the `fclcore/game` package, and it should not be treated as a stable contract of this project. If an upper-layer application really called a method with a similar name, the real entry point should be relocated from the UI module or another launch scheduling class, rather than assuming its behavior directly in this section.

What needs to be distinguished is that `GameRepository` exposes stable interfaces for version reading, refreshing and asset access, but does not define a `launch` method. The real process startup should be handled jointly by higher-level task orchestration, thread pool management and the native JNI launch flow, which is outside the data model responsibilities of `fclcore/game`.

**Section sources** 
- [GameRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameRepository.java)
- [DefaultGameRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L200)

### Division of responsibilities between DefaultGameRepository and VersionProvider

The two form a "cache + data source" combination:

| Type | Role | Typical responsibility |
|---|---|---|
| `VersionProvider` | Version access interface | Queries a version by `String id` |
| `SimpleVersionProvider` | In-memory implementation | Maintains `Map<String, Version>` and throws `VersionNotFoundException` when an entry is missing |
| `DefaultGameRepository` | Complete version repository | Scans `baseDirectory/versions`, merges JSON, creates resolved views, computes file paths and provides asset and mod management helpers |
| `GameRepository` | External repository contract | Encapsulates common methods such as version retrieval, directory location, asset index and mod configuration |

The collaboration works as follows:

1. `DefaultGameRepository` creates a local `SimpleVersionProvider` in `refreshVersionsImpl` and writes every successfully parsed `Version` into it.
2. Because inheritance relations may cause versions to reference each other, `Version.resolve(provider)` looks up `inheritsFrom` through the same provider.
3. `Version.resolve` selectively merges the parent fields with its own fields, and converts the parent's patches into patch nodes of the form `resolved.<原id>`.
4. Patches are merged in ascending order of `priority`; patches are not processed further when the version is unresolved.
5. `getVersionJar` and `getRunDirectory` decide the output location according to `gameDirectoryType`, but the current implementation uniformly returns `ROOT_FOLDER`.
6. `refreshVersions` serializes concurrent refreshes with `refreshLock`; on an unchecked exception it falls back to an empty list or the old list, sets `refreshFailed`, and then dispatches the refresh event.
7. `removeVersionFromDisk` triggers an asynchronous refresh after finishing file and JSON cleanup, avoiding holding the lock for a long time.

```mermaid
flowchart TD
    Start["Start refreshing the version list"] --> HasClassic["Detect whether classic version prerequisite files exist"]
    HasClassic --> Provider["Create an in-memory version provider"]
    Provider --> Scan["Traverse versions subdirectories in parallel"]
    Scan --> ReadJson{"JSON readable?"}
    ReadJson -->|No| Skip["Log a warning and skip"]
    ReadJson -->|Yes| Normalize["Correct the id and jar naming"]
    Normalize --> Add["Add to the version provider"]
    Add --> Resolve["Call Version.resolve for each entry"]
    Resolve --> Compatible{"appliesToCurrentEnvironment?"}
    Compatible -->|No| KeepSkipping["Not counted in the final map"]
    Compatible -->|Yes| Store["Store in the repository version TreeMap"]
    Store --> Done["Replace the volatile field and dispatch the event"]
```

**Diagram sources** 
- [DefaultGameRepository.java:246-466](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L246-L466)
- [Version.java:300-430](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L300-L430)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)

**Section sources** 
- [DefaultGameRepository.java:1-516](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L516)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)
- [VersionProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/VersionProvider.java)

### LWJGL adaptation and Android ABI selection

Inside the `fclcore/game` package, no LWJGL package routing logic targeting Android ABI was found, and there is no lwjgl3ify patch generation entry point either. The available evidence can only support the following facts:

- When `ClassicVersion` is constructed, `lwjgl`, `jinput` and `lwjgl_util` are added as library entries under `LibrariesDownloadInfo`, so that old versions can pull the runtime.
- `Version.getDownloads()`, `DownloadInfo` and `DownloadType` are the basic carriers of the download manifest; the upstream download task is responsible for expanding them according to platform conditions.
- `Library` provides path hints such as `getPath()`, `getFileName()` and `getHint()`, which work with `DefaultGameRepository.getLibraryFile` to determine the local file location; the `local` hint means the file is located under `libraries` in the version directory.

At the design level, Android ABI adaptation generally determines the LWJGL coordinates in a higher-level component selection strategy: first identify the device ABI, then select the artifact matching that ABI from the packaged LWJGL package manifest, and then write the download target into the version configuration through `DownloadInfo`, `Artifact` and `LibraryDownloadInfo`. Currently `fclcore/game` only takes on "describing available artifacts" and is not responsible for platform ABI selection itself.

The timing of the lwjgl3ify patch is also separated from the data model: it should usually happen before the build launch, when a task with file system layout capability reads the target LWJGL package, applies the transformation patch and generates new artifacts, and then updates `downloads`, `libraries` and `libraryPaths`; finally the save flow writes the JSON to disk. The `patches`, `resolve` and `preserve patches` mechanisms in `Version` can provide model support for this kind of "patch-style enhancement", but the generation and hit logic of the patch itself is not in this package.

[No sources needed, because this section only gives conceptual explanations based on the public contracts of the classes already read]

### GameOption parameter instantiation and non-overlapping multiple instances

There is no type named `GameOption` in the `fclcore/game` source read so far. The implementations closest to that semantics are types such as `Version.arguments`, `Arguments.merge`, `RuledArgument`, `StringArgument` and `Argument`: they compose the argument tree of the game, from which the upper layer assembles the final launch command line.

The design background of "multiple instances not overwriting each other" can be understood as follows: if several `Version` objects share the same `Arguments` reference, a single modification would affect the other versions; the fix should be to make `merge` and the setters return new `Arguments` instances, or to have the repository copy the argument collection before writing. This is consistent with the overall style of `Version`, which extensively uses "setters that return new instances", and also matches the practice of `getLibraries()`, `getCompatibilityRules()`, `getDownloads()` and `getLogging()` returning immutable views — there is both mutable build-time data and a stable external snapshot.

Because no `GameOption` class was found, this section cannot assert its concrete API; what can be confirmed is that `Version` and its argument collections follow an immutable merge style, which reduces side-effect risk in concurrent scenarios and multi-version comparisons.

[No sources needed, because no concrete declaration of this type was found]

### The high-cost static table on first touch of GameVersionNumber

`GameVersionNumber` is a sealed abstract base class; methods such as `asGameVersion`, `compare`, `between`, `atLeast` and `isKnown` all revolve around turning strings into comparable version objects. Its behavior deserves special attention:

- Special names are looked up in the `SPECIALS` static table first; otherwise the first character branches to paths such as `Old.parse`, `LegacySnapshot.parse` and `Release.parse`.
- `GameVersionNumber.Versions` internally maintains `SPECIALS`, `DEFAULT_GAME_VERSIONS`, `SNAPSHOT_INTS` and `SNAPSHOT_PREV`.
- The static initializer block runs when this class is first loaded: it opens `/assets/game/versions.txt`, parses it line by line, and then opens `/assets/game/version-alias.csv` to build a bidirectional mapping between special versions and normalized versions.
- This process may create many `Release`, `LegacySnapshot` and `Special` instances and write them into a HashMap, which is a typical one-time table building cost.
- The method comment of `isAtLeast(release, snapshot, strict)` states explicitly that comparing across release and snapshot requires version table lookup and has low performance; it is recommended to pass the release version and the introducing snapshot directly when checking whether a feature is available.

Therefore, "high cost on first touch" is not a runtime bug but a deliberate pre-parsing design: it trades initial loading time for efficient lookups in subsequent version comparison, range determination and default version list generation.

**Section sources** 
- [GameVersionNumber.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java#L120-L200)
- [GameVersionNumber.java:852-941](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java#L852-L941)

### Data flow from version selection to validation to patching to LaunchOptions

The following data flow strings together the key nodes in the source that has been read:

```mermaid
flowchart LR
    A["Input version id"] --> B["DefaultGameRepository.getVersion"]
    B --> C{"Version exists?"}
    C -->|No| E["Throw VersionNotFoundException"]
    C -->|Yes| D["Return the in-memory snapshot"]
    D --> F["Version.resolve"]
    F --> G["Parent version merge"]
    G --> H["Patches sorted by priority and merged"]
    H --> I["appliesToCurrentEnvironment"]
    I -->|Pass| J["Usable for the version list and later steps"]
    I -->|Fail| K["Ignore the current version"]
    J --> L["Download and verify the client jar, assets and libraries"]
    L --> M["Determine the LWJGL artifacts and local library files"]
    M --> N["Generate LaunchOptions"]
    N --> O["Hand over to upper-layer tasks to complete process startup"]
```

**Diagram sources** 
- [DefaultGameRepository.java:78-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L78-L140)
- [Version.java:300-430](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L300-L430)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)

## Detailed component analysis

### Version: inheritance and patch resolution

Resolution of `Version` goes in two directions:

1. **Normal resolution**: `resolve(provider)` returns a new object already marked `resolved = true`, suitable for comparison, printing, snapshotting and export.
2. **Patch-preserving resolution**: `resolvePreservingPatches(provider)` wraps the current version into patch form and then merges it with the parent version, which is suitable for `saveAsync` writing back JSON with a patch structure.

The key points of the merge rules include:

- `mainClass`, `jar`, `assetIndex`, `assets`, `javaVersion`, `downloads`, `logging`, `type`, `time` and `releaseTime` prefer the non-null fields of the child version.
- `libraries`, `compatibilityRules` and `minimumLauncherVersion` use `Lang.merge`, whose policy for the same artifact is decided by numeric comparison.
- The original patches of the parent version are converted into patch nodes prefixed with `resolved.`; if the current version is already a patch, it is accumulated into the final patch list.
- When a circular reference is encountered, a warning is logged and the case is short-circuited as "already resolved".

```mermaid
flowchart TD
    Enter(["Enter Version.resolve"]) --> AlreadyResolved{"Already resolved?"}
    AlreadyResolved -->|Yes| ReturnSelf["Return the current object directly"]
    AlreadyResolved -->|No| RootCheck{"Is it a root version?"}
    RootCheck -->|Yes| BuildBase["Build a base version whose jar is the id"]
    RootCheck -->|No| SelfUse["Use the current object directly"]
    SelfUse --> Base["Determine the base jar value"]
    BuildBase --> Inherit{"Does it have inheritsFrom?"}
    Base --> Inherit
    Inherit -->|No| PatchesCheck{"Is patches empty?"}
    Inherit -->|Yes| ResolveParent["Resolve the parent version recursively"]
    ResolveParent --> Merge["Child fields override parent fields"]
    Merge --> PatchesCheck
    PatchesCheck -->|Yes| Finalize["Write the id and return"]
    PatchesCheck -->|No| SortPatches["Sort in ascending order of priority"]
    SortPatches --> ApplyPatch["Apply the patches one by one"]
    ApplyPatch --> Finalize
```

**Diagram sources** 
- [Version.java:300-430](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L300-L430)

**Section sources** 
- [Version.java:201-513](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L201-L513)

### DefaultGameRepository: repository boundaries and exception degradation

`DefaultGameRepository` is the core of the on-disk version view:

- `hasVersion`, `getVersion`, `getVersionCount` and `getVersions` provide basic access to the protected version map.
- `getLibrariesDirectory`, `getLibraryFile`, `getVersionRoot`, `getVersionJar`, `getRunDirectory`, `getModsDirectory`, `getIndexFile` and `getLoggingObject` provide file path computation.
- `renameVersion` not only moves the version directory, the JSON and the jar, but also repairs every version whose `inheritsFrom` points to the old id, and clears the corresponding mod manager cache.
- `removeVersionFromDisk` follows the flow "rename to `_removed` → delete the json → delete the folder → trigger a refresh", which reduces the probability of corruption from leftover temporary files.
- `refreshVersionsImpl` supports automatically correcting a single misnamed JSON and skips a version when parsing fails; in the end only versions that pass `appliesToCurrentEnvironment()` are included.
- `getAssetObject` and `reconstructAssets` are responsible for asset reconstruction; when the ratio of the virtual asset directory falls below the threshold, it falls back to the traditional asset directory.

**Section sources** 
- [DefaultGameRepository.java:78-245](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L78-L245)
- [DefaultGameRepository.java:246-516](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L246-L516)

### GameVersion: reverse-inferring the running version from the client package

`GameVersion.minecraftVersion(File)` is an important supplementary capability in the version validation stage: when the `id` in the version json does not match the actual package, the version can be inferred once more from binary features. The flowchart is as follows:

```mermaid
flowchart TD
    Input["Input the client jar file"] --> Exists{"File exists and is readable?"}
    Exists -->|No| Empty["Return an empty result"]
    Exists -->|Yes| OpenZip["Open the Zip package"]
    OpenZip --> HasJson{"Does version.json exist?"}
    HasJson -->|Yes| ParseJson["Read the id field"]
    ParseJson --> TrimSlash{"Does the id contain a separator?"}
    TrimSlash -->|Yes| Trim["Keep the content before the separator"]
    TrimSlash -->|No| UseId["Use the id directly"]
    Trim --> ReturnId["Return the id"]
    UseId --> ReturnId
    HasJson -->|No| HasClient{"Does net/minecraft/client/Minecraft.class exist?"}
    HasClient -->|Yes| ClientConstants["Scan the client constant pool"]
    ClientConstants --> Normalize["Normalize old Alpha/Beta versions"]
    Normalize --> ReturnNormalized["Return the normalized result"]
    HasClient -->|No| HasServer{"Do server classes exist?"}
    HasServer -->|Yes| ServerScan["Scan the server log related lines"]
    ServerScan --> ReturnServer["Try to return the server inference result"]
    HasServer -->|No| CloseZip["Close the zip and return empty"]
    ReturnId --> CloseZip
    ReturnNormalized --> CloseZip
    ReturnServer --> CloseZip
```

**Diagram sources** 
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)

**Section sources** 
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)

## Dependency analysis

```mermaid
classDiagram
    class GameRepository {
        <<interface>>
        "version collection access"
        "file path access"
        "asset index access"
    }

    class VersionProvider {
        <<interface>>
        "hasVersion(id)"
        "getVersion(id)"
    }

    class SimpleVersionProvider {
        "+hasVersion(String)"
        "+getVersion(String)"
        "+addVersion(Version)"
        "-versionMap"
    }

    class Version {
        "+getId()"
        "+resolve(provider)"
        "+resolvePreservingPatches(provider)"
        "+appliesToCurrentEnvironment()"
        "+getJar()"
        "+getJavaVersion()"
        "+getPatches()"
    }

    class DefaultGameRepository {
        "+refreshVersions()"
        "+getVersion(id)"
        "+getVersionJar(version)"
        "+saveAsync(version)"
        "+readVersionJson(file)"
    }

    class GameVersion {
        "<<utility class>>"
        "+minecraftVersion(file)"
    }

    class ClassicVersion {
        "+hasClassicVersion(baseDirectory)"
    }

    class LaunchOptions

    class Library
    class DownloadInfo
    class ReleaseType

    GameRepository <|.. DefaultGameRepository
    VersionProvider <|.. SimpleVersionProvider
    Version <|-- ClassicVersion
    DefaultGameRepository --> VersionProvider
    DefaultGameRepository --> GameVersion
    Version --> ReleaseType
    Version --> Library
    Version --> DownloadInfo
    LaunchOptions --> Version
```

**Diagram sources** 
- [Version.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L1-L200)
- [DefaultGameRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L200)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)
- [ClassicVersion.java:22-52](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java#L22-L52)
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)
- [ReleaseType.java:15-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java#L15-L40)

**Section sources** 
- [Version.java:1-513](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L1-L513)
- [DefaultGameRepository.java:1-516](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L516)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)
- [ReleaseType.java:15-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java#L15-L40)

## Performance considerations

1. **The static version table is built only once**  
   The `Versions` static block of `GameVersionNumber` reads `versions.txt` and `version-alias.csv` on first class load and constructs a large number of version objects. This is an acceptable one-time cost and can significantly reduce the cost of subsequent `compare`, `isAtLeast` and `between` calls.

2. **The default version list is inserted in reverse**  
   The default version array is built through `addFirst`, so newer versions come first; only a `Release` that is GA and carries no extra information enters the default list. This filtering reduces invalid candidates in UI or search scenarios.

3. **Concurrency protection for version refresh**  
   `DefaultGameRepository` uses `refreshLock` to ensure that `refreshVersions` runs serially; inside `refreshVersionsImpl`, traversal of the `versions` directory uses `parallel()`, but the final write order depends on `forEachOrdered`. This both improves scanning throughput and keeps the order of the version map stable.

4. **Early filtering with `appliesToCurrentEnvironment`**  
   Only results that pass the compatibility rules enter the final version map, which reduces error branches in the downstream download and launch stages.

5. **`computeIfAbsent` caches game version inference**  
   `DefaultGameRepository.getGameVersion` uses `ConcurrentHashMap.computeIfAbsent`, avoiding repeatedly scanning the `version.json`, the constant pool or the server bytecode of the same client jar.

6. **Asset reconstruction degrades by hit rate**  
   In `reconstructAssets`, if the ratio of successfully copied files is less than `0.1 × 目标数量`, it falls back to the original asset directory, avoiding more IO investment for the new directory layout.

[No sources needed, because these conclusions come from a comprehensive reading of the performance-related implementations in the classes already read]

## Troubleshooting guide

### FAQ 1: version number parsing failure

**Symptoms**  
After the version list is refreshed, entries are missing, or an unknown version is displayed, comparison is impossible, or range queries return exceptions.

**Root cause location**  
- `asGameVersion` degrades an unrecognizable string to `Special` instead of throwing an exception. What really makes the "known vs unknown" check fail is usually that `versions.txt` or `version-alias.csv` lacks the corresponding normalized form.
- The `Versions` static block uses `throw new AssertionError` for lines that cannot be parsed, which means that class loading fails outright if a resource is missing or a line is malformed.
- The criterion of `isKnown` is "a Special that is not unknown", so old versions or custom modpack names are treated as unknown versions.

**Recommended measures**  
1. Check whether `/assets/game/versions.txt` and `version-alias.csv` are present in the final packaged resources.
2. For known problematic strings, first convert them with `asGameVersion` to `toNormalizedString()` and then compare.
3. Scenarios involving "whether a feature is available" should use `isAtLeast("正式版", "引入版快照")`, avoiding the slow path every time.
4. If a static initialization failure occurs at the beginning of startup, resource integrity should be validated at the first level instead of waiting until version comparison to report an error.

**Section sources** 
- [GameVersionNumber.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java#L120-L200)
- [GameVersionNumber.java:852-941](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java#L852-L941)

### FAQ 2: incomplete LWJGL package download

**Symptoms**  
At launch, native libraries are reported missing, the ABI does not match, `lib*.so` fails to load, or OpenGL/GLES initialization fails.

**Root cause location**  
- `fclcore/game` does not store the ABI selection result. The real problem usually lies in "whether the artifact was actually downloaded to the expected directory".
- `DefaultGameRepository.getLibraryFile` relativizes the path to the `libraries` directory in non-`local` scenarios; if the download is incomplete, the `exists` check or the JVM loading stage fails.
- In old version mode, `ClassicVersion` expects to read from locations such as `bin/lwjgl.jar`; `ClassicVersion.hasClassicVersion` requires all three jars to exist at the same time.

**Recommended measures**  
1. Add SHA or size verification to the download task instead of only checking that the file size is greater than zero.
2. Confirm that ABI selection happens in the download stage; after the download completes, verify again whether the ABI matches the device ABI.
3. For old versions, first check whether the three classic jars under `bin` are complete.
4. If a local jar is used, confirm that `lib.getHint()` returns `local` and that the file name corresponds to the file under `libraries` in the version directory.

**Section sources** 
- [ClassicVersion.java:39-52](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java#L39-L52)
- [DefaultGameRepository.java:105-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L105-L140)

### FAQ 3: lwjgl3ify patch miss

**Symptoms**  
A newer LWJGL is used, but the patch does not take effect; launch still reports native library or GLSL compatibility problems.

**Root cause location**  
- The `fclcore/game` package does not contain the generation logic or matching rules of the lwjgl3ify patch. Whether the patch "hits" usually depends on whether the package path of the target LWJGL package matches expectations, and whether the new library paths generated by the patch are written into `downloads`, `libraries` and `libraryPaths`.
- If the patch object does not enter the `patches` list, `Version.resolve` will not perform patch merging, and will not write patch nodes prefixed with `resolved.` into the `mergePreservingPatches` result.
- `DefaultGameRepository.saveAsync` uses `MaintainTask.maintainPreservingPatches` only when `isResolvedPreservingPatches()` is true; otherwise it saves plain version JSON directly.

**Recommended measures**  
1. After the patch is applied, confirm that `version.getPatches()` contains the target patch.
2. For versions that need to be written back, use `saveAsync` rather than rewriting JSON manually, so that the patch structure and the `resolved.` naming convention are correct.
3. Verify that the library files generated by the patch appear under the `libraries` directory and that `Library.getPath()` no longer points to the old artifact.
4. If the problem only occurs on a specific ABI, first confirm that ABI selection and patch application happen in the same stage, rather than only updating artifacts usable on desktop machines.

[No sources needed, because the patch generation details are not in this package; this section only explains based on the known boundaries of the patch merge model]

## Conclusion

The core characteristics of version and game management in `fclcore/game` are: **precise data description, reproducible merge logic, degradable repository resolution and clear exception boundaries**. `Version` takes on the responsibility of complete version description and patch merging; `SimpleVersionProvider` provides simple and stable key-value lookup; `DefaultGameRepository` is responsible for converging the fragmented JSON on disk into a unified version view; `GameVersion` supplements the real running version from the client binary; and `GameVersionNumber` trades pre-built tables from static resources for stable performance in subsequent comparisons.

Four points should be noted in actual use:

1. Do not treat the non-existent `Versions.launch` as a contract of this project; look upwards for the real launch scheduling entry point.
2. Stay cautious about the implementations of ABI selection, LWJGL package download and patch generation; these are more likely the responsibilities of upper-layer tasks.
3. There is a static resource loading cost before the first version comparison; this is by design and should be included in the cold start budget.
4. When version number parsing fails, check resource integrity and normalized aliases first instead of only retrying parsing.
