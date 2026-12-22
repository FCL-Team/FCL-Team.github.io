---
title: "Release and debugging"
sidebar_label: "Release and debugging"
---

# Release and debugging

<cite>

**Files referenced in this document**
- [.github/workflows/build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [.github/workflows/sync-version-map.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml)
- [.github/workflows/release.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [version_map.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json)
- [.gitignore](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.gitignore)
- [FCL/src/main/AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)
- [FCL/src/main/res/values/strings.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/res/values/strings.xml)
- [docs/source-reading/12-build-manifest-jni-res.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md)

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

This chapter is written for the maintainers and contributors of FoldCraftLauncher and focuses on three topics: signing, artifact release and developer debugging. It covers the CI build pipeline, the priority of environment variables and secret sources, the dual SigningConfig, the `version_map.json` data contract, the multi-ABI artifact merging strategy, as well as logcat filters, the native crash stack reading flow, the key log nodes of the startup chain and a common failure troubleshooting checklist. The goal is to let readers complete a reproducible, traceable and rollbackable release without reading a large amount of source code.

## Project structure

The files directly related to release and debugging are mainly distributed along three paths: the repository root, `.github/workflows` and the `FCL` module:

```mermaid
graph TB
    Root["repository root"]
    GH[".github/workflows"]
    FCL["FCL module"]
    
    Root --> WFBuild[".github/workflows/build.yml"]
    Root --> WFSync[".github/workflows/sync-version-map.yml"]
    Root --> WFRelease[".github/workflows/release.yml"]
    Root --> VMap["version_map.json"]
    Root --> GradleProps["gradle.properties"]
    Root --> Ignore[".gitignore"]
    
    GH --> WFBuild
    GH --> WFSync
    GH --> WFRelease
    
    FCL --> BuildGradle["FCL/build.gradle.kts"]
    FCL --> Manifest["src/main/AndroidManifest.xml"]
    FCL --> Strings["src/main/res/values/strings.xml"]
    
    WFBuild --> BuildGradle
    WFSync --> VMap
    WFRelease --> WFBuild
    BuildGradle --> Manifest
```

**Diagram sources**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)
- [.github/workflows/release.yml:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml#L1-L38)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

**Chapter sources**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)
- [.github/workflows/release.yml:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml#L1-L38)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

## Core components

This section explains the key objects of the release pipeline one by one.

### Release pipeline overview (build.yml)

`build.yml` defines a job named `build` whose `strategy.matrix.arch` contains five branches: `all`, `arm`, `arm64`, `x86` and `x86_64`. `fail-fast: false` ensures that when the build of one architecture fails the others still continue, which makes it easy to collect all results at once instead of aborting at the first failure.

Three secrets are injected into every job through the `env` block: `FCL_KEYSTORE_PASSWORD`, `CURSE_API_KEY` and `OAUTH_API_KEY`. These variables are later read by the build script through `System.getenv()`, and are used for keystore signing and third-party API key injection.

Two branch conditions determine the Gradle task actually invoked:

| Condition | Trigger | Task executed | Purpose |
|---|---|---|---|
| `github.repository_owner == 'FCL-Team' && github.event_name != 'pull_request'` | push / workflow_dispatch (same repository, not a PR) | `assemblerelease -Darch=${{ matrix.arch }} --no-daemon` | Produce a release APK with the official signature |
| `github.repository_owner != 'FCL-Team' || github.event_name == 'pull_request'` | fork or PR | `assemblefordebug -Darch=${{ matrix.arch }} --no-daemon` | Produce a test APK with the debug signature |

Finally, `actions/upload-artifact@v6` uploads every APK under `FCL/build/outputs/apk/*/*` as a build artifact named `app-${matrix.arch}`.

**Chapter sources**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)

### Environment variables and secret source priority

At the top of the Android configuration block, the build script first checks whether `local.properties` exists and loads it; it then performs two cascading lookups through `System.getenv()` and the `localProperty` properties:

- `pwd = System.getenv("FCL_KEYSTORE_PASSWORD") ?: localProperty?.getProperty("pwd")`
- `curseApiKey = System.getenv("CURSE_API_KEY") ?: localProperty?.getProperty("curse.api.key")`
- `oauthApiKey = System.getenv("OAUTH_API_KEY") ?: localProperty?.getProperty("oauth.api.key")`

Meanwhile, the resolution order of the `arch` property is: the command line `-Darch` → `arch` in `local.properties` (default `"all"`) → `System.getProperty("arch", "all")`. When the local value is `arm64`, it is explicitly written back with `System.setProperty("arch", "arm64")` so that subsequent Gradle logic (such as `splits` and `filterJreAssets`) picks up the architecture change.

This forms a three-level fallback chain: **command line `-D` arguments > local.properties > `System.getenv()` / defaults**. Because `org.gradle.jvmargs=-Xmx2048m` is already set in `gradle.properties`, the JVM heap size can be overridden through `gradle.properties`, but the build script's `System.getProperty` is not overridden.

**Security requirement**: `.gitignore` must exclude `local.properties` and any keystore file (see the security reminder at the end of the "Artifact locations and merge release notes" section below), otherwise the private key may accidentally end up in the repository.

**Chapter sources**
- [FCL/build.gradle.kts:1-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L80)
- [.gitignore:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.gitignore#L1-L38)

### Signing configuration and the minSdk rationale

`FCL/build.gradle.kts` defines two `SigningConfig`s:

| Config name | storeFile | keyAlias | Purpose |
|---|---|---|---|
| `FCLKey` | `../key-store.jks` | `FCL-Key` | release / debug |
| `FCLDebugKey` | `../debug-key.jks` | `FCL-Debug` | fordebug |

Both use `configureEach` to uniformly disable v1 and enable the v2 + v3 signing schemes; the corresponding comment states `minSdk 26 ≥ 24`, so v1 signing is no longer necessary and v2/v3 are enabled throughout for better install performance and integrity verification.

The signing conventions of the three buildTypes:

| buildType | signingConfig | Special behavior |
|---|---|---|
| `release` | `FCLKey` | `isMinifyEnabled = false` |
| `debug` | `FCLKey` | `isMinifyEnabled = false` |
| `fordebug` | `FCLDebugKey` | Inherits `debug` and additionally sets `applicationIdSuffix = ".debug"` and `resValue("string","file_browser_provider","com.tungsten.fcl.debug.provider")` |

Three key points about `fordebug`: first, `applicationIdSuffix` turns the package name and application ID into `com.tungsten.fcl.debug`, so it can coexist with the official build on the same device; second, `resValue` points `file_browser_provider` at the authority with the `.debug` suffix, preventing the `String.replace` substitution from failing; third, it must stay consistent with the `FileProvider` authority — the authorities declared for FileProvider in `AndroidManifest.xml` is `${applicationId}.provider`, while the code obtains that value from `R.string.file_browser_provider` in several places (update download, Terracotta log sharing, controller upload and so on). If this resValue is not kept in sync with the `.debug` suffix under `fordebug`, an `IllegalArgumentException` is thrown at runtime.

Regarding `minSdk`, the documentation describes it as `minSdk 26 ≥ 24`, i.e. the actual configured target is no lower than 26, which makes it safe to turn v1 signing off.

**Chapter sources**
- [FCL/build.gradle.kts:60-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L120)
- [FCL/src/main/AndroidManifest.xml:182-189](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L182-L189)
- [FCL/src/main/res/values/strings.xml:1636](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/res/values/strings.xml#L1636)
- [docs/source-reading/12-build-manifest-jni-res.md:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L1-L58)

### version_map.json data structure and sync mechanism

`version_map.json` is a JSON array in which each record corresponds to one release:

| Field | Type | Meaning |
|---|---|---|
| `type` | string | Release type, currently `"release"` |
| `versionCode` | int | Numeric version code, consistent with `defaultConfig.versionCode` |
| `versionName` | string | String version name (such as `1.3.5.3`), consistent with `defaultConfig.versionName` |
| `date` | string | Release date in the format `yyyy.MM.dd` |
| `description[]` | array of `{lang, text}` | Multilingual change notes, where `lang` is `en` / `zh_CN` and `text` is the newline-separated body |
| `netdiskUrl` | string | Backup direct link on a netdisk |
| `url` | string | APK download URL in the GitHub Release |

Update timing: the `updateMap` task registered in `FCL/build.gradle.kts` iterates over the text; for lines containing `versionCode` it regex-replaces the number with `android.defaultConfig.versionCode`, for lines containing `versionName` it substitutes `defaultConfig.versionName`, for lines containing `date` it updates them with `SimpleDateFormat("yyyy.MM.dd").format(Date())`, and for lines containing `url` it likewise writes the version number into the URL segment. Note that the implementation uses simple regex replacement rather than JSON parsing, so the field order must be kept unchanged when editing `version_map.json`, otherwise the matching of the `url` line may be misplaced.

Syncing to the mirror repository is handled by `.github/workflows/sync-version-map.yml`: it listens for pushes to `version_map.json` on the `main` branch or a manually triggered `workflow_dispatch`, first validates the JSON syntax on the Python side, then clones `FCL-Team/FCL-Repo` and copies `version_map.json` to `res/version_map.json` (the mirror data source used by mainland users to check for updates). To prevent concurrent clobbering, the script uses `concurrency.group: sync-version-map` to cancel in-progress instances and only commits and pushes when the diff is non-empty.

**Chapter sources**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [FCL/build.gradle.kts:330-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L330-L373)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)

### Artifact locations and multi-ABI merging strategy

`splits.abi` is enabled when `arch != "all"` and includes a single ABI according to the `arch` mapping; `androidComponents.onVariants` renames the artifact file to `FCL-{buildType}-{versionName}-{abi}.apk`. Artifacts are therefore layered by `buildType` and ABI under `FCL/build/outputs/apk/*/*`, for example `debug/app-debug-1.3.5.3-arm64-v8a.apk` and `release/app-release-1.3.5.3-all.apk`.

Two points to note:

1. **ABI splitting and package size**: with `splits.abi` enabled, only the native libraries of the specified ABI (`jniLibs/arm64-v8a` and so on) and the LWJGL/JNA natives under assets are kept, which significantly reduces the size of a single package. But this also means one user needs multiple distributions to cover all platforms — it is usually recommended to offer two channels: an `all` full-ABI package and a slim `arm64` package.
2. **Deleting non-target ABIs inside assets**: the LWJGL and JNA natives are packaged as aar assets and do not go through AGP's `abiFilters`, so the build recursively scans `app_runtime/lwjgl/<版本>/natives` and `app_runtime/jna/<版本>/natives` in the `doLast` stage of `mergeAssets`, deletes every subdirectory whose name is not the target abi, and prints a `删除非目标架构 natives:` log line for each.

**Resource residue risk**: `filterJreAssets` uses a custom Sync task whose up-to-date check does not include the filtering rules of the copy spec, so the script explicitly declares `inputs.property("arch", arch)` to make the task re-run when the architecture changes. Likewise, `mergeAssets` declares its input through `inputs.property("lwjglArch", arch)`. Without these declarations, JRE/natives files of the previous architecture would remain after switching architectures.

In addition, `packaging.jniLibs.useLegacyPackaging = true` and `pickFirsts += listOf("**/libbytehook.so")` resolve duplicate so conflicts; `externalNativeBuild` points at `src/main/jni/CMakeLists.txt`, the STL is set to `c++_shared`, and the NDK version is pinned to `27.0.12077973`.

**Chapter sources**
- [FCL/build.gradle.kts:140-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L140-L200)
- [FCL/build.gradle.kts:201-300](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L201-L300)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)

### Developer debugging tips

#### logcat filters

Filtering by TAG in segments is recommended; the common keywords are:

| Keyword | Meaning |
|---|---|
| `com.tungsten.fcl` | All logs of the FCL main program |
| `fclauncher` | Launcher layer logs |
| `fcl.core` | Core engine logs |
| `nio.zipfs` | ZipFileSystem (built-in jar unpacking) logs |
| `Crash` / `crash` | Output related to the crash page and crash reports |

The logcat of Android devices supports querying several keywords side by side (for example `*FCL:com.tungsten.fcl fclauncher fcl.core nio.zipfs`), and `--pid` can be added to restrict the process so that the `:jvm` and `:crash` subprocesses can be distinguished.

#### native crash stack reading flow

Crash handling uses a separate process model:

```mermaid
sequenceDiagram
    participant JVM as "main process (fclauncher)"
    participant CrashProc as ":crash process"
    participant Scanner as "CrashesList"
    participant UI as "CrashReportActivity"
    
    Note over JVM: A native thread hits a fatal error (abort/segfault)
    JVM->>CrashProc: Start the :crash process through CrashReporterInitProvider
    Cras hProc->>Scanner: Scan the log directory for hs_err / native exceptions
    Scanner-->>CrashProc: Return the list of crash entries
    CrashProc->>UI: Open the crash report page
    UI->>UI: Stream-scan the log to build a line index, read on demand and display line by line
    UI->>UI: Extract the Fabric error block and the hs_err path
    UI-->>User: Show the scrollable long crash stack
```

Key design point: the crash log is not read into memory as a whole file; instead it is **stream-scanned → indexed by line → read on demand by a virtual list**, so even an extremely large log will not cause a secondary OOM or a black-screen crash. The UI side also extracts the Fabric error block and the `hs_err` path from the scan results for quick location.

#### Key log nodes of the FCL startup chain

The key nodes from startup to the running game are, in order: `Splash` → `Eula/RuntimeFragment` → `enterLauncher` → `RendererManager` → `JavaManager` → `Controllers` → `ConfigHolder.init` → `MainActivity` → `JVMActivity` → `FCLBridge.execute` → `native VMLauncher`. Filtering these nodes layer by layer in logcat makes it quick to tell whether a hang happens in UI initialization, the renderer layer, Java environment preparation or the native VM startup stage.

**Chapter sources**
- [docs/source-reading/12-build-manifest-jni-res.md:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L1-L58)
- [FCL/src/main/AndroidManifest.xml:172-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L172-L193)

## Architecture overview

The diagram below connects CI builds, local builds, artifact output and version sync:

```mermaid
flowchart TD
    Start(["push / trigger workflow"]) --> Decide{"Is it the FCL-Team repository<br/>and not a pull_request?"}
    Decide -->|Yes| AssembleRelease["assemblerelease -Darch=<arch>"]
    Decide -->|No| AssembleDebug["assemblefordebug -Darch=<arch>"]
    AssembleRelease --> Artifacts["upload artifact: app-<arch>"]
    AssembleDebug --> Artifacts
    Artifacts --> Publish{"Is a tag pushed to main?"}
    Publish -->|Yes| DownloadArtifacts["download all apks"]
    DownloadArtifacts --> Release["softprops/action-gh-release"]
    Release --> Done([release done])
    Publish -->|No| End([end])
    VMapUpdate(["edit version_map.json"]) --> ValidateJson["python3 json.tool validation"]
    ValidateJson --> SyncMirror["cp to FCL-Repo/res/version_map.json"]
    SyncMirror --> MirrorDone([mirror updated])
```

**Diagram sources**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [.github/workflows/release.yml:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml#L1-L38)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)

## Detailed component analysis

### Component one: build signing and variant matrix

```mermaid
classDiagram
    class SigningConfigs {
        +FCLKey
        +FCLDebugKey
        +enableV1Signing=false
        +enableV2Signing=true
        +enableV3Signing=true
    }
    class BuildTypes {
        +release
        +debug
        +fordebug
    }
    class Splits {
        +abiEnable
        +archInclude
    }
    class VersionMap {
        +type
        +versionCode
        +versionName
        +date
        +description[]
        +netdiskUrl
        +url
    }
    class FilterTasks {
        +filterJreAssets
        +mergeAssets
        +updateBuiltinJarSha1
    }
    
    BuildTypes --> SigningConfigs : references
    Splits --> BuildTypes : applies to variants
    VersionMap --> FilterTasks : updateMap writes back
    FilterTasks --> BuildTypes : trims artifacts by arch
```

**Diagram sources**
- [FCL/build.gradle.kts:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L200)
- [FCL/build.gradle.kts:330-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L330-L373)

**Chapter sources**
- [FCL/build.gradle.kts:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L200)

### Component two: JRE asset filtering algorithm

`filterJreAssets` is a custom task extending `Sync`; its core decision is as follows:

```mermaid
flowchart TD
    Entry(["filterJreAssets runs"]) --> ReadArch["read System.getProperty('arch','all')"]
    ReadArch --> IsAll{"arch == all ?"}
    IsAll -->|Yes| CopyAll["copy src/main/jreAssets as-is to outputDir"]
    IsAll -->|No| ExcludeBin["exclude bin-* files other than bin-<arch>.tar.xz"]
    ExcludeBin --> KeepVersion["keep version and universal.tar.xz"]
    KeepVersion --> Output(["output the trimmed assets"])
    CopyAll --> Output
```

The point of this algorithm is that the runtime needs both `version` and `universal.tar.xz` (both are required), while only `bin-<arch>.tar.xz` is usable by the current CPU; the packages of the other architectures are redundant size. Because Sync's up-to-date check does not recognize copy spec filter conditions, `inputs.property("arch", arch)` must be declared explicitly, otherwise switching architectures would not re-run the task and files of the old architecture would remain.

**Diagram sources**
- [FCL/build.gradle.kts:205-235](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L205-L235)

**Chapter sources**
- [FCL/build.gradle.kts:205-235](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L205-L235)

### Component three: trimming natives after mergeAssets

In `androidComponents.onVariants`, `afterEvaluate` obtains the `merge<VariantName>Assets` task of the corresponding variant, and two trimming steps are performed in `doLast`:

1. Parse the LWJGL version list: regex-scan the file names of `libs/lwjgl-*-natives-release.aar` to derive the version set dynamically, so that newly added versions are never forgotten.
2. Iterate over `app_runtime/lwjgl/<版本>/natives` and `app_runtime/jna/<版本>/natives`, deleting subdirectories whose name is not the target abi.

The input of this task is declared through `inputs.property("lwjglArch", arch)`, ensuring that the task re-runs when `arch` changes.

**Chapter sources**
- [FCL/build.gradle.kts:245-300](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L245-L300)

### Component four: version number sync and update task

The `updateMap` task reads `version_map.json` in the root directory and performs regex replacement line by line, touching four fields: `versionCode` (number), `versionName` (dotted decimal), `date` (`yyyy.MM.dd`) and `url` (version number segment). Because this is plain text replacement rather than JSON parsing, changing the field order may cause the `url` line to match incorrectly, so the existing key names and their order must be preserved during manual maintenance.

The sync flow is driven by `sync-version-map.yml`: push `version_map.json` on the `main` branch or trigger it manually → Python validates it with `json.tool` → clone `FCL-Team/FCL-Repo` → `cp` it to `res/version_map.json` → commit and push only when the diff is non-empty. The `concurrency` group guarantees idempotency under highly concurrent pushes.

**Chapter sources**
- [FCL/build.gradle.kts:330-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L330-L373)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)

### Component five: reproducing CI locally

Because the branch condition of `build.yml` is `github.repository_owner == 'FCL-Team'`, the CI branch decision cannot be reproduced directly locally, but the following equivalent steps work:

| Step | Command / action |
|---|---|
| Set the keystore password | `export FCL_KEYSTORE_PASSWORD=你的密码` |
| Specify the architecture | `-Darch=all` (or `arm`/`arm64`/`x86`/`x86_64`) |
| Release build | `./gradlew assembleRelease -Darch=all --no-daemon` |
| Debug build | `./gradlew assembleFordebug -Darch=all --no-daemon` |
| View the build report | Open the generated HTML report after the build finishes |

To fully simulate the `fail-fast: false` semantics of CI locally, the five commands such as `./gradlew assemblerelease -Darch=arm --no-daemon` must be run one by one, and a failure of any one of them must not interrupt the rest.

**Chapter sources**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)

