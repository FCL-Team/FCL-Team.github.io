---
title: "Testing Strategy"
sidebar_label: "Testing Strategy"
---

# Testing Strategy

<cite>

**Files referenced in this document**
- [VersionCacheTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [ControlConverterTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt)
- [output_go.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/output_go.json)
- [test_fcl_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/test_fcl_layout.json)
- [zl2_default_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/zl2_default_layout.json)
- [BMCLAPIRetryPolicyTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/task/BMCLAPIRetryPolicyTest.java)
- [FetchTaskBMCLAPIHashTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/task/FetchTaskBMCLAPIHashTest.java)
- [BMCLAPIDownloadProviderTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/download/BMCLAPIDownloadProviderTest.java)
- [GameComponentTypeTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/game/GameComponentTypeTest.java)
- [MultiMCLaunchArgsTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/mod/multimc/MultiMCLaunchArgsTest.java)
- [FCLGameLauncherTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fcl/game/FCLGameLauncherTest.java)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)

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

The testing system of FoldCraft Launcher adopts the standard dual channel of the Android Gradle Plugin: `androidTest` runs instrumentation tests on the Android Runtime, while the JVM `test` directory holds pure Kotlin/JUnit unit tests. This split keeps the logic that needs `Context`, a coroutine dispatcher and the version repository fingerprint cache on the emulator side, while pushing deterministic logic such as numeric conversion, URL rewriting and JSON patch merging down to the local JVM, which yields faster and more repeatable feedback loops.

This chapter focuses on the existing test structure and how it is executed. It explains the design intent of the five cases in `VersionCacheTest.kt` — `refreshPopulatesEntriesForAllVersions`, `secondRefreshReusesUnchangedEntries`, `changedVersionJsonRecomputesOnlyThatEntry`, `invalidateForcesFullRecompute` and `concurrentRefreshSharesSnapshot` — describes the golden sample comparison semantics of control layout conversion, gives the CI parallel build and artifact upload mechanism, and lists the conventions for adding tests and the commonly used commands.

## Project structure

The test sources of the project are naturally isolated by Gradle SourceSet:

| Source set | Path | Runtime environment | Main purpose |
| --- | --- | --- | --- |
| `src/test/java` | `FCL/src/test/java/com/mio/`, `com/tungsten/` | Host JVM | Pure Java/Kotlin tests with no Android framework dependency |
| `src/test/resources` | `FCL/src/test/resources/controlconverter/` | JVM resource directory | Provides golden samples and input layouts for the control converter |
| `src/androidTest/java` | `FCL/src/androidTest/java/com/mio/cache/`, `com/tungsten/...` | Device or emulator | Instrumentation tests that need `Context`, the Android file system and `VersionCache` |

```mermaid
graph TB
    A["Gradle build"] --> B["testSourceSet<br/>JVM unit tests"]
    A --> C["androidTestSourceSet<br/>Instrumentation tests"]
    B --> D["FCL/src/test/java/com/mio"]
    B --> E["FCL/src/test/java/com/tungsten"]
    B --> F["FCL/src/test/resources/controlconverter"]
    C --> G["FCL/src/androidTest/java/com/mio/cache"]
    C --> H["FCL/src/androidTest/java/com/tungsten"]
```

Module definitions collect submodules through the root configuration; FCL is the main application module, and others such as `Terracotta`, `ZipFileSystem` and `LWJGL` are auxiliary modules. Instrumentation tests get their runtime entry point through `defaultConfig.testInstrumentationRunner = androidx.test.runner.AndroidJUnitRunner`, and the build type used for test packaging is specified by `testBuildType = fordebug`.

**Section sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L100-L140)

## Core components

### VersionCache instrumentation test class

`VersionCacheTest.kt` is a `@RunWith(AndroidJUnit4::class)` test class that obtains the application context with `ApplicationProvider.getApplicationContext()` and calls `FCLPath.loadPaths(context)`, mounting the temporary profile directory into the real profile directory hierarchy so as not to pollute the developer's main profile. `setup()` creates the temporary profile under the named directory, and `tearDown()` first calls `VersionCache.invalidate(profile)` to clear the in-memory and snapshot caches, then deletes the temporary directory recursively.

The five key cases of this class each cover a lifecycle property of the cache: full population, fingerprint reuse, incremental recomputation, invalidation rebuild and concurrency safety. All cases use `runBlocking {}` as the test function body and build concurrency scenarios inside with `async`.

