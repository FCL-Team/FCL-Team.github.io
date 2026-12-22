---
title: "Tech stack and dependencies"
sidebar_label: "Tech stack and dependencies"
---

# Tech stack and dependencies

<cite>

**Files referenced in this document**
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [gradle/wrapper/gradle-wrapper.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [Terracotta/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts)
- [ZipFileSystem/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [LWJGL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts)
- [LWJGL/3.3.3/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts)
- [LWJGL/3.4.1/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts)
- [version_map.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json)

</cite>

## Contents
1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Architecture overview](#architecture-overview)
5. [Detailed component analysis](#detailed-component-analysis)
6. [Dependency matrix](#dependency-matrix)
7. [Performance considerations](#performance-considerations)
8. [Troubleshooting guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction

FoldCraftLauncher (FCL) is an Android-based Minecraft launcher written mainly in Java/Kotlin, which organizes its multi-module build through Gradle Kotlin DSL + Android Gradle Plugin (AGP). Its tech stack consists of three layers:

- **Language layer**: about 889 Java files + about 196 Kotlin files + JNI C/C++ sources (`src/main/jni/CMakeLists.txt`).
- **Framework layer**: AndroidX + Material + Core-KTX + Lifecycle + Room and so on, with versions centrally managed in `gradle/libs.versions.toml`.
- **Business dependency layer**: Glide/Gson/jsoup, compression libraries (junrar/xz/lz4-java/commons-compress), NBT (opennbt), HTTP (nanohttpd), input bindings (Gamepad Remapper / TouchController proxy-client-android), crash capture (bytehook/bhook), encoding detection (chardet), ELF parsing (jelf), constant pool scanning (constant-pool-scanner), the Room database, and the internal modules Terracotta, ZipFileSystem, LWJGL, fclcore/fclibrary/com.mio/fclauncher (pulled in through `libs/*.jar` and `libs/*.aar`).

This section serves as the navigation entry point; the following chapters unfold in the order "language/framework choices → AGP and R8 override → AndroidX ecosystem → third-party dependency categories → internal dependencies → centralized version management → version_map.json release metadata → dependency matrix and considerations".

## Project structure

The repository root uses a Gradle multi-module layout; each subproject is both a standalone library and a dependency of the main app FCL:

- `FCL/` — the Android application module, whose entry point is `com.tungsten.fcl`, responsible for the UI, game lifecycle, asset packaging, external JNI build (CMake) and so on.
- `Terracotta/` — an Android Library with namespace `net.burningtnt.terracotta`, providing the Android-side Terracotta API and the corresponding native libraries.
- `ZipFileSystem/` — an Android Library with namespace `com.sun.nio.zipfs`, embedding the JDK's ZipFileSystemProvider implementation so that Zip/Jar files can be accessed as a file system.
- `LWJGL/` — a Java module aggregator containing two submodules named after their version numbers, `3.3.3` and `3.4.1`; each merges the multiple LWJGL module Jars into a single Jar carrying a `version` file and outputs it to `FCL/src/main/assets/app_runtime/lwjgl/<version>/`.

```mermaid
graph TB
    Root["Gradle root project<br/>settings.gradle.kts"] --> FCL["FCL (app)<br/>android.application"]
    Root --> TC["Terracotta (Android Library)"]
    Root --> ZFS["ZipFileSystem (Android Library)"]
    Root --> LWJGL["LWJGL (Java aggregator)"]

    LWJGL --> LW333["lwjgl-3.3.3<br/>java, JDK 8 target"]
    LWJGL --> LW341["lwjgl-3.4.1<br/>java, JDK 17 target"]

    FCL --> ZFS
    FCL --> TC
    FCL --> LW333
    FCL --> LW341
```

**Diagram sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [FCL/build.gradle.kts:260-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L260-L320)

**Chapter sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [FCL/build.gradle.kts:260-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L260-L320)

## Core components

### Language and framework choices

| Category | Content | Notes |
|---|---|---|
| Language | Java, about 889 files | Java sources under `FCL/src/main/java/org/...` and `FCL/src/test/java`, carrying a large amount of low-level logic, JNI bridging, patch handling, resource unpacking and so on |
| Language | Kotlin, about 196 files | `FCL/src/main/java/com/tungsten/fcl/**/*.kt` carries the modern code such as UI, configuration, networking and Room DAO/Database |
| Native | C/C++ | `FCL/src/main/jni/` contains subdirectories such as GL adaptation, awt headers/headless, ctxbridges, driver_helper, environ, flite, jsound, jvm_hooks, native_hooks, virgl and vulkan_check, all compiled by `CMakeLists.txt` into `.so` files distributed with the APK |
| Build scripts | Gradle Kotlin DSL | The top-level `build.gradle.kts` declares the plugins, and every submodule is configured with `.kts` |
| Android toolchain | NDK 27.0.12077973 + cmake | Specified through `externalNativeBuild.cmake.path` and `ndkVersion` |
| Gradle version | 8.14.4 | Pinned by `distributionUrl` in `gradle/wrapper/gradle-wrapper.properties` |
| AGP | 8.13.2 | See `agp` and the `[plugins]` section in `gradle/libs.versions.toml` |
| Kotlin | 2.4.10 | Same as above |
| KSP | 2.3.12 | Used for Room schema export (`ksp.arg("room.schemaLocation", ...)`) |
| Descriptor | libs.versions.toml | The single source of truth for versions |

In `FCL/build.gradle.kts`, `compileOptions.sourceCompatibility/targetCompatibility = JavaVersion.VERSION_17` and Kotlin `compilerOptions.jvmTarget = JVM_17`, so the overall JVM target is Java 17.

**Chapter sources**
- [FCL/build.gradle.kts:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L40)
- [FCL/build.gradle.kts:250-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L250-L260)
- [gradle/libs.versions.toml:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L30)
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)

### Why AGP 8.13.2 and R8 are overridden

This is one of the most critical build constraints of the project, and understanding it is extremely important for troubleshooting.

- The D8/R8 version bundled with AGP 8.13.2 is **8.13.19**.
- That R8 version **only supports artifacts up to Kotlin 2.3**; the project uses Kotlin **2.4.10**.
- Kotlin 2.4 artifacts officially require **R8 9.1.29+**.
- Therefore the root `build.gradle.kts` **overrides** the R8 bundled with AGP through `buildscript { dependencies { classpath("com.android.tools:r8:9.4.17") } }` so that it can correctly compile Kotlin 2.4 class files.

```mermaid
flowchart TD
    Start(["AGP 8.13.2 build"]) --> Bundled["Bundled R8 8.13.19<br/>supports at most Kotlin 2.3"]
    Project["Project uses Kotlin 2.4.10"]
    Bundled --> Check{"Can it handle Kotlin 2.4 artifacts?"}
    Project --> Check
    Check -->|No| Fail["Build failure or obfuscation errors"]
    Check -->|Yes| Overwrite["buildscript classpath overrides R8 to 9.4.17"]
    Overwrite --> BuildOK["R8 9.4.17 correctly compiles Kotlin 2.4 artifacts"]
```

**Diagram sources**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

**Chapter sources**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

### The AndroidX ecosystem

The versions of all AndroidX dependencies are defined in the `[versions]` section of `gradle/libs.versions.toml`, and exposed in the `[libraries]` section in `group/name` form for submodules to reference:

| Library | Group/Name | Version | Purpose |
|---|---|---|---|
| appcompat | androidx.appcompat:appcompat | 1.7.0 | Android compatibility base |
| core-ktx | androidx.core:core-ktx | 1.13.0 | Android core KTX extensions |
| lifecycle-runtime-ktx | androidx.lifecycle:lifecycle-runtime-ktx | 2.6.2 | Lifecycle observation (Coroutines integration) |
| lifecycle-viewmodel | androidx.lifecycle:lifecycle-viewmodel | 2.6.2 | Basic ViewModel capability |
| lifecycle-viewmodel-ktx | androidx.lifecycle:lifecycle-viewmodel-ktx | 2.6.2 | ViewModel KTX |
| recyclerview | androidx.recyclerview:recyclerview | 1.3.1 | List widget |
| viewpager2 | androidx.viewpager2:viewpager2 | 1.1.0 | Page swiping container |
| datastore | androidx.datastore:datastore | 1.2.1 | Key-value preference storage |
| room-runtime | androidx.room:room-runtime | 2.8.5 | Room runtime |
| room-ktx | androidx.room:room-ktx | 2.8.5 | Room KTX coroutine support |
| room-compiler | androidx.room:room-compiler | 2.8.5 | KSP annotation processor that generates DAO/entity code |
| splashscreen | androidx.core:core-splashscreen | 1.0.1 | Splash screen support |
| palette-ktx | androidx.palette:palette-ktx | 1.0.0 | Image color extraction |
| material | com.google.android.material:material | 1.12.0 | Material styled components |
| constraintlayout | androidx.constraintlayout:constraintlayout | 2.2.0 | Constraint layout |

The Room schema export location is configured through `ksp.arg("room.schemaLocation", "$projectDir/schemas")` to `FCL/schemas/com.mio.data.favorite.FavoriteDatabase/`; the two versions `1.json` and `2.json` currently exist, leaving a baseline for future migrations.

**Chapter sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:250-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L250-L260)
- [FCL/build.gradle.kts:320-325](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L325)

### Third-party dependency categories and their purposes

The table below summarizes the main third-party libraries declared in `FCL/build.gradle.kts` and `gradle/libs.versions.toml`, grouped by business semantics:

| Category | Library | Group/Name | Version | Purpose |
|---|---|---|---|---|
| Image | Glide | com.github.bumptech.glide:glide | 4.16.0 | Thumbnail and avatar loading |
| JSON | Gson | com.google.code.gson:gson | 2.10.1 | JSON serialization/deserialization (legacy) |
| JSON | kotlinx-serialization-json | org.jetbrains.kotlinx:kotlinx-serialization-json | 1.10.0 | Type-safe JSON encoding/decoding for Kotlin |
| TOML | tomlj | org.tomlj:tomlj | 1.1.1 | Reading Gradle-style TOML descriptions |
| Web parsing | jsoup | org.jsoup:jsoup | 1.18.3 | HTML/web content scraping |
| ZIP compression | commons-compress | org.apache.commons:commons-compress | 1.26.0 | General archive format compression |
| XZ compression | xz | org.tukaani:xz | 1.9 | Decompressing .xz files (bundled JRE packages, LWJGL natives, etc.) |
| LZ4 compression | lz4-java | org.glavo:lz4-java | 1.10.4.1 | High-speed block compression |
| RAR decompression | junrar | com.github.junrar:junrar | 7.5.5 | Opening `.rar` mod packages |
| NBT read/write | opennbt | com.github.steveice10:opennbt | 1.5 | Reading and writing Minecraft NBT/Region files |
| HTTP service | nanohttpd | org.nanohttpd:nanohttpd | 2.3.1 | Local HTTP server (e.g. OAuth callbacks, debug interfaces) |
| Gamepad | android_gamepad_remapper | com.github.Mathias-Boulay:android_gamepad_remapper | 2.0.3 | Gamepad mapping/remapping |
| Touch proxy | proxy-client-android | top.fifthlight.touchcontroller:proxy-client-android | 0.0.5 | Forwarding touch events (TouchController client) |
| IO utilities | commons-io | commons-io:commons-io | 2.15.1 | Common stream/directory/IO operations |
| Bytecode modification | bytehook | com.bytedance:bytehook | 1.0.10 | Dynamic symbol replacement (`.so` symbol hijacking), used together with `packaging.pickFirsts += listOf("**/libbytehook.so")` |
| Encoding detection | chardet | org.glavo:chardet | 2.5.0 | Guessing the character encoding of text files |
| ELF parsing | jelf | net.fornwall:jelf | 0.9.0 | Parsing Linux ELF file headers (native related) |
| Constant pool scanning | constant-pool-scanner | org.jenkins-ci:constant-pool-scanner | 1.2 | Scanning the Class constant pool for patch injection |
| JS type checking | jspecify | org.jspecify:jspecify | 1.0.0 | Compile-time annotations such as `@Nullable` for LWJGL 3.4.1 |

In addition, `androidx-test-runner` and `androidx.test.ext:junit` are used for instrumented tests, and `desugar_jdk_libs` is used for desugaring.

**Chapter sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:320-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L365)

### Internal dependencies

Besides the public repository dependencies above, FCL directly depends on a set of "internal modules" that exist in the repository as source code or prepackaged Jars/AARs:

| Internal dependency | Carrier | Notes |
|---|---|---|
| Terracotta | `implementation(project(":Terracotta"))` | Android Library containing native libraries, providing `net.burningtnt.terracotta.TerracottaAndroidAPI` |
| ZipFileSystem | `implementation(project(":ZipFileSystem"))` | Embeds `com.sun.nio.zipfs` so that Zip files are treated as a `java.nio.file` file system |
| LWJGL 3.3.3 / 3.4.1 | `implementation(fileTree(... "libs" "*.jar", "*.aar"))` | The merged LWJGL Jars of both versions are output to `FCL/src/main/assets/app_runtime/lwjgl/<ver>/` |
| fclcore (ported from hmcl) | Jar under `libs/` | Core logic ported from `org.jackhuang.hmcl` (tasks/events, FakeFX, mod management, etc.) |
| fclibrary | AAR under `libs/` | Common component library (themes, etc.) |
| com.mio | AAR under `libs/` | Mio-related features (such as MioLibPatcher, Favorite) |
| fclauncher | AAR under `libs/` | SDL backend (see the documents `09-com-mio.md`, `10-fclauncher-sdl.md`) |

These dependencies are pulled in at once through `implementation(fileTree(mapOf("dir" to "libs", "include" to listOf("*.jar", "*.aar"))))`, avoiding writing coordinates one by one. During the LWJGL merge, each `:jar` task **copies the excluded modules** (`lwjgl.jar`, `lwjgl-openal.jar`, `lwjgl-vulkan.jar`, etc.) **separately** to the output directory instead of merging them into the Jar, so that the final artifact contains all necessary classes and avoids `InvalidModuleDescriptorException`.

```mermaid
classDiagram
    class FCL_App {
        +namespace com.tungsten.fcl
        +minSdk 26 targetSdk 34
        +Java 17 JVM target
    }
    class Terracotta_Lib {
        +namespace net.burningtnt.terracotta
        +appcompat
    }
    class ZipFileSystem_Lib {
        +namespace com.sun.nio.zipfs
    }
    class LWJGL_333 {
        +Java 8 target
        +merge lwjgl-* modules
    }
    class LWJGL_341 {
        +Java 17 target
        +jspecify
    }
    class Internal_Jars {
        +fclcore
        +fclibrary
        +com.mio
        +fclauncher
    }

    FCL_App --> Terracotta_Lib : "references"
    FCL_App --> ZipFileSystem_Lib : "references"
    FCL_App --> LWJGL_333 : "references"
    FCL_App --> LWJGL_341 : "references"
    FCL_App --> Internal_Jars : "fileTree import"
```

**Diagram sources**
- [FCL/build.gradle.kts:320-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L365)
- [Terracotta/build.gradle.kts:1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [ZipFileSystem/build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

**Chapter sources**
- [FCL/build.gradle.kts:320-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L365)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

### Centralized version management in gradle/libs.versions.toml

`gradle/libs.versions.toml` is the project's "single source of truth for versions". It contains three sections:

- `[versions]`: centrally declares all version numbers (`agp`, `kotlin`, `ksp`, `appcompat`, `gson`, `lz4`, `junrar`, ... about 40 entries in total).
- `[libraries]`: splits coordinates into aliases of the form `group/name/version.ref = <key>`, for example `glide = { group = "com.github.bumptech.glide", name = "glide", version.ref = "glide" }`.
- `[plugins]`: binds plugin IDs to versions, for example `android-application = { id = "com.android.application", version.ref = "agp" }`.

The benefits of this design:

1. **Change the version once and it takes effect everywhere** — upgrading `gson` only requires editing one `versions` entry.
2. **`alias(libs.plugins.*) apply false`**: the root `build.gradle.kts` references plugins with `alias` and defers application with `apply false`, while the actual application happens in `FCL/build.gradle.kts` with `id("...")`, avoiding premature resolution.
3. **Sharing across modules**: `FCL`, `Terracotta` and `ZipFileSystem` share the same version table, ensuring consistency.
4. **Centralized repository management**: `settings.gradle.kts` forbids subprojects from declaring their own repositories through `dependencyResolutionManagement.repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)`, forcing the use of the root-level `google()`/`mavenCentral()`/`jitpack.io`.

```mermaid
flowchart LR
    Toml["gradle/libs.versions.toml<br/>[versions] / [libraries] / [plugins]"] --> Root["Root build.gradle.kts<br/>alias(libs.plugins.*)"]
    Root --> FCL["FCL/build.gradle.kts<br/>alias(libs.plugins*) + alias(libs.*)"]
    Root --> Terracotta["Terracotta/build.gradle.kts"]
    Root --> ZFS["ZipFileSystem/build.gradle.kts"]
    Settings["settings.gradle.kts<br/>FAIL_ON_PROJECT_REPOS + repositories"] --> FCL
    Settings --> Terracotta
    Settings --> ZFS
```

**Diagram sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

**Chapter sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

### The release metadata role of version_map.json

`version_map.json` is a JSON array in which each record represents one released version, with fields including `type`, `versionCode`, `versionName`, `date`, `description` (a multilingual array), `netdiskUrl` and `url`. Its key mechanisms:

- `FCL/build.gradle.kts` registers a task named `updateMap`; at build time it **regex-replaces** the placeholder fragments in the template file according to `android.defaultConfig.versionCode` / `versionName` and the current date, writing the final version information.
- `versionCode = 1353` and `versionName = "1.3.5.3"` for the `release` and `debug` build types stay consistent with the first record of `version_map.json`.
- This means `version_map.json` is not a manually maintained double-written list, but a source of release metadata automatically derived from the build configuration by a Gradle task.

```mermaid
sequenceDiagram
    participant Dev as "Developer"
    participant Gradle as "Gradle build"
    participant VersionMap as "version_map.json"

    Dev->>Gradle: Run the updateMap task
    Gradle->>Gradle: Read defaultConfig.versionCode / versionName
    Gradle->>Gradle: Read the system date yyyy.MM.dd
    Gradle->>VersionMap: Regex-replace versionCode / versionName / date / url
    Gradle-->>Dev: Write out the new version_map.json
```

**Diagram sources**
- [FCL/build.gradle.kts:366-400](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L366-L400)
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)

**Chapter sources**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [FCL/build.gradle.kts:366-400](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L366-L400)

## Architecture overview

The diagram below shows, from a dependency perspective, how FCL combines the AndroidX ecosystem, third-party business libraries and internal modules:

```mermaid
graph TB
    subgraph "Application layer"
        FCL["FCL App<br/>com.tungsten.fcl"]
    end

    subgraph "AndroidX ecosystem"
        AC["appcompat 1.7.0"]
        CK["core-ktx 1.13.0"]
        LM["lifecycle 2.6.2"]
        RV["recyclerview 1.3.1"]
        VP["viewpager2 1.1.0"]
        DS["datastore 1.2.1"]
        RM["room 2.8.5"]
        SP["splashscreen 1.0.1"]
        PL["palette-ktx 1.0.0"]
        MT["material 1.12.0"]
        CL["constraintlayout 2.2.0"]
    end

    subgraph "Business dependencies"
        GD["Glide 4.16.0"]
        GS["Gson 2.10.1"]
        KS["kotlinx-serialization-json 1.10.0"]
        JP["jsoup 1.18.3"]
        CC["commons-compress 1.26.0"]
        XZ["xz 1.9"]
        LZ["lz4-java 1.10.4.1"]
        JR["junrar 7.5.5"]
        NB["opennbt 1.5"]
        NH["nanohttpd 2.3.1"]
        GP["gamepad-remapper 2.0.3"]
        TC["touchcontroller-proxy 0.0.5"]
        BH["bytehook 1.0.10"]
        CD["chardet 2.5.0"]
        JE["jelf 0.9.0"]
        CP["constant-pool-scanner 1.2"]
        TM["tomlj 1.1.1"]
        CO["commons-io 2.15.1"]
    end

    subgraph "Internal modules"
        TERR["Terracotta"]
        ZFS["ZipFileSystem"]
        LW["LWJGL 3.3.3 / 3.4.1"]
        INT["fclcore / fclibrary / com.mio / fclauncher"]
    end

    FCL --> AC
    FCL --> CK
    FCL --> LM
    FCL --> RV
    FCL --> VP
    FCL --> DS
    FCL --> RM
    FCL --> SP
    FCL --> PL
    FCL --> MT
    FCL --> CL
    FCL --> GD
    FCL --> GS
    FCL --> KS
    FCL --> JP
    FCL --> CC
    FCL --> XZ
    FCL --> LZ
    FCL --> JR
    FCL --> NB
    FCL --> NH
    FCL --> GP
    FCL --> TC
    FCL --> BH
    FCL --> CD
    FCL --> JE
    FCL --> CP
    FCL --> TM
    FCL --> CO
    FCL --> TERR
    FCL --> ZFS
    FCL --> LW
    FCL --> INT
```

[This diagram is a conceptual dependency overview and does not map directly to specific source files, so no diagram sources are attached]

## Detailed component analysis

### Build system and packaging details

#### The role of desugar_jdk_libs 2.1.5

`FCL/build.gradle.kts` enables `isCoreLibraryDesugaringEnabled = true` and depends on `libs.desugar.jdk.libs` (that is, `com.android.tools:desugar_jdk_libs:2.1.5`). The comment explicitly states: **APIs such as java.time / java.util.stream / Optional are desugared into a form available on minSdk 26**. Since `minSdk = 26`, without desugaring, using `java.time.*` directly would cause a `NoSuchMethodError`.

**Chapter sources**
- [FCL/build.gradle.kts:230-235](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L230-L235)
- [gradle/libs.versions.toml:20-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L20-L30)

#### LWJGL dual-version merge strategy

LWJGL 3.3.3 and 3.4.1 are two independent Java modules; the differences are as follows:

| Feature | LWJGL 3.3.3 | LWJGL 3.4.1 |
|---|---|---|
| Java target | 1.8 | 17 |
| JSound shared sources | `../shared/src/main/java` | `../shared/src/main/java` |
| Whether `jsr305` is included | No (must be excluded explicitly) | No, `libs.jspecify` is used instead |
| Excluded modules | `lwjgl.jar`, `lwjgl-lwjglx.jar`, `lwjgl-jemalloc.jar`, `lwjgl-nanovg.jar`, `lwjgl-openal.jar`, `lwjgl-sdl.jar`, `lwjgl-shaderc.jar`, `lwjgl-spng.jar`, `lwjgl-spvc.jar`, `lwjgl-stb.jar`, `lwjgl-tinyfd.jar`, `lwjgl-vma.jar`, `lwjgl-vulkan.jar` | `lwjgl-lwjglx.jar`, `lwjgl.jar`, `jsr305.jar`, `lwjgl-freetype.jar`, `lwjgl-jemalloc.jar`, `lwjgl-nanovg.jar`, `lwjgl-openal.jar`, `lwjgl-stb.jar`, `lwjgl-tinyfd.jar`, `lwjgl-shaderc.jar`, `lwjgl-spvc.jar`, `lwjgl-vma.jar`, `lwjgl-vulkan.jar`, `lwjgl-spng.jar` |
| Output Jar | `lwjgl-${version}-merged-modules` | Same as above |
| Output directory | `FCL/src/main/assets/app_runtime/lwjgl/${version}` | Same as above |

The `jar` task of both first merges in the order that prioritizes `coreJar` (`lwjgl.jar`), then deduplicates with `duplicatesStrategy = EXCLUDE`; the excluded modules are copied separately to the output directory in the `doLast` phase rather than merged into the Jar. This avoids the `InvalidModuleDescriptorException` caused by `META-INF/module-info.class` conflicts.

**Chapter sources**
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

#### JNI and native library packaging

`FCL/build.gradle.kts` configures:

- `externalNativeBuild.cmake { path = file("src/main/jni/CMakeLists.txt") }`
- `ndkVersion = "27.0.12077973"`
- `cmake.arguments("-DANDROID_STL=c++_shared")`
- `splits.abi` trims the ABIs according to the `-Darch` property (armeabi-v7a / arm64-v8a / x86 / x86_64)
- `packaging.jniLibs.useLegacyPackaging = true` and `pickFirsts += listOf("**/libbytehook.so")`

Note that `useLegacyPackaging = true` means native libraries do not go through the new `ABI filters` path but are packaged in the legacy way, which is why the LWNGL/JNA natives have to be manually stripped of non-target ABI directories after `mergeAssets`.

**Chapter sources**
- [FCL/build.gradle.kts:180-250](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L180-L250)

#### Asset filtering and SHA1 verification

- The `filterJreAssets` task syncs `src/main/jreAssets` into the generated sources directory; when `arch != "all"` it excludes `bin-<arch>.tar.xz` and keeps only `bin-$arch.tar.xz`, reducing the APK size. The task's `inputs.property("arch", arch)` guarantees re-execution when the architecture changes.
- The `updateBuiltinJarSha1` task generates same-named `.sha1` checksum files (lowercase hexadecimal hashes) for `MioLibPatcher.jar` and `MioLaunchWrapper.jar`. If the files already extracted locally match those inside the archives, repeated unpacking is skipped, improving restart speed.
- `tasks.matching { it.name.matches(Regex("merge.*Assets")) }.configureEach { dependsOn(updateBuiltinJarSha1) }` ensures that SHA1 is refreshed before any asset merge task.
- The `afterEvaluate` phase iterates over `libs/lwjgl-*-natives-release.aar` and cleans up the natives directories of non-target ABIs according to `arch`.

**Chapter sources**
- [FCL/build.gradle.kts:120-210](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L120-L210)
- [FCL/build.gradle.kts:210-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L210-L260)

### Dependency matrix

| Module | External dependencies | Internal dependencies | Native / custom scripts |
|---|---|---|---|
| FCL | ~25 (Gson, jsoup, lz4, junrar, opennbt, nanohttpd, bytehook, chardet, jelf, constant-pool-scanner, room, glide, etc.) | ZipFileSystem, Terracotta, LWJGL:lwjgl-3.3.3, LWJGL:lwjgl-3.4.1 | CMake + SHA1 verification + assets filtering |
| Terracotta | 1 (appcompat) | — | Prebuilt `jniLibs/arm64-v8a, armeabi-v7a, x86, x86_64` |
| ZipFileSystem | 0 | — | None |
| LWJGL aggregator | 0 | LWJGL:lwjgl-3.3.3, LWJGL:lwjgl-3.4.1 | `buildLwjgl` task |
| LWJGL:lwjgl-3.3.3 | Several (`libs/3.3.3/*.jar` + compileOnly) | — | Merge + copy excluded modules |
| LWJGL:lwjgl-3.4.1 | Several (`libs/3.4.1/*.jar` + jspecify) | — | Merge + copy excluded modules |

**Chapter sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:320-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L365)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

## Performance considerations

- **The R8 override is a necessary cost**: overriding the R8 bundled with AGP increases build-time complexity, but it is the only legitimate route for Kotlin 2.4 artifacts, and ignoring it causes build-time errors.
- **The ZIP/XZ/LZ4 compression chain**: `.tar.xz` is used in many places, such as the bundled JRE packages, LWJGL/JNA natives and mod packages, and decompression is expensive; therefore `filterJreAssets` trims by architecture and disables unnecessary ABIs, while `updateBuiltinJarSha1` skips repeated unpacking, and the two together reduce I/O pressure.
- **assets merge task**: the `doLast` of `mergeAssets` recursively traverses all version directories under `app_runtime/lwjgl` and `app_runtime/jna` and deletes directories; when adding a new LWNGL version the file name must match the convention of `libs/lwjgl-*-natives-release.aar`, otherwise the version will not be scanned.
- **`useLegacyPackaging = true`**: turning off the new ABI filters path reverts ABI selection to the old behaviour, so duplicate resources such as `libbytehook.so` must be handled explicitly in `packaging.jniLibs.pickFirsts`.
- **JUnit test dependencies**: `testImplementation("junit:junit:4.13.2")`; instrumented tests use `androidxTestRunner` and `androidxTestExtJunit`; mixing them up causes test runs to fail.

**Chapter sources**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [FCL/build.gradle.kts:120-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L120-L260)
- [FCL/build.gradle.kts:366-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L366-L373)

## Troubleshooting guide

| Symptom | Possible cause | Troubleshooting direction |
|---|---|---|
| The build reports that R8 cannot handle Kotlin 2.4 classes | The R8 bundled with AGP is used | Confirm that `buildscript { classpath("com.android.tools:r8:9.4.17") }` exists in the root `build.gradle.kts` |
| The LWJGL build raises `InvalidModuleDescriptorException` | `lwjgl.jar` is not prioritized | Check the coreJar ordering and the excluded module copy logic in the jar task |
| `NoSuchMethodError: java.time.*` at launch | Desugaring is not enabled | Confirm that `isCoreLibraryDesugaringEnabled = true` and that `desugar_jdk_libs` is declared |
| `module-info.class` conflict | Module descriptors overlap | Keep coreJar-first merging and let the excluded modules take the copy branch |
| The packaged APK is abnormally large | The LWJGL/JNA natives ABIs were not trimmed | Check `splits.abi` and the abi judgement in `mergeAssets.doLast` |
| `Terracotta`/`ZipFileSystem` cannot be found at build time | settings does not include them | Confirm `include(":Terracotta")`, `include(":ZipFileSystem")` and the LWJGL submodule names in `settings.gradle.kts` |
| Unit tests fail to run | The junit-test dependency is missing | Add `testImplementation("junit:junit:4.13.2")` |
| The version in version_map.json is not updated | `updateMap` was not executed | Run the Gradle `updateMap` task |

**Chapter sources**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [FCL/build.gradle.kts:366-400](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L366-L400)
- [LWJGL/3.3.3/build.gradle.kts:30-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L30-L110)
- [LWJGL/3.4.1/build.gradle.kts:30-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L30-L110)

## Conclusion

The tech stack of FoldCraftLauncher appears as a clear three-layer structure: the language layer (Java + Kotlin + JNI), the framework layer (the full AndroidX suite + AGP 8.13.2 + Kotlin 2.4.10 + KSP 2.3.12) and the business dependency layer (Gson/jsoup/lz4/xz/junrar/opennbt/nanohttpd/bytehook/chardet/jelf/constant-pool-scanner, etc.). Versions are centrally managed in `gradle/libs.versions.toml` and forced to be globally consistent through `alias(libs.plugins.*)` and `RepositoriesMode.FAIL_ON_PROJECT_REPOS`; the release metadata is generated automatically by `version_map.json` + the Gradle `updateMap` task.

Two points deserve the most attention: first, the R8 bundled with AGP must be overridden with `buildscript classpath("com.android.tools:r8:9.4.17")` to support Kotlin 2.4; second, the LWJGL dual-version merge strategy together with legacy packaging + manual ABI trimming of the JNI native libraries determines whether the final APK launches correctly without carrying extra ABIs.

[This section is a summary and does not analyze specific source files, so no chapter sources are attached]