## Dependency analysis

Build-time dependencies are mainly concentrated in the `dependencies` of `FCL/build.gradle.kts` and the root-level `settings.gradle.kts`:

```mermaid
graph LR
    App[":FCL"] --> KSP["Room KSP annotation processor"]
    App --> ZipFs[":ZipFileSystem"]
    App --> Terra[":Terracotta"]
    App --> FileTree["FCL/libs/*.jar & *.aar"]
    App --> Desugar["coreLibraryDesugaring (java.time desugaring)"]
    App --> CMake["externalNativeBuild: jni/CMakeLists.txt"]
    CMake --> NDK["NDK 27.0.12077973"]
```

Among them, LoomGL, NG-GL4ES, Kopper-Zink, spirv-cross, openal-soft and SDL all exist as aar files in `FCL/libs/` and are brought in through `implementation(fileTree(...))`. CMake uses the `c++_shared` STL, so libstdc++ is distributed with the APK.

**Diagram sources**
- [FCL/build.gradle.kts:300-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L300-L330)
- [docs/source-reading/12-build-manifest-jni-res.md:50-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L50-L58)

**Chapter sources**
- [FCL/build.gradle.kts:300-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L300-L330)

## Performance considerations

- **Gradle memory ceiling**: `org.gradle.jvmargs=-Xmx2048m` in `gradle.properties` is used together with `--no-daemon` on CI, avoiding the incremental cache bloat accumulated by the daemon. When building a larger project locally it can be raised appropriately (for example `-Xmx4g`), but running in `--no-daemon` mode is still recommended to avoid daemon state contamination.
- **Build cache**: CI enables the gradle cache of `actions/setup-java`, so a second build of the same commit reuses the already installed dependencies and is significantly faster.
- **Benefit of ABI splitting**: packaging native libraries and LWJGL/JNA natives only for the target ABI can reduce the size several times over. If a single package covering everything is needed, use `arch=all`.
- **R8 obfuscation switch**: both `release` and `debug` set `isMinifyEnabled = false`, so the artifacts are not shrunk by R8. If obfuscation needs to be enabled in production, confirm the compatibility of `desugar_jdk_libs` with the R8/D8 version, see the "Common failure troubleshooting checklist".