**Section sources**
- [VersionCacheTest.kt:1-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L1-L135)

## Architecture overview

The test code has no direct coupling to the implementation under test; it prepares data and asserts only through public APIs. The following gives the complete call chain from the JUnit entry point to the behavior under test.

```mermaid
sequenceDiagram
    participant Runner as "AndroidJUnitRunner"
    participant Test as "VersionCacheTest"
    participant Path as "FCLPath"
    participant Profile as "Profile"
    participant Cache as "VersionCache"
    participant Repo as "ProfileRepository"

    Runner->>Test: setup()
    Test->>Path: loadPaths(context)
    Test->>Test: Create the temporary profile directory
    Test-->>Runner: setUp complete

    Runner->>Test: refreshPopulatesEntriesForAllVersions()
    Test->>Repo: refreshVersions()
    Test->>Cache: refresh(profile)
    Cache->>Repo: Read versions/*/id.json
    Cache-->>Test: List<VersionEntry>
    Test->>Cache: get(profile)
    Cache-->>Test: Verify the snapshot hit

    Runner->>Test: secondRefreshReusesUnchangedEntries()
    Test->>Cache: refresh(profile)
    Cache-->>Test: Return the same object instance

    Runner->>Test: changedVersionJsonRecomputesOnlyThatEntry()
    Test->>Test: Rewrite the JSON and push mtime forward
    Test->>Cache: refresh(profile)
    Cache-->>Test: Regenerate only the 1.0 entry

    Runner->>Test: invalidateForcesFullRecompute()
    Test->>Cache: invalidate(profile)
    Test->>Cache: get(profile) should return an empty snapshot
    Test->>Cache: refresh(profile)

    Runner->>Test: concurrentRefreshSharesSnapshot()
    Test->>Cache: async { refresh(profile) } x 2
    Cache-->>Test: Both async tasks get the same instance

    Runner->>Test: tearDown()
    Test->>Cache: invalidate(profile)
    Test->>Test: deleteRecursively()
```

**Diagram sources**
- [VersionCacheTest.kt:30-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L30-L135)

## Detailed component analysis

### androidTest: case-by-case analysis of VersionCacheTest

#### Initialization and cleanup flow

`setup()` in `@Before` completes three tasks in order:

1. Obtain `Context` and call `FCLPath.loadPaths(context)`, so that the subsequent `Profile(...)` resolves correctly to the system profile storage location.
2. Create a unique temporary directory named `fcl_cache_test_<nanoTime>` under `context.cacheDir` to prevent interference between different test methods or different processes.
3. Build a test profile bound to the temporary directory with `Profile("CacheTest", tempDir)`.

`tearDown()` in `@After` guarantees that state is released even if a case fails: it first calls `VersionCache.invalidate(profile)` to clear the cache mapping and the on-disk snapshot of that profile, then deletes the temporary directory recursively, so that CI disk space is not filled up.

#### Data preparation helpers

- `writeVersion(id, mainClass)` writes minimal id metadata to `tempDir/versions/<id>/<id>.json`, optionally with a `mainClass` field to distinguish differences between version entities.
- `loadRepository()` creates the two versions `1.0` and `2.0`, calls `profile.repository.refreshVersions()` to trigger a repository scan, and collects the display list items through `profile.repository.displayVersions.map { it.id }.collect(Collectors.toList())`. This statement also serves to trigger the lazily loaded streaming computation.

```mermaid
flowchart TD
    Setup["setup()"] --> LoadPaths["FCLPath.loadPaths(context)"]
    LoadPaths --> CreateDir["Create the fcl_cache_test_* directory under cacheDir"]
    CreateDir --> BuildProfile["Profile(#quot;CacheTest#quot;, tempDir)"]
    BuildProfile --> Ready(["Case execution ready"])
    Ready --> RunCase["Run the @Test case"]
    RunCase --> Teardown["tearDown()"]
    Teardown --> Invalidate["VersionCache.invalidate(profile)"]
    Invalidate --> Delete["tempDir.deleteRecursively()"]
```

**Diagram sources**
- [VersionCacheTest.kt:30-55](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L30-L55)

#### refreshPopulatesEntriesForAllVersions

The design intent is to verify that the first `refresh(profile)` enumerates all written versions from the repository and generates a corresponding `VersionEntry` for each version, with derived data matching expectations:

