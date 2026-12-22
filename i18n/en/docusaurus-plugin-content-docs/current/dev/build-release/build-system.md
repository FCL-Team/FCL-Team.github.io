---
title: "Build system"
sidebar_label: "Build system"
---

# Build system

<cite>

**Files referenced in this document**
- [Top-level build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [LWJGL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts)
- [Terracotta/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts)
- [ZipFileSystem/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [LWJGL/3.3.3/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts)
- [LWJGL/3.4.1/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts)
- [gradle-wrapper.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties)

</cite>

## Contents

1. [Project structure](#project-structure)
2. [Core components](#core-components)
3. [Architecture overview](#architecture-overview)
4. [Detailed component analysis](#detailed-component-analysis)
5. [Dependency analysis](#dependency-analysis)
6. [Build command quick reference](#build-command-quick-reference)
7. [Performance and incremental build optimization](#performance-and-incremental-build-optimization)
8. [Common issue troubleshooting](#common-issue-troubleshooting)
9. [Conclusion](#conclusion)

## Project structure

FoldCraftLauncher is a Gradle multi-module Android project. The root directory holds the global build scripts, the centralized Gradle version declarations and the repository policy; `FCL` is the released application, `Terracotta` and `ZipFileSystem` are Android Libraries, and `LWJGL` aggregates two submodules for different LWJGL versions.

```mermaid
graph TB
    Root["Root project"]
    Settings["settings.gradle.kts<br/>plugin repositories and submodule registration"]
    TopBuild["Top-level build.gradle.kts<br/>R8 override and plugins with apply false"]
    Versions["gradle/libs.versions.toml<br/>[versions] / [libraries] / [plugins]"]
    Fcl["FCL<br/>Android Application"]
    Terracotta["Terracotta<br/>Android Library"]
    ZipFs["ZipFileSystem<br/>Android Library"]
    Lwjgl["LWJGL<br/>Java aggregator module"]
    Lwjgl333["LWJGL:lwjgl-3.3.3<br/>merges LWJGL 3.3.3"]
    Lwjgl341["LWJGL:lwjgl-3.4.1<br/>merges LWJGL 3.4.1"]

    Root --> Settings
    Root --> TopBuild
    Root --> Versions
    Root --> Fcl
    Root --> Terracotta
    Root --> ZipFs
    Root --> Lwjgl
    Lwjgl --> Lwjgl333
    Lwjgl --> Lwjgl341
```

**Diagram sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

**Section sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

## Core components

| Configuration location | Purpose | Key implementation points |
|---|---|---|
| `settings.gradle.kts` | Manages plugin resolution repositories, the global dependency repository mode and the registration of 7 modules | `pluginManagement.repositories`; `dependencyResolutionManagement.repositoriesMode(FAIL_ON_PROJECT_REPOS)`; `include` + `projectDir` |
| Top-level `build.gradle.kts` | Loads plugins lazily and upgrades R8 through the `buildscript classpath` | `apply false`; `com.android.tools:r8:9.4.17` |
| `gradle/libs.versions.toml` | Unified version catalog | `[versions]`, `[libraries]`, `[plugins]` |
| `gradle.properties` | JVM, AndroidX, resource class namespace, test injection | `-Xmx2048m`, `android.useAndroidX=true`, `nonTransitiveRClass=true` |
| `FCL/build.gradle.kts` | Build rules of the main application module | SDK, NDK, CMake, ABI splits, JNI packaging, custom tasks |
| LWJGL submodules | Generate the merged resources of each LWJGL version | Excluded module copying, reproducible builds, writing the version number |

**Section sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)

## Architecture overview

During the evaluation phase Gradle reads `settings.gradle.kts`, then executes the build scripts for the root project and each submodule separately. `FCL` takes on Java/Kotlin compilation, the C++ native build, JRE asset filtering and generation of the built-in jar checksum files at the same time.

```mermaid
flowchart TD
    Wrapper["Gradle Wrapper 8.14.4"] --> Settings["settings.gradle.kts"]
    Settings --> PluginRepos["Plugin repositories:<br/>gradlePluginPortal, google, mavenCentral"]
    Settings --> RepoMode["Global repository mode: FAIL_ON_PROJECT_REPOS"]
    Settings --> Modules["7 module registrations"]
    Modules --> FclBuild["FCL/build.gradle.kts"]
    FclBuild --> Ndk["NDK 27.0.12077973"]
    FclBuild --> Cmake["CMake: c++_shared"]
    FclBuild --> Splits["ABI splits: arm64-v8a/armeabi-v7a/x86/x86_64"]
    FclBuild --> FilterTask["filterJreAssets<br/>filters JRE archives by arch"]
    FclBuild --> ShaTask["updateBuiltinJarSha1<br/>generates .sha1 checksum files"]
    Wrapper --> Properties["gradle.properties"]
    Wrapper --> Versions["libs.versions.toml"]
```

**Diagram sources**
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

## Detailed component analysis

### Gradle Wrapper and JDK environment requirements

The Wrapper is pinned to Gradle 8.14.4 and validates the download integrity through `validateDistributionUrl=true`. This Gradle version is compatible with JDK 17 by default, and the many `JavaVersion.VERSION_17` occurrences in the project also require compiling with JDK 17 or higher.

| Item | Value | Description |
|---|---|---|
| Gradle distribution | 8.14.4 | Downloaded and cached by the wrapper |
| JDK target | 17 | `compileOptions.sourceCompatibility/targetCompatibility = VERSION_17` |
| Native toolchain | NDK 27.0.12077973 | Specified explicitly through `ndkVersion` |
| CMake | Managed by AGP | The path points to `src/main/jni/CMakeLists.txt` |
| JVM heap | -Xmx2048m | Configured by `org.gradle.jvmargs` |

**Section sources**
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)
- [FCL/build.gradle.kts:120-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L120-L140)

### Top-level R8 override and deferred plugin application

The top-level script only declares plugins and sets `apply false`, so that each submodule loads them on demand. The key reason is that the D8/R8 version bundled with Android Gradle Plugin 8.13.2 is 8.13.19, which only supports up to Kotlin 2.3; the project uses Kotlin 2.4.10, which requires R8 9.1.29 or above. The script explicitly overrides the built-in version through `buildscript { dependencies { classpath("com.android.tools:r8:9.4.17") } }`.

| Concern | Handling |
|---|---|
| Android application | `alias(libs.plugins.android.application) apply false` |
| Android library | `alias(libs.plugins.android.library) apply false` |
| Kotlin Android | `alias(libs.plugins.kotlin.android) apply false` |
| KSP | `alias(libs.plugins.ksp) apply false` |
| R8 version | `com.android.tools:r8:9.4.17` |

```mermaid
sequenceDiagram
    participant Gradle as "Gradle 8.14.4"
    participant Settings as "settings.gradle.kts"
    participant TopBuild as "Top-level build.gradle.kts"
    participant AGP as "Android Gradle Plugin 8.13.2"
    participant R8 as "R8 9.4.17"

    Gradle->>Settings: evaluates settings
    Settings->>TopBuild: applies the top-level script
    TopBuild->>AGP: apply false only
    TopBuild->>R8: buildscript classpath override
    Gradle->>AGP: submodules actually apply the plugin
    AGP->>R8: prefers the declared R8 9.4.17
```

**Diagram sources**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

**Section sources**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

### Plugin management, repository mode and module registration in settings.gradle.kts

`pluginManagement.repositories` is used only to resolve the plugins themselves and includes the Gradle Plugin Portal, Google and Maven Central. `dependencyResolutionManagement.repositoriesMode(FAIL_ON_PROJECT_REPOS)` forbids submodules from declaring their own `repositories {}`; all third-party dependencies must go through the unified root-level repositories, which avoids inconsistent dependency sources.

The root-level repository order is:

1. `google()`
2. `mavenCentral()`
3. `https://jitpack.io`

The 7 registered modules are shown in the following table:

| Module name | Directory | Purpose |
|---|---|---|
| `:FCL` | Not redirected | Main application module |
| `:Terracotta` | `Terracotta` | Android Library |
| `:ZipFileSystem` | `ZipFileSystem` | Android Library |
| `:LWJGL` | `LWJGL` | Java aggregator module |
| `:LWJGL:lwjgl-3.3.3` | `LWJGL/3.3.3` | Relocates a directory starting with a digit by using a legal name |
| `:LWJGL:lwjgl-3.4.1` | `LWJGL/3.4.1` | Relocates a directory starting with a digit by using a legal name |

The LWJGL subdirectories start with a version number, but a Gradle module name cannot start with a digit. The script therefore registers a legal name first and then calls `project(...).projectDir` to map the module back to the physical path. This is a compromise between name legality and a versioned physical directory structure: the source directories keep clear version numbers and the IDE can still resolve module dependencies normally, but the module names seen in the IDE are no longer the real directory names.

```mermaid
flowchart LR
    Include1[":LWJGL:lwjgl-3.3.3"] --> Project1["project(projectDir = LWJGL/3.3.3)"]
    Include2[":LWJGL:lwjgl-3.4.1"] --> Project2["project(projectDir = LWJGL/3.4.1)"]
    Project1 --> Dir1["LWJGL/3.3.3"]
    Project2 --> Dir2["LWJGL/3.4.1"]
```

**Diagram sources**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)

**Section sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

### Key Android configuration of the FCL module

`FCL/build.gradle.kts` defines the complete application build pipeline:

| Option | Value source | Reason |
|---|---|---|
| `namespace` | `com.tungsten.fcl` | Base for AndroidX non-transitive R classes |
| `compileSdk` | `libs.versions.compileSdk.get().toInt()` | Centralized in `libs.versions.toml` |
| `minSdk` | `libs.versions.minSdk.get().toInt()` | minSdk 26 |
| `targetSdk` | `libs.versions.targetSdk.get().toInt()` | targetSdk 34 |
| `externalNativeBuild.cmake.arguments` | `-DANDROID_STL=c++_shared` | Native libraries share the STL |
| `ndkVersion` | `27.0.12077973` | Pins the native compilation environment |
| `sourceCompatibility` | `VERSION_17` | Matches the Kotlin/Gradle target |
| `isCoreLibraryDesugaringEnabled` | `true` | Desugars `java.time`, `Optional` and others down to minSdk 26 |
| `packaging.jniLibs.pickFirsts` | `libbytehook.so` | Picks the first entry when ABI entries are duplicated |
| `buildFeatures.viewBinding` | `true` | View binding |
| `buildFeatures.buildConfig` | `true` | Generates BuildConfig |
| `buildFeatures.resValues` | `true` | Allows `resValue` |
| `buildFeatures.prefab` | `true` | Allows Prefab |

`compileOptions` explicitly sets the source and target versions to Java 17 while enabling core library desugaring. This allows syntax above Java 8 to run on API 26 and above without maintaining separate code branches for each API level.

The ABI split logic reads `System.getProperty("arch", "all")`. When that value is not `all`, it enables `abi { isEnable = true; reset() }` and applies the following mapping to the include list:

| `-Darch` | Generated ABI |
|---|---|
| `arm` | `armeabi-v7a` |
| `arm64` | `arm64-v8a` |
| `x86` | `x86` |
| `x86_64` | `x86_64` |

If no `arch` is passed, `all` skips the `splits` configuration, so the output is a package containing every ABI.

For signing, `FCLKey` and `FCLDebugKey` are defined, with v1 signing disabled and v2 and v3 enabled by default. The `fordebug` build type inherits from `debug`, adds a `.debug` suffix and adjusts the provider authority. `testBuildType = "fordebug"` makes tests use that build type.

```mermaid
flowchart TD
    Start(["Start the FCL build"]) --> ReadArch["Read -Darch and local.properties.arch"]
    ReadArch --> DefaultAll{"Is arch all"}
    DefaultAll -->|Yes| NoSplit["Do not enable ABI splits"]
    DefaultAll -->|No| EnableSplit["Enable abi splits"]
    EnableSplit --> MapArch["arm→armeabi-v7a<br/>arm64→arm64-v8a<br/>x86→x86<br/>x86_64→x86_64"]
    NoSplit --> Compile["Java/Kotlin compilation and desugaring"]
    MapArch --> Compile
    Compile --> Native["External NDK + CMake build"]
    Native --> Package["Package APK/AAB"]
```

**Diagram sources**
- [FCL/build.gradle.kts:88-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L88-L190)

**Section sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

### The arch fallback mechanism in local.properties

`FCL/build.gradle.kts` first checks for `local.properties` in the project root directory and loads it when it exists. When `-Darch` is not passed on the command line and `arch` in the file equals `arm64`, the script sets the system property through `System.setProperty("arch", "arm64")`. That is to say:

1. `-Darch=xxx` has the highest priority.
2. Only then does it fall back to `local.properties`.
3. If neither is present, `System.getProperty("arch", "all")` returns `all`.
4. At that point the `splits` branch is skipped entirely and an all-ABI artifact is produced.

A common practice in local development is to write only `arch=arm64` in `local.properties`, so that the parameter does not have to be typed every time.

**Section sources**
- [FCL/build.gradle.kts:37-61](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L37-L61)
- [FCL/build.gradle.kts:181-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L181-L200)

### filterJreAssets: filtering JRE assets by architecture

`FilterJreAssets` extends `Sync` and syncs the output directory from `src/main/jreAssets`. When `arch` is not `all`, it excludes resources shaped like `bin-*` and keeps only `bin-<current architecture>.tar.xz`.

The key of this logic is the explicit declaration of the inputs:

- `from(layout.projectDirectory.dir("src/main/jreAssets"))` provides the directory input.
- `inputs.property("arch", arch)` adds the build parameter to the incremental build input graph.
- `@get:OutputDirectory val outputDir` defines the task output.

Without declaring `inputs.property("arch", arch)`, the up-to-date check of Gradle only perceives file contents and does not perceive changes to the system property. When building again after switching to `-Darch=arm64`, Gradle may consider the task still up to date, so the JRE package of the old ABI is missed or packages of other architectures remain.

```mermaid
flowchart TD
    Reg["Register filterJreAssets"] --> ReadProp["Read System.getProperty(#quot;arch#quot;, #quot;all#quot;)"]
    ReadProp --> ArchAll{"Does arch equal all"}
    ArchAll -->|Yes| SyncFull["Sync the entire jreAssets directory"]
    ArchAll -->|No| ExcludeBin["Exclude bin-* and keep only bin-<arch>.tar.xz"]
    SyncFull --> Output["Write to outputDir"]
    ExcludeBin --> Output
```

**Diagram sources**
- [FCL/build.gradle.kts:193-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L193-L207)

**Section sources**
- [FCL/build.gradle.kts:193-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L193-L207)

### updateBuiltinJarSha1: the special design of a task without outputs

This task reads `MioLibPatcher.jar` and `MioLaunchWrapper.jar` under `src/main/assets/game`, computes the lowercase hexadecimal SHA-1 and writes the result into a `.sha1` file in the same directory. At runtime the program compares the hashes of the jars already extracted locally to avoid unpacking them again.

The task definition declares no `outputs`, which is a deliberate design:

- `.sha1` lives in `src/main/assets` and belongs to the resource source set.
- If the task declared outputs, Gradle would treat `.sha1` as a build artifact.
- Some implicit consumers (for example `lintVitalAnalyze`) treat files under `assets` as immutable resources during their checks.
- Because those consumers do not declare a direct dependency on the task output, Gradle throws an exception in the dependency graph.
- The task is therefore made output-less: it runs on every build, but if the `.sha1` content matches the jar hash, the file is not rewritten to disk.

This design sacrifices a little build time in exchange for stable compatibility with the Android resource and lint verification flow.

```mermaid
flowchart TD
    Start(["Run updateBuiltinJarSha1"]) --> ReadJar["Read MioLibPatcher.jar and MioLaunchWrapper.jar"]
    ReadJar --> Digest["Compute SHA-1"]
    Digest --> Compare{"Is the .sha1 content the same as the new hash"}
    Compare -->|Same| Skip["Do not overwrite the existing file"]
    Compare -->|Different| Write["Write .sha1"]
    Skip --> End(["End"])
    Write --> End
```

**Diagram sources**
- [FCL/build.gradle.kts:209-237](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L209-L237)

**Section sources**
- [FCL/build.gradle.kts:209-237](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L209-L237)

### checkstyle integration

`FCL/build.gradle.kts` applies the Gradle built-in `checkstyle` plugin and manually creates a task named `checkstyle`. The meaning of the related configuration is as follows:

| Configuration | Meaning |
|---|---|
| `toolVersion = "10.12.5"` | Pins the Checkstyle major version so that behavior is consistent across environments |
| `configFile` | Points to `config/checkstyle/checkstyle.xml` in the root directory |
| `source(layout.projectDirectory.dir("src/main/java"))` | The check entry is the main Java source directory of FCL |
| `include("**/*.java")` | Checks Java files only |
| `classpath = files()` | An empty classpath, indicating that the check runs without depending on an external classpath |
| `maxErrors = 0` | Aborts the verification when an error occurs |
| `maxWarnings = 0` | Aborts the verification when a warning occurs as well |

One point deserves special attention: the Android Gradle Plugin does not provide a standard Java `SourceSetContainer`, so the checkstyle plugin does not register the task automatically. The script registers it explicitly through `tasks.register<Checkstyle>("checkstyle")` and puts the task in the `verification` group so that it can run together with the regular verification tasks.

**Section sources**
- [FCL/build.gradle.kts:20-37](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L20-L37)

### Centralized version management with libs.versions.toml

The version catalog uses a three-part structure:

1. `[versions]`: centrally declares the raw version numbers.
2. `[libraries]`: wraps group/name/version into readable dependency aliases.
3. `[plugins]`: wraps plugin ids and versions into plugin aliases.

A quick overview of the commonly used versions:

| Category | Alias or key | Purpose |
|---|---|---|
| AGP | `agp = "8.13.2"` | Android Gradle Plugin |
| Kotlin | `kotlin = "2.4.10"` | Kotlin compiler and the Android Kotlin plugin |
| compileSdk | `compileSdk = "35"` | Compilation target API |
| targetSdk | `targetSdk = "34"` | Target runtime API |
| minSdk | `minSdk = "26"` | Minimum device API |
| Desugar | `desugarJdkLibs = "2.1.5"` | Core library desugaring implementation |
| KSP | `ksp = "2.3.12"` | Kotlin Symbol Processing |
| Room | `room = "2.8.5"` | Database annotation processing and runtime |
| AppCompat | `appcompat = "1.7.0"` | AndroidX compatibility UI |
| Material | `material = "1.12.0"` | Official Material theme |
| Glide | `glide = "4.16.0"` | Image loading |
| Coroutine | `coroutines = "1.9.0"` | Kotlin coroutines |
| Gson | `gson = "2.10.1"` | JSON serialization |
| ByteHook | `bytehook = "1.0.10"` | Dynamic bytecode hooking |
| XZ | `xz = "1.9"` | Compression streams |
| Commons Compress | `commonsCompress = "1.26.0"` | General purpose compression utilities |

**Section sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

### Merge strategy of the LWJGL submodules

`LWJGL/build.gradle.kts` defines the `buildLwjgl` task, which depends on `:LWJGL:lwjgl-3.3.3:jar` and `:LWJGL:lwjgl-3.4.1:jar` and builds both LWJGL versions in one go.

The two version scripts are structurally similar; both:

- Create the `lwjglModules` configuration.
- Include the shared JSound sources.
- Merge every jar except the excluded modules into the target artifact.
- Ignore duplicate META-INF entries.
- Write the current timestamp as the `version` file.
- Enable reproducible builds.

The differences include:

| Comparison dimension | 3.3.3 | 3.4.1 |
|---|---|---|
| Java sourceCompatibility | Java 8 | Java 17 |
| toolchain languageVersion | 8 | 17 |
| jsr305 handling | Excluded and collected separately | Through `implementation(libs.jspecify)` |
| outputs declaration | Some excluded modules are not declared explicitly | Additionally declares the excluded modules as outputs |
| Output directory | `FCL/src/main/assets/app_runtime/lwjgl/3.3.3` | `FCL/src/main/assets/app_runtime/lwjgl/3.4.1` |

3.3.3 uses Java 8, so the shared sources must also stay Java 8 compatible; 3.4.1 uses Java 17. That is why both places carry the comment that the shared code must stay Java 8 compatible.

**Section sources**
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

## Dependency analysis

Gradle dependencies consist of three parts: plugin dependencies, Gradle tool dependencies and resource/native dependencies.

```mermaid
graph TB
    Gradle["Gradle 8.14.4"]
    AGP["Android Gradle Plugin 8.13.2"]
    Kotlin["Kotlin 2.4.10"]
    KSP["KSP 2.3.12"]
    R8["R8 9.4.17"]
    Ndk["NDK 27.0.12077973"]
    Cmake["CMake"]
    Checkstyle["Checkstyle 10.12.5"]

    Gradle --> AGP
    Gradle --> Kotlin
    Gradle --> KSP
    Gradle --> Checkstyle
    AGP --> R8
    AGP --> Ndk
    AGP --> Cmake
```

**Diagram sources**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:20-37](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L20-L37)
- [FCL/build.gradle.kts:140-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L140-L160)

Dependency characteristics:

1. Third-party dependencies are referenced uniformly through `libs.versions.toml`, avoiding scattered version numbers.
2. R8 no longer uses the AGP default binding and is promoted through the top-level `buildscript classpath` instead.
3. JNI headers and sources live in `FCL/src/main/jni` and are driven by CMake.
4. Resource artifacts are written into `FCL/src/main/assets` and consumed by the Android resource flow.
5. The merged LWJGL artifacts also go into `assets/app_runtime` and are loaded at runtime.

**Section sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:1-237](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L237)

## Build command quick reference

The following commands are all executed from the repository root directory.

| Scenario | Command | Description |
|---|---|---|
| Debug build | `./gradlew :FCL:assembleDebug` | Uses the debug build type |
| Specify the arm64 ABI | `./gradlew :FCL:assembleDebug -Darch=arm64` | Generates arm64-v8a only |
| Debug fordebug | `./gradlew :FCL:assembleFordebug` | Debug build with the `.debug` suffix |
| Release build | `./gradlew :FCL:assembleRelease` | Uses the FCLKey signing configuration |
| Clean | `./gradlew clean` | Deletes the build outputs |
| Code style check | `./gradlew checkstyle` | Checks only `src/main/java/**/*.java` |
| Filter JRE assets | `./gradlew filterJreAssets` | Generates the target JRE according to the current `arch` |
| Update built-in jar checksums | `./gradlew updateBuiltinJarSha1` | Regenerates `.sha1` |
| Build all LWJGL | `./gradlew :LWJGL:buildLwjgl` | Builds 3.3.3 and 3.4.1 at the same time |
| Show help | `./gradlew tasks --all` | Lists all tasks and groups |

About `assemblefordebug`: `create("fordebug")` in `FCL/build.gradle.kts` creates that type based on debug, so the common invocation form is `assembleFordebug`. If the displayed gradle task name differs, use `./gradlew :FCL:build --info` to observe the actual capitalization.

**Section sources**
- [FCL/build.gradle.kts:90-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L90-L135)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

## Performance and incremental build optimization

| Optimization | Current practice | Recommendation |
|---|---|---|
| Gradle Daemon | Enabled by default in the Wrapper | Keep the Daemon for local builds; CI can combine it with `--no-daemon` to control isolation |
| JVM heap | `-Xmx2048m` | Large incremental builds can raise it to 3072m~4096m, but OOM still needs attention |
| parallel | Disabled by default in `gradle.properties` | Use `org.gradle.parallel=true` only after confirming that the modules have no cross-cutting state |
| Incremental build | `filterJreAssets.inputs.property` | Do not remove `inputs.property("arch", ...)`, otherwise an architecture switch is misjudged as UP-TO-DATE |
| Reproducible builds | LWJGL merging uses `isReproducibleFileOrder = true` | Keeping this configuration reduces unrelated changes |
| Check scope | checkstyle scans only `src/main/java` | Keep `include("**/*.java")` in sync before extending |
| Resource check | Non-transitive R classes | `android.nonTransitiveRClass=true` reduces the size of the R classes |
| JNI | NDK and STL versions are pinned | CI should also pin the NDK to prevent host environment drift |
| Task outputs | `updateBuiltinJarSha1` declares no outputs | Stronger incremental semantics require adding controlled outputs without affecting lint |

For beginners, the most important things to remember are:

1. Always use `./gradlew`, not a global `gradlew`.
2. Run Gradle with JDK 17 or higher.
3. When the first build fails, look at `./gradlew :FCL:assembleDebug --info` first.
4. Re-run Sync after modifying `libs.versions.toml`.
5. Pass `-Darch=` explicitly when switching ABI.

For experienced developers, it is recommended to add the following to `gradle.properties` or the user-level `gradle.properties`:

- `org.gradle.parallel=true`: module-level parallelism.
- `org.gradle.caching=true`: enables the build cache.
- `org.gradle.jvmargs=-Xmx4096m -XX:+UseParallelGC -Dfile.encoding=UTF-8`: raises the memory limit and stabilizes the encoding.
- `org.gradle.logging.level=warn`: reduces log noise in everyday builds.
- Use an offline cache directory in CI and persist the Gradle cache.

In addition, if the check cycle needs to be shortened, a safe `outputs.file(...)` can be added to `updateBuiltinJarSha1`, but it must first be confirmed that `lintVitalAnalyze` no longer reports a dependency graph exception.

## Common issue troubleshooting

| Symptom | Possible cause | Steps to check |
|---|---|---|
| Kotlin version mismatch | The Kotlin plugin is inconsistent with the KSP and compiler versions, or the Wrapper is not used | Check the `kotlin` and `ksp` versions; always use `./gradlew` |
| R8 crash | The default R8 version of AGP is lower than the version required by Kotlin 2.4 | Confirm that the top-level `buildscript classpath` declares `com.android.tools:r8:9.4.17` |
| ABI splits have no effect | `-Darch=` was not passed, or its value is `all` | Use `./gradlew :FCL:assembleDebug -Darch=arm64` |
| Artifacts of the previous architecture remain after switching | Forgetting to declare `inputs.property("arch", arch)` explicitly | Do not modify the input declaration of `filterJreAssets` |
| JNI headers are missing | NDK or CMake is not configured correctly | Check `ndkVersion`, `externalNativeBuild.path` and `CMakeLists.txt` |
| Resource resolution fails | lint consumed resources produced dynamically by a task | Make sure `updateBuiltinJarSha1` does not output unknown files to Gradle |
| Checkstyle reports that a class cannot be found | The classpath is configured incorrectly | Currently `classpath = files()`, so only Java sources are checked |
| Inconsistent dependency sources | A submodule used its own `repositories` | Because of `FAIL_ON_PROJECT_REPOS`, it must be moved to the root-level repositories |
| The LWJGL version number is not updated after the build | The excluded module jars are not part of the inputs | Confirm `inputs.files(configurations["lwjglModules"])` |
| Android Studio cannot recognize the LWJGL submodules | The module name starts with a digit | A legal name is already used in `settings.gradle.kts` with `projectDir` redirected |

R8 related issues deserve special attention: even if compilation succeeds, R8 may still crash during obfuscation or shrinking if it still references the 8.13.19 built into AGP. The top-level `buildscript { classpath("com.android.tools:r8:9.4.17") }` is therefore the key fix.

The most common direct cause of ABI splits not taking effect is that `-Darch` was not passed on the command line. Gradle then takes the `all` branch and skips `splits`, and the final package contains every ABI.

**Section sources**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [settings.gradle.kts:9-13](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L9-L13)
- [FCL/build.gradle.kts:37-61](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L37-L61)
- [FCL/build.gradle.kts:181-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L181-L207)
- [FCL/build.gradle.kts:209-237](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L209-L237)
- [LWJGL/3.3.3/build.gradle.kts:34-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L34-L45)

## Conclusion

The build system of FoldCraftLauncher is organized around Gradle 8.14.4, Android Gradle Plugin 8.13.2, Kotlin 2.4.10 and NDK 27.0.12077973. Its core technical points include:

1. Overriding the R8 built into AGP through the top-level `buildscript classpath` to solve the compatibility problem between Kotlin 2.4 and R8.
2. Using `apply false` so that plugins take effect lazily, reducing the side effects of the top-level script.
3. Centrally managing plugin repositories and enforcing the dependency repository mode through `settings.gradle.kts`, and adapting to directory structures that start with a version number by using legal module names.
4. Centrally managing versions with `libs.versions.toml` to reduce scattered hard-coded strings.
5. Combining `splits { abi }`, `-Darch=` and `local.properties.arch` into the ABI selection chain.
6. Using `inputs.property("arch", arch)` of `filterJreAssets` to guarantee correct incremental builds when the architecture changes.
7. Using an output-less task to avoid resource dependency conflicts with `lintVitalAnalyze`.
8. Using Checkstyle 10.12.5 with an empty classpath to check the Java sources specifically.
9. Unifying JVM, AndroidX and non-transitive R class behavior with `gradle.properties`.

For beginners, it is recommended to start with `./gradlew :FCL:assembleDebug` and then gradually understand `-Darch=`, `filterJreAssets`, `updateBuiltinJarSha1` and `libs.versions.toml`. For experienced developers, it is recommended to pin the Gradle, JDK, SDK, NDK, R8 and Checkstyle versions in CI and to establish explicit input and output contracts for `updateBuiltinJarSha1`, `filterJreAssets` and the LWJGL merge tasks.