[This section gives general performance advice and does not analyze specific source files]

## Troubleshooting guide

### Common failure troubleshooting checklist

| Symptom | Possible cause | Investigation / fix direction |
|---|---|---|
| JDK 17 missing | There is no JDK 17 in the environment, or `compileOptions.sourceCompatibility` / `kotlin.jvmTarget` point at 17 while the compilation environment differs | Use `java-version: 17` from `actions/setup-java@v5` on CI; install JDK 17 locally with `jenv` or SDKMAN |
| NDK 27 version mismatch | `ndkVersion` is hard-coded to `27.0.12077973`, which differs from the version installed on the system | Install the exact version with the NDK manager, or specify `ndk.dir` in `local.properties` |
| Signing jar invalid | `key-store.jks` / `debug-key.jks` has expired or is untrusted | Regenerate or repair the keystore; check that the alias matches `FCL-Key` / `FCL-Debug` |
| Old JRE packages left by resource filtering | `filterJreAssets` did not re-run, so files of the previous architecture are still kept after switching architectures | Clean the build directory and rebuild; make sure `inputs.property("arch", arch)` takes effect |
| R8 / desugar mismatch | `NoSuchMethodError` is caused by a version mismatch between `desugar_jdk_libs` and R8 | Upgrade D8/R8 to a compatible version matching the Kotlin compiler (the root buildscript already forcibly overrides R8) |
| Signing failure (empty keystore password) | `FCL_KEYSTORE_PASSWORD` is not injected and `local.properties` has no `pwd` either | Configure the secret on CI; add `pwd=` locally |
| Signing failure (alias does not exist) | The keystore has no `FCL-Key` or `FCL-Debug` | Verify the alias names with `keytool -list` |
| Signing failure (v2/v3 certificates differ) | The certificate fingerprints used by v2 and v3 differ | Unify the keystore and password so that both v2 and v3 of `FCLKey` are generated from the same private key |
| Build hangs | The Gradle daemon occupies too much memory or is waiting on disk IO | Add `--no-daemon`; raise `-Xmx` in `org.gradle.jvmargs` appropriately; clean `.gradle/caches` |
| `IllegalArgumentException` reports a provider authority mismatch | `file_browser_provider` is inconsistent with the FileProvider authority | Confirm that the resValue suffix under `fordebug` is aligned with `${applicationId}.provider` |
| `updateMap` writes break the JSON | The field order was changed, so the regex matching of the `url` line is misplaced | Keep the key names and their order in `version_map.json` unchanged, and prefer updating with the script |