- The returned list has length `2`;
- The key set contains `"1.0"` and `"2.0"`;
- Each `gameVersion` is non-empty (the sample JSON contains no installer, so a placeholder result is generated from an unknown game version);
- `libraries` is non-empty, `tag` is `null` and `modCount` is `0`;
- Finally, call `VersionCache.get(profile)` again to confirm that the result has been persisted as a readable snapshot.

This effectively covers one end-to-end behavior of the three chains of enumeration, derivation and writing to disk.

#### secondRefreshReusesUnchangedEntries

The design intent verifies the core optimization of the cache: the entries returned by two consecutive `refresh` calls must be **the same object instance**. Content equality is not compared here; `assertSame` is used to enforce reference stability — if the implementation degenerates into allocating a new object every time, the fingerprint check and the instance sharing contract have been broken.

#### changedVersionJsonRecomputesOnlyThatEntry

This case simulates a partial change:

1. The first refresh yields the first snapshot;
2. Only the `mainClass` of `1.0.json` is rewritten;
3. Call `jsonFile.setLastModified(System.currentTimeMillis() + 60_000)` to push the timestamp forward, because the `mtime` granularity on the emulator may fall to the second level, and without this call the fingerprint might not perceive the change;
4. The second refresh asserts `first["1.0"] !== second["1.0"]` and `first["2.0"] === second["2.0"]`.

This is direct proof of the incremental recomputation capability.

#### invalidateForcesFullRecompute

This case verifies invalidation semantics: after `VersionCache.invalidate(profile)`, `get(profile).size()` must be `0`, and another `refresh` must return `2` brand-new entries, with neither the old nor the new entries being the same instance. It checks both cold loading and object isolation.

#### concurrentRefreshSharesSnapshot

The concurrency case builds two concurrent refresh tasks inside `runBlocking` with `List(2) { async { VersionCache.refresh(profile) } }.map { it.await() }`. The assertion targets are:

- Both return values have length `2`;
- The two return values for the same id point to the same instance;
- They are also identical to the instance returned by the first `refresh`.

This shows that concurrent calls are merged by mutual exclusion into a single actual refresh task, and multiple waiters share the same result snapshot, which avoids duplicate IO and computation while guaranteeing result consistency.

```mermaid
sequenceDiagram
    participant T1 as "Thread/task 1"
    participant T2 as "Thread/task 2"
    participant Lock as "Mutex lock protection"
    participant Cache as "VersionCache"

    T1->>Cache: refresh(profile)
    Cache->>Lock: Enter the critical section
    Cache->>Cache: Read repository version JSON and generate fingerprints
    T2->>Cache: refresh(profile)
    Cache->>Lock: Wait for the holder to release
    Lock-->>T2: Acquired
    T2->>Cache: Query the existing snapshot
    Cache-->>T1: Return the List<Entry> from the first computation
    Cache-->>T2: Return the same List<Entry>
```

**Diagram sources**
- [VersionCacheTest.kt:95-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L95-L135)

#### Coroutine writing essentials

All cases are declared as test functions with a return value: `fun xxx() = runBlocking { ... }`. Because `VersionCache.refresh` starts an asynchronous operation, using a plain `@Test` would return before the asynchronous execution finishes, causing the assertions to fail early. `runBlocking` blocks the current test thread until the coroutine completes; concurrency scenarios then use `async` to launch and `await` to join, forming a readable structure that is serial outside and concurrent inside.

**Section sources**
- [VersionCacheTest.kt:1-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L1-L135)

### JUnit unit tests and isolation from androidTest

The tests under `FCL/src/test/java` run entirely on the host JVM, take no part in APK packaging and do not start the Android Runtime. Their isolation from `androidTest` shows in three aspects:

| Comparison item | `src/test` | `src/androidTest` |
| --- | --- | --- |
| ClassLoader | JVM | Android Dalvik/ART |
| Available APIs | JUnit, Kotlin stdlib, Java Net/IO, Gson | JUnit, `androidx.test.*`, `kotlinx.coroutines`, the Android dependencies under test |
| Build artifacts | Not included in the release/debug APK | Deployed to the device with the `androidTest` APK |

Among them, `ControlConverterTest.kt` in `com.mio.controlconverter` deals with control layouts, but it only validates JSON and numeric semantics and needs no UI, so it is placed in the JVM unit tests. Similarly, several Java unit tests under `com.tungsten.fcl` and `com.tungsten.fclcore` only manipulate strings, URIs, JSON Patch and retry policies.

Representative unit tests include:

- `BMCLAPIRetryPolicyTest.java`: drives slow node detection with explicit monotonic nanosecond time, without depending on the real clock.
- `FetchTaskBMCLAPIHashTest.java`: verifies that the first valid hash of `x-bmclapi-hash` on the redirect chain takes effect, that conflicts raise an error and that invalid values are ignored.
- `BMCLAPIDownloadProviderTest.java`: verifies URL rewriting, candidate deduplication and the replica count constraint.
- `GameComponentTypeTest.java`: validates the round-trip equivalence of `fromPatchId`, coverage and the handling of unknown values.
- `MultiMCLaunchArgsTest.java`: drives a regression on the concatenation consistency of the old and new generations of `arguments.game` against a reference implementation.
- `FCLGameLauncherTest.java`: verifies the writing rules of `earlyWindowControl` at different positions (root / inside a table) and when enabled or disabled.

**Section sources**
- [BMCLAPIRetryPolicyTest.java:1-98](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/task/BMCLAPIRetryPolicyTest.java#L1-L98)
- [FetchTaskBMCLAPIHashTest.java:1-78](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/task/FetchTaskBMCLAPIHashTest.java#L1-L78)
- [BMCLAPIDownloadProviderTest.java:1-95](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/download/BMCLAPIDownloadProviderTest.java#L1-L95)
- [GameComponentTypeTest.java:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/game/GameComponentTypeTest.java#L1-L40)
- [MultiMCLaunchArgsTest.java:1-425](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/mod/multimc/MultiMCLaunchArgsTest.java#L1-L425)
- [FCLGameLauncherTest.java:1-63](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fcl/game/FCLGameLauncherTest.java#L1-L63)

### Comparison semantics of controlconverter test resources

`FCL/src/test/resources/controlconverter` holds three JSON files that form a complete comparison system of input, expected output and baseline layout.

| File | Role | Purpose |
| --- | --- | --- |
| `test_fcl_layout.json` | Test input | A control layout in FCL format, containing button styles, direction controls, visibility and events |
| `output_go.json` | Go baseline expectation | Deterministic ZL output generated on the Go side, with HTML escaping already restored |
| `zl2_default_layout.json` | Real ZL2 baseline | The default layout of ZalithLauncher2 v10, used to verify in reverse that ZL→FCL→ZL is lossless |

The verification of conversion correctness consists of three kinds of assertions:

1. **Semantic match**: take `test_fcl_layout.json` as input, generate output with `deterministic = true`, and compare it object by object with the restored Go result; a structural comparison after sorting by `id`/`uuid` is allowed.
2. **Byte-level match**: assert direct equality between the Pretty encoded result and the Go output text; the `<`, `>` and `&` in the Go output must first be restored from HTML entities before comparison.
3. **Lossless round trip**: first obtain ZL with `convertFclToZl`, then restore FCL with `convertZlToFcl`, asserting that view groups and button style names are preserved and that `ZL Native Default` is injected; when converting to ZL again the layer order converges, and UUIDs are used to locate the corresponding layer for a lossless comparison of the first button text and coordinates.

The recommended way to add a conversion case is:

1. Add a new input JSON under the `controlconverter` resource directory.
2. If a forward output baseline is needed, export the expected file from the Go version output or record the key differing fields; when necessary, still run `unescapeGo` to restore before comparing.
3. Add a `@Test` in `ControlConverterTest.kt` that reads the new resource, chooses `convertFclToZl` or `convertZlToFcl`, and prefers object/list level equality assertions, using text comparison only when a character-level regression is really needed.
4. If a new layout element is introduced, the fields that take part in normalization in `cloneWithoutButtonStyle` or `sortById` must be updated accordingly; otherwise the order-independent comparison will report false differences.

```mermaid
flowchart LR
    A["test_fcl_layout.json<br/>FCL input"] -- convertFclToZl<br/>deterministic=true --> B["expected ZL"]
    A -- Through the Go toolchain --> C["output_go.json<br/>HTML escaping restored"]
    D["zl2_default_layout.json<br/>Real ZL2 v10"] -- convertZlToFcl --> E["FCL representation"]
    E -- convertFclToZl --> F["Converged ZL"]
    B --> G["Semantic diff location firstDiff"]
    C --> G
    F --> H["UUID layer location + first button assertion"]
```

**Diagram sources**
- [ControlConverterTest.kt:100-274](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt#L100-L274)
- [output_go.json:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/output_go.json#L1-L200)
- [test_fcl_layout.json:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/test_fcl_layout.json#L1-L200)
- [zl2_default_layout.json:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/zl2_default_layout.json#L1-L200)

**Section sources**
- [ControlConverterTest.kt:1-274](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt#L1-L274)

## Dependency analysis

```mermaid
graph TB
    subgraph "Gradle configuration"
        Settings["settings.gradle.kts<br/>include :FCL"]
        Build["FCL/build.gradle.kts<br/>testInstrumentationRunner / testBuildType"]
    end
    subgraph "JVM tests"
        JM["com.tungsten.fclcore.*"]
        MC["com.mio.controlconverter"]
        FL["com.tungsten.fcl.*"]
    end
    subgraph "Instrumentation tests"
        VC["com.mio.cache.VersionCacheTest"]
        TG["com.tungsten.* androidTest"]
    end
    subgraph "External dependencies"
        AX["androidx.test.runner.AndroidJUnitRunner"]
        KC["kotlinx.coroutines"]
        GS["Gson"]
    end
    Settings --> Build
    Build --> AX
    Build --> JM
    Build --> MC
    VM["Emulator AndroidJUnitRunner"] --> VC
    VC --> KC
    VC --> AX
    VM --> TG
    MC --> GS
```

**Diagram sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L100-L140)

The key test configuration items are concentrated in `FCL/build.gradle.kts`:

- `testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"`: determines how instrumentation tests are discovered and executed, and also determines the version matching range of `androidx.test.ext.junit.runners.AndroidJUnit4` and the related dependency libraries.
- `testBuildType = "fordebug"`: tells the Android Gradle Plugin that instrumentation tests and the test APK should be assembled based on the `fordebug` build type. This build type inherits from `debug` and sets a separate `applicationIdSuffix`, a debug signature and the `file_browser_provider` authority in `resValue`, keeping it consistent with the main application Provider authority.
- The `fordebug` build type also uses `../debug-key.jks` through signingConfig, which is distinct from the `../key-store.jks` used by production release builds, so that a missing key does not prevent the test package from being installed.
- The compile options enable `isCoreLibraryDesugaringEnabled = true`, so that `java.time`, `java.util.stream`, `Optional` and the like can be compiled down to `minSdk 26`, which keeps `Collectors.toList()` in `VersionCacheTest` usable on lower API levels.

The CI-level `build.yml` exposes four architecture matrices: `all`, `arm`, `arm64`, `x86`, `x86_65`; each matrix sets the same keystore and third-party API key environment variables and performs a release or debug build respectively. PR and fork branches uniformly go through `assemblefordebug`, and a release APK is built only when the repository owner is `FCL-Team` and the event is not a PR. The final artifact path is `FCL/build/outputs/apk/*/*`, and file names carry an `app-${arch}` prefix for distinction.

**Section sources**
- [build.gradle.kts:100-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L100-L180)
- [build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)

## Performance considerations

| Focus | Impact | Recommendation |
| --- | --- | --- |
| Emulator file system | `mtime` precision is low, so frequent writes to the same JSON may be misjudged as unchanged | Follow `changedVersionJsonRecomputesOnlyThatEntry` and explicitly raise `setLastModified` after writing |
| `deleteRecursively` | The recursive deletion after the test may be limited by I/O speed | Put the time-consuming cleanup in `@After` and do not block a long-running `@BeforeClass` |
| Coroutine tests | `runBlocking` keeps the test thread waiting | Keep the coroutine tree as flat as possible and only use `async` when real concurrency is needed |
| Network access | Real requests should be avoided in unit tests | `BMCLAPIDownloadProviderTest` asserts through static URLs and candidate lists without opening connections |
| OAuth / CurseForge key | Sensitive configuration that should not be hardcoded into version control | Inject it through the `CURSE_API_KEY` and `OAUTH_API_KEY` environment variables or `local.properties` |
| Control conversion golden samples | Large JSON sizes affect copying and encoding overhead | When adding cases, focus on the minimum necessary fields and keep the resource file size under control |

## Troubleshooting guide

| Symptom | Common cause | Troubleshooting step |
| --- | --- | --- |
| `No tests found` | The test class lacks `@Test`, the package name does not match the SourceSet, the class name does not end with `Test`, or the instrumentation tests were not assembled into an APK | Confirm that the class is under the corresponding `src/test` or `src/androidTest` directory; instrumentation tests require running `connectedCheck` or assembling `fordebugAndroidTest` first |
| `INSTRUMENTATION_RESULT: status=0` | `status=0` means that the instrumentation process exited successfully, which does not mean that all tests passed; the actual results should be read from the `*Result:` lines in logcat or the Gradle task output | Search for `INSTRUMENTATION_CODE`, `FAILURES:` and `Tests run:`, or read the `Connected check` task log directly |
| Emulator unavailable | No AVD started, `adb` does not recognize the device, or the ABI does not match the emulator | List the available devices with `./gradlew tasks --all | grep -i device`; confirm that the ABI selected by matrix.arch can run on the device |
| instrumentation runner crash | The versions of `testInstrumentationRunner` and `androidx.test.ext.junit` are inconsistent, the `android.jar` classpath is missing, or the signatures are inconsistent | Check the version correspondence between `androidxTestExtJunit` and `androidxTestRunner` in `libs.versions.toml`; confirm that `testBuildType` uses `fordebug` |
| `assertSame` fails unexpectedly | The implementation under test degenerated into creating a new object every time | Print `System.identityHashCode` first, then go back to the implementation and check whether the fingerprint check short-circuits or the snapshot is not reused |
| `changedVersionJsonRecomputesOnlyThatEntry` fails randomly | The emulator `mtime` granularity is insufficient | Ensure that the future time written by `setLastModified` is greater than the current time; increase the offset if necessary |
| Conversion tests fail because of ordering | The list order was not normalized | Compare after `sortById`, and strip unstable fields such as the style name, `style`, `joystickStyleId` and `directionList` |
| `goldenFclToZlByteMatch` fails | The Go output contains HTML escape entities | Call `unescapeGo` to restore `<`, `>` and `&` before asserting |
| CI build takes too long | Four architectures download the SDK and unpack the NDK in parallel | Keep `matrix.fail-fast: false`, but in a PR you can trigger only `all` or the matrix entry of the current target ABI |

The commonly used test commands are as follows:

| Purpose | Command |
| --- | --- |
| Run all JVM unit tests | `./gradlew test` |
| Run instrumentation tests on connected devices | `./gradlew connectedAndroidTest` |
| Assemble only the fordebug instrumentation test APK | `./gradlew FCL:assembleFordebugAndroidTest` |
| Run a single test class | `./gradlew FCL:testDebugUnitTest --tests "com.mio.controlconverter.ControlConverterTest"` |
| Build release artifacts by architecture | `./gradlew assemblerelease -Darch=arm64 --no-daemon` |
| Build debug artifacts by architecture | `./gradlew assemblefordebug -Darch=all --no-daemon` |

**Section sources**
- [build.gradle.kts:100-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L100-L160)
- [build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [ControlConverterTest.kt:190-274](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt#L190-L274)

## Conclusion

The testing strategy of FoldCraft Launcher reflects a three-layer division of labor: **JVM unit tests cover deterministic semantics and the compatibility layer, instrumentation tests cover the Android lifecycle, the file system and the concurrent cache, and the CI matrix repeats the assembly flow across multiple ABIs**. The five cases of `VersionCacheTest` break full population, fingerprint reuse, incremental recomputation, invalidation rebuild and concurrent merging into independently reproducible assertions; `ControlConverterTest` locks the correctness of control layout conversion with the double baseline of Go determinism and the real ZL2 layout; the Gradle configuration unifies the runtime environments of the three through `AndroidJUnitRunner`, `fordebug` and desugaring.

The following conventions should be followed when adding tests:

1. Cases that do not need the Android framework always go into `FCL/src/test/java`; cases that need `Context`, `CacheDir` or coroutine scheduling go into `FCL/src/androidTest`.
2. Prefer the native JUnit `Assert` for assertions; when JSON is involved use object equality comparison, and use string equality assertions only when a character-level regression is really needed.
3. Avoid real network requests and OAuth/CurseForge API keys; use URL strings, simulated HTTP headers and resource golden samples to complete the verification.
4. Files written in emulator tests must have their `mtime` handled explicitly, and `VersionCache.invalidate` plus directory cleanup must be called in `@After`, so that tests are absolutely independent of each other.
5. When adding conversion cases, maintain `sortById` and the style stripping logic in sync, and keep the golden sample files as small as possible.

This combination can both catch regressions quickly and repeatedly verify artifact integrity across different processor architectures in CI, making it a testing organization that fits large hybrid Android/Native projects well.