### Common command quick reference

| Purpose | Command |
|---|---|
| Full release build (all architectures) | `./gradlew assembleRelease -Darch=all --no-daemon` |
| Build for a specific ABI | `./gradlew assembleRelease -Darch=arm64 --no-daemon` |
| Debug build (installable side by side) | `./gradlew assembleFordebug -Darch=all --no-daemon` |
| Clean artifacts | Delete the `FCL/build` and `.cxx` directories and rebuild |
| Update the built-in jar checksums | `./gradlew updateBuiltinJarSha1` |
| Update the root `version_map.json` | `./gradlew updateMap` |
| View the build report | Open the path of the generated HTML report in a browser after the build finishes |
| Verify signing locally | After building `fordebug`, check on the device whether `ApplicationInfo.packageName` is `com.tungsten.fcl.debug` |

### Reproducing CI locally

```mermaid
flowchart TD
    A["install JDK 17 and NDK 27.0.12077973"] --> B["export FCL_KEYSTORE_PASSWORD"]
    B --> C["set pwd and other fields in local.properties"]
    C --> D["run assembleRelease for the five arch values one by one"]
    D --> E{"all succeeded?"}
    E -->|Yes| F["compare artifacts: ls FCL/build/outputs/apk -R"]
    E -->|No| G["locate from the failure message: re-run JDK / NDK / keystore / filterJreAssets"]
    F --> H["verify the APK: use zipinfo to check whether jniLibs and assets only contain the target ABI"]
    G --> D
```

**Diagram sources**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [FCL/build.gradle.kts:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L200)

**Chapter sources**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [FCL/build.gradle.kts:60-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L373)
- [.gitignore:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.gitignore#L1-L38)
- [docs/source-reading/12-build-manifest-jni-res.md:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L1-L58)

## Conclusion

The release and debugging system of FoldCraftLauncher is organized around three main threads: **build matrix × signing configuration × asset filtering**. Understanding the two branch conditions of `build.yml`, the `System.getProperty("arch")` resolution chain of `FCL/build.gradle.kts`, the input declaration obligations of `filterJreAssets` / `mergeAssets`, and the text-level sync semantics of `version_map.json` and `sync-version-map.yml` is enough to independently complete the full loop from local development to online release. On the debugging side, the separate `:crash` process, streaming log scanning and per-TAG segment filtering are the main tools; combined with the startup chain log nodes `Splash → enterLauncher → RendererManager → JavaManager → Controllers → ConfigHolder → MainActivity → JVMActivity → FCLBridge → native VMLauncher`, they make it possible to accurately locate an exception at any layer from the UI down to the native VM.

[This section is a summary and does not analyze specific source files]
