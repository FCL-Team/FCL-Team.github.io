---
title: "Project Structure and Module Division"
sidebar_label: "Project Structure and Module Division"
---

# Project Structure and Module Division

<cite>

**Files referenced in this document**
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [Terracotta/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts)
- [ZipFileSystem/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [LWJGL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts)
- [LWJGL/3.3.3/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts)
- [LWJGL/3.4.1/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts)
- [FCL/src/main/AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)

</cite>

## Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction

FoldCraftLauncher is a Gradle-based multi-module Android project. The top-level application is handled by the `FCL` module, while the remaining submodules take on native resource merging, network proxying and the ZIP file system implementation respectively. Gradle registers submodules centrally through `settings.gradle.kts` and manages library versions uniformly through `gradle/libs.versions.toml`. This document focuses on directory responsibilities, module division rules, dependency direction, the key build configuration in `FCL/build.gradle.kts` and an overview of the registration of the four Android component types.

## Project Structure

| Top-level directory | Responsibility | Main outputs |
|---|---|---|
| `FCL/` | Android application module; contains UI Activities, Services, Providers, native JNI, game runtime JRE assets, internationalization resources and the main manifest. | Installable APK, bundled JRE, LWJGL runtime packages, JNI libraries, app resources. |
| `LWJGL/` | Multi-version LWJGL compilation units; merges the official LWJGL module Jars and copies the excluded modules, outputting to `FCL/src/main/assets/app_runtime/lwjgl/<version>`. | The artifacts of the two subtasks `lwjgl-3.3.3` and `lwjgl-3.4.1`. |
| `Terracotta/` | Android library module providing Terracotta-related Android APIs and the corresponding platform native libraries. | AAR library containing the `net.burningtnt.terracotta` namespace and JNI native libraries. |
| `ZipFileSystem/` | Android library module implementing ZIP access through `java.nio.file.spi.FileSystemProvider`. | AAR library exposing the `com.sun.nio.zipfs` classes and the `META-INF/services/java.nio.file.spi.FileSystemProvider` service provider. |
| `config/checkstyle/` | Directory holding the Checkstyle rule configuration files. | Checkstyle validation rules and check constraints. |
| `docs/source-reading/` | A collection of source-reading documents explaining how the FCL, fclcore, UI, controller and third-party class sources are organized. | Markdown source-reading documents. |
| `gradle/wrapper/` | Gradle Wrapper configuration. | Pinned-version Gradle download and distribution configuration. |
| `scripts/fetch-jna.sh` | JNA-related script. | A script that helps generate or fetch JNA resources. |
| `.github/` | GitHub Actions, issue templates and related scripts. | CI workflows, templates and helper scripts. |
| `.dsh-meow/sessions/` | Meow tool session state data. | JSON session files. |

```mermaid
graph TB
    Root["Root project<br/>Fold Craft Launcher"] --> FCL["FCL<br/>Android application module"]
    Root --> Terracotta["Terracotta<br/>Android library"]
    Root --> ZipFileSystem["ZipFileSystem<br/>Android library"]
    Root --> LWJGL["LWJGL<br/>Java aggregation task"]

    LWJGL --> Lwjgl333["lwjgl-3.3.3"]
    LWJGL --> Lwjgl341["lwjgl-3.4.1"]

    Lwjgl333 --> Assets["assets/app_runtime/lwjgl/3.3.3"]
    Lwjgl341 --> Assets2["assets/app_runtime/lwjgl/3.4.1"]

    FCL --> Assets
    FCL --> Jni["jniLibs<br/>arm64-v8a armeabi-v7a x86 x86_64"]
    FCL --> Res["res and assets"]
```

**Diagram sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

**Chapter sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

## Core Components

`settings.gradle.kts` is the module registration center. It declares the plugin repositories, enables the foojay Toolchain resolver, and brings in four first-level submodules through `include(...)`: `:FCL`, `:Terracotta`, `:ZipFileSystem` and `:LWJGL`. It then registers two LWJGL version modules whose names begin with digits:

- `:LWJGL:lwjgl-3.3.3`
- `:LWJGL:lwjgl-3.4.1`

Because Gradle module identifiers may not start with a bare digit, and IntelliJ IDEA and Android Studio resolve digit-prefixed modules poorly, a legal string project name is used together with `project(...).projectDir` to redirect to the actual directory. The comment explicitly records this compatibility motivation: the version number is still kept in the on-disk directories `LWJGL/3.3.3` and `LWJGL/3.4.1`, but the module names keep a letter prefix.

`LWJGL/build.gradle.kts` defines only the Java plugin and one task named `buildLwjgl`; that task depends on the JAR archives produced by each of the two version modules. Each version module uses its own local Jar set under `libs/<version>` and outputs the merged LWJGL class package to `FCL/src/main/assets/app_runtime/lwjgl/<version>`.

**Chapter sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

## Architecture Overview

Functionally, `FCL` is the final assembly point. Terracotta and ZipFileSystem are depended on as libraries; the LWJGL versions do not take part in the APK dependency tree directly, but act as build-time tasks that write LWJGL classes and binary assets into the resource directory of `FCL`. `FCL` also builds the JNI layer through CMake and starts the JVM and the game flow at runtime.

```mermaid
graph LR
    User["User and app entry point"] --> SplashActivity["SplashActivity"]
    SplashActivity --> MainActivity["MainActivity"]
    MainActivity --> ControllerActivity["ControllerActivity / ControllersActivity"]
    MainActivity --> ShellActivity["ShellActivity"]
    MainActivity --> WebActivity["WebActivity"]
    ControllerActivity --> JVMActivity["JVMActivity"]
    JVMActivity --> DownloadService["DownloadService / ProcessService"]
    JVMActivity --> GameService["GameService"]
    JVMActivity --> VpnService["Terracotta VPN Service"]
    FileBrowserActivity["FileBrowserActivity"] --> FolderProvider["FolderProvider"]
    CrashActivity["CrashReportActivity / JVMCrashActivity"] --> Provider["FileProvider"]
    VpnService --> Terracotta["Terracotta library"]
    FileSystemAccess["ZIP file system access"] --> ZipFS["ZipFileSystem library"]
    GraphicsRuntime["Graphics and audio runtime"] --> Lwjgl333["LWJGL 3.3.3 resources"]
    GraphicsRuntime --> Lwjgl341["LWJGL 3.4.1 resources"]
```

**Diagram sources**
- [FCL/src/main/AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)
- [LWJGL/3.3.3/build.gradle.kts:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L60-L110)
- [LWJGL/3.4.1/build.gradle.kts:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L60-L110)

## Detailed Component Analysis

### Responsibility Matrix of First-Level Submodules

| Submodule | Gradle identity | Type | Namespace | Minimum system version | Build-time or runtime role |
|---|---|---|---|---|---|
| `:FCL` | `:FCL` | Android application | `com.tungsten.fcl` | `minSdk` provided by `libs.versions.toml` | Main app, UI, download process, VPN service, JVM runtime entry point, JNI and resource aggregation. |
| `:Terracotta` | `:Terracotta` | Android library | `net.burningtnt.terracotta` | `minSdk` provided by the shared version catalog | Exports Android APIs and native libraries for the VPN and network connection logic. |
| `:ZipFileSystem` | `:ZipFileSystem` | Android library | `com.sun.nio.zipfs` | `minSdk` provided by the shared version catalog | Registers `java.nio.file.spi.FileSystemProvider`, supporting ZIP/JAR virtual file systems. |
| `:LWJGL:lwjgl-3.3.3` | `:LWJGL:lwjgl-3.3.3` | Java task wrapper | No Android namespace | Not applicable | Merges and copies the LWJGL 3.3.3 modules, outputting to `assets/app_runtime/lwjgl/3.3.3`. |
| `:LWJGL:lwjgl-3.4.1` | `:LWJGL:lwjgl-3.4.1` | Java task wrapper | No Android namespace | Not applicable | Merges and copies the LWJGL 3.4.1 modules, outputting to `assets/app_runtime/lwjgl/3.4.1`. |

```mermaid
flowchart TD
    Settings["settings.gradle.kts registers modules"] --> App[":FCL"]
    Settings --> LibraryA[":Terracotta"]
    Settings --> LibraryB[":ZipFileSystem"]
    Settings --> LwjglRoot[":LWJGL"]
    LwjglRoot --> VersionA[":LWJGL:lwjgl-3.3.3"]
    LwjglRoot --> VersionB[":LWJGL:lwjgl-3.4.1"]

    VersionA --> ArtifactsA["assets/app_runtime/lwjgl/3.3.3"]
    VersionB --> ArtifactsB["assets/app_runtime/lwjgl/3.4.1"]

    ArtifactsA --> App
    ArtifactsB --> App
```

**Diagram sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/3.3.3/build.gradle.kts:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L60-L110)
- [LWJGL/3.4.1/build.gradle.kts:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L60-L110)

**Chapter sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [Terracotta/build.gradle.kts:1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [ZipFileSystem/build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

### LWJGL Numeric-Name Module Redirection Mechanism

`LWJGL/3.3.3/build.gradle.kts` and `LWJGL/3.4.1/build.gradle.kts` behave almost identically; the differences mainly concern the Java compilation version and the handling of `jsr305`/`jspecify`:

- `3.3.3` uses the Java 8 toolchain and reads the precompiled Jars under `../compileOnly` as `compileOnly`, avoiding packaging non-runtime annotations into the release package.
- `3.4.1` uses the Java 17 toolchain and additionally introduces `jspecify` as the JSR-305 replacement dependency required by LWJGL 3.4.1.

Both modules:

1. Create the resolvable `lwjglModules` configuration.
2. List the "excluded modules" that should not take part in class merging.
3. Read `lwjgl.jar` first, then merge the classes of the other modules in an ordered way.
4. Set `isPreserveFileTimestamps = false` and `isReproducibleFileOrder = true` to make artifacts more stable.
5. In `doLast`, copy the excluded modules and write the `version` timestamp.
6. Point the output destination at `FCL/src/main/assets/app_runtime/lwjgl/<version>`.

```mermaid
sequenceDiagram
    participant Build as "Gradle buildLwjgl"
    participant Module333 as "lwjgl-3.3.3 task"
    participant Module341 as "lwjgl-3.4.1 task"
    participant AssetDir as "FCL assets/app_runtime/lwjgl"

    Build->>Module333: run the jar task
    Module333->>AssetDir: output the lwjgl-3.3.3 merged modules and excluded modules
    Build->>Module341: run the jar task
    Module341->>AssetDir: output the lwjgl-3.4.1 merged modules and excluded modules
    AssetDir-->>Build: build complete, FCL can load the corresponding version at runtime
```

**Diagram sources**
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

**Chapter sources**
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

### Key FCL Build Settings

`FCL/build.gradle.kts` defines the core build behavior of the app, including the namespace, SDK versions, NDK version, ABI splitting, JRE asset filtering, the built-in JAR SHA1 update task and Checkstyle checks.

#### Key Versions and Namespaces

| Setting | Value source | Purpose |
|---|---|---|
| `namespace` | Hardcoded to `com.tungsten.fcl` | Library/app namespace kept consistent with `applicationId`. |
| `compileSdk` | `libs.versions.compileSdk`, currently `35` | Controls which Android APIs are available at compile time. |
| `minSdk` | `libs.versions.minSdk`, currently `26` | The minimum supported system version. |
| `targetSdk` | `libs.versions.targetSdk`, currently `34` | The target system version and the reference for permission prompt behavior. |
| `ndkVersion` | Hardcoded to `27.0.12077973` | Specifies the NDK version used by the external native build. |
| `signingConfigs.FCLKey` | References `../key-store.jks` | Signing configuration shared by Release and Debug. |
| `signingConfigs.FCLDebugKey` | References `../debug-key.jks` | Signing for the debug-only test variant. |

#### ABI Splitting

`splits.abi` decides whether to split ABIs according to the `-Darch` system property. The default `all` performs no splitting; when `arm`, `arm64`, `x86` or `x86_64` is specified, only the corresponding ABI list is included. Note that this uses the AGP `splits` API, clearing the default combination with `reset()` and then selecting precisely with conditional `include(...)` calls.

#### filterJreAssets

`filterJreAssets` is a custom Sync task that filters the JRE archives in `src/main/jreAssets` by target architecture:

- The input explicitly declares the `arch` property, preventing the task from being wrongly considered up to date when the architecture changes.
- By default, all assets are copied.
- When `arch != all`, every `bin-*` archive other than `bin-<arch>.tar.xz` is excluded.

This task is an important step for trimming JRE resources on demand.

#### updateBuiltinJarSha1

`updateBuiltinJarSha1` is a simple Task that generates a `.sha1` file of the same name for the built-in JARs under `assets/game`:

- Scan `MioLibPatcher.jar` and `MioLaunchWrapper.jar`.
- Compute the lowercase hexadecimal hash using SHA-1.
- If the existing `.sha1` content differs from the current hash, rewrite the file.
- The task declares no Gradle input and output directories, which avoids implicit dependency errors triggered by lint consumers.

#### Checkstyle

`FCL/build.gradle.kts` enables the standard `checkstyle` plugin and points it at `config/checkstyle/checkstyle.xml` in the root directory. Because AGP does not provide a Java SourceSetContainer, the build script manually registers a `checkstyle` verification task that scans only the Java files under `src/main/java`, with both the maximum error count and the maximum warning count set to `0`, so any code that violates the rules fails the build.

```mermaid
flowchart TD
    Start(["FCL build starts"]) --> ReadProperties["Read local.properties and environment variables"]
    ReadProperties --> Ndk["Configure ndkVersion and externalNativeBuild"]
    Ndk --> Sdk["Read compileSdk/minSdk/targetSdk"]
    Sdk --> Sign["Configure the signing scheme and v2/v3 signing"]
    Sign --> Split{"Is -Darch all"}
    Split -->|"Yes"| PackAll["Package all ABIs"]
    Split -->|"No"| PickAbi["Select armeabi-v7a/arm64-v8a/x86/x86_64 by arch"]
    PackAll --> FilterJre["filterJreAssets filters the JRE"]
    PickAbi --> FilterJre
    FilterJre --> Sha1["updateBuiltinJarSha1 updates the built-in JAR checksums"]
    Sha1 --> Verify["checkstyle verifies the Java sources"]
    Verify --> End(["Build ends"])
```

**Diagram sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

**Chapter sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

### Package Name and Namespace Conventions

The project uses the following naming conventions in code and in Gradle:

| Package or namespace | Location | Purpose |
|---|---|---|
| `com.tungsten.fcl` | `FCL/build.gradle.kts` and `AndroidManifest.xml` | The app namespace and the root package of the app body. |
| `com.mio` | `FCL/src/main/java/com/mio` | Data, cache and service classes of the Mio framework. |
| `com.oracle.dalvik` | Native and JVM bridge directories | Special compatibility implementations for Dalvik and ART environments. |
| `org.lwjgl` | `LWJGL/3.3.3/src/main/java/org/lwjgl` and `LWJGL/3.4.1/src/main/java/org/lwjgl` | The GLFW, OpenGL, SDL and other binding layers of LWJGL. |
| `net.burningtnt.terracotta` | `Terracotta/build.gradle.kts` and `Terracotta/src/main/java` | The namespace of the Terracotta Android API library. |
| `com.sun.nio.zipfs` | `ZipFileSystem/build.gradle.kts` | The path access layer that the ZIP file system exposes to Java NIO through the SPI mechanism. |

These package names not only appear in the source tree, they also determine visibility ranges between modules and Android resource isolation behavior. `Terracotta` and `ZipFileSystem` use their own Android library namespaces to avoid class name conflicts with the host app.

**Chapter sources**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [Terracotta/build.gradle.kts:1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [ZipFileSystem/build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [LWJGL/3.3.3/build.gradle.kts:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L20)
- [LWJGL/3.4.1/build.gradle.kts:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L20)

### AndroidManifest.xml Component Overview

`FCL/src/main/AndroidManifest.xml` defines the app permissions, the global `Application` attributes and the four types of Android components.

| Component type | Registered component | Description |
|---|---|---|
| Activity | `SplashActivity` | The app entry point, listening for `MAIN` + `LAUNCHER`, locked to landscape. |
| Activity | `MainActivity` | The main UI activity. |
| Activity | `WebActivity` | The web display UI. |
| Activity | `ControllerActivity` | The controller configuration UI. |
| Activity alias | `ImportActivity` | An alias that receives import requests for `zip`, `.mrpack`, `.7z` and similar files and forwards them to `SplashActivity`. |
| Activity | `ShellActivity` | A portrait, terminal-style interactive UI. |
| Activity | `JVMActivity` | The core activity that starts the JVM and the game's main process. |
| Activity | `JVMCrashActivity` | Displays crash information in a separate `crash` process. |
| Activity | `com.tungsten.fcllibrary.browser.FileBrowserActivity` | The file browser UI from `FCLLibrary`. |
| Activity | `com.tungsten.fcllibrary.crash.CrashReportActivity` | The crash report UI from `FCLLibrary`. |
| Service | `com.tungsten.fclcore.download.ProcessService` | A background download/processing service running in the `:jvm` process. |
| Service | `com.mio.download.DownloadService` | The download service of the Mio framework. |
| Service | `com.mio.service.GameService` | A long-lived task service that keeps a foreground service alive during the game. |
| Service | `.terracotta.TerracottaVPNService` | A VPN service with the `BIND_VPN_SERVICE` permission. |
| Provider | `.scoped.FolderProvider` | A public Document Provider whose authority is determined by `${applicationId}.document.provider`. |
| Provider | `androidx.core.content.FileProvider` | A regular URI sharing Provider whose authority is determined by `${applicationId}.provider`. |
| Provider | `com.tungsten.fcllibrary.crash.CrashReporterInitProvider` | The crash reporting initialization Provider. |

```mermaid
classDiagram
    class App {
        +"com.tungsten.fcl"
        +"splash, main, web, controller, shell, jvm and other activities"
        +"download and game background services"
        +"VPN service"
        +"DocumentProvider and FileProvider"
    }

    class LoginAndImport {
        +"ImportActivity alias"
        +"VIEW file/content"
        +"accepts zip and compressed formats"
    }

    class GameRuntime {
        +"JVMActivity"
        +"ProcessService"
        :"JVM and NDK resources"
        : "LWJGL 3.3.3 or 3.4.1"
    }

    class NetworkProxy {
        :"TerracottaVPNService"
        : "Terracotta library"
    }

    class FileAccess {
        :"FolderProvider"
        :"FileProvider"
        :"ZipFileSystem support"
    }

    App --> LoginAndImport
    App --> GameRuntime
    App --> NetworkProxy
    App --> FileAccess
```

**Diagram sources**
- [FCL/src/main/AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

**Chapter sources**
- [FCL/src/main/AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

### Simplified Diagram of Inter-Module Call Relationships

Combining `settings.gradle.kts`, the `LWJGL/*` build scripts and `FCL/build.gradle.kts`, the module dependencies can be simplified to:

```mermaid
graph LR
    FCL["FCL<br/>com.tungsten.fcl"] -->|obtains resources indirectly| Lwjgl333["lwjgl-3.3.3<br/>assets output"]
    FCL -->|obtains resources indirectly| Lwjgl341["lwjgl-3.4.1<br/>assets output"]
    FCL -->|runtime dependency| Terracotta["Terracotta<br/>net.burningtnt.terracotta"]
    FCL -->|runtime dependency| ZipFS["ZipFileSystem<br/>com.sun.nio.zipfs"]
    Lwjgl333 --> Runtime["app_runtime/lwjgl/3.3.3"]
    Lwjgl341 --> Runtime2["app_runtime/lwjgl/3.4.1"]
```

This relationship emphasizes two points:

1. `Terracotta` and `ZipFileSystem` are real Android library modules.
2. `:LWJGL:lwjgl-3.3.3` and `:LWJGL:lwjgl-3.4.1` are resource assembly points that inject runtimes into `FCL`'s `assets/app_runtime/lwjgl` through build-time tasks, rather than typical Gradle Jar dependencies.

**Diagram sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

## Dependency Analysis

| Direction | Dependent | Dependency | Nature of the dependency |
|---|---|---|---|
| FCL → Terracotta | `FCL` | `Terracotta` | Android library reference, using the `net.burningtnt.terracotta` API and JNI. |
| FCL → ZipFileSystem | `FCL` | `ZipFileSystem` | Android library reference, using `com.sun.nio.zipfs.FileSystemProvider`. |
| FCL → LWJGL 3.3.3 | `FCL` build artifacts | `:LWJGL:lwjgl-3.3.3` | Build-time resource output written to `assets/app_runtime/lwjgl/3.3.3`. |
| FCL → LWJGL 3.4.1 | `FCL` build artifacts | `:LWJGL:lwjgl-3.4.1` | Build-time resource output written to `assets/app_runtime/lwjgl/3.4.1`. |
| LWJGL submodules → FCL | `:LWJGL:lwjgl-3.3.3`, `:LWJGL:lwjgl-3.4.1` | `FCL/src/main/assets` | A reverse write path, a convention-based build-time output. |

`gradle/libs.versions.toml` centrally manages the versions of AndroidX, serialization, Room, Gson, Commons IO, ByteHook, JSoup and other dependencies; the root `build.gradle.kts` overrides the R8 version through `buildscript classpath` to solve compatibility problems between the AGP-bundled compiler and newer Kotlin versions. `gradle.properties` enables `android.useAndroidX=true` and `android.nonTransitiveRClass=true`, which helps reduce resource size and lower the risk of R class bloat.

**Chapter sources**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

## Performance Considerations

From a module division perspective, this project already makes several design choices that benefit the build and runtime experience:

- **Modular isolation**: Terracotta and ZipFileSystem are published as separate Android libraries, avoiding exposure of native code, resources and services across the wrong package boundary.
- **Build-time LWJGL merging**: several LWJGL modules are merged once with a fixed output path, avoiding repeated unpacking or scanning at every run.
- **JRE asset trimming**: `filterJreAssets` keeps only the JRE archives needed by the target architecture, reducing the size of useless runtimes in the APK.
- **ABI splitting**: `-Darch` controls the ABI grouping, which suits quickly producing single-architecture install packages and reducing per-package size.
- **R8 version override**: the root build script explicitly upgrades R8, which reduces D8/R8 parsing failures caused by newer Kotlin bytecode.
- **Non-transitive R classes**: enabling `android.nonTransitiveRClass` lowers the resource indexing pressure of a large project.

Risk points to watch: `filterJreAssets` must always run before switching the ABI build, otherwise JRE packages of the previous architecture may remain; `updateBuiltinJarSha1` recomputes hashes every time because it declares no outputs, but the benefit is that it avoids implicit dependency problems when lint consumes the task. Checkstyle is configured with zero errors and zero warnings, which helps keep the Java code style consistent when merging sources.

[This section is a collection of general recommendations and requires no analysis of specific source files]

## Troubleshooting Guide

| Symptom | Possible cause | Where to look |
|---|---|---|
| Module dependencies cannot be resolved in IntelliJ or Android Studio | LWJGL submodules start with digits | Confirm that the legal module names `:LWJGL:lwjgl-3.3.3` and `:LWJGL:lwjgl-3.4.1` are used, and check that `project(...).projectDir` maps correctly to `LWJGL/3.3.3` and `LWJGL/3.4.1`. |
| JRE packages of other architectures remain after switching to arm64 | `filterJreAssets` did not detect the architecture change | Check whether `-Darch=arm64` was passed, and make sure the task inputs include the `arch` property. |
| Built-in JARs are not reused correctly | At runtime the `*.sha1` differs from the actual JAR | Run `updateBuiltinJarSha1` and confirm that `assets/game/MioLibPatcher.jar.sha1` and `MioLaunchWrapper.jar.sha1` have been updated. |
| A Java code commit breaks the CI build | Checkstyle is configured with zero errors and zero warnings | Check whether `config/checkstyle/checkstyle.xml` and `FCL/src/main/java` comply with the rules. |
| NDK header or symbol resolution fails | `ndkVersion` does not match the CMake environment | Verify that `27.0.12077973` matches the local NDK installation. |
| META-INF conflicts appear after LWJGL merging | The module merge order or the excluded modules are out of sync | Check whether the `excludedModules` and `lwjglModules` configuration in `LWJGL/*/build.gradle.kts` is complete. |

**Chapter sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

## Conclusion

The project structure of FoldCraftLauncher clearly separates the application layer, the library layer and the build-time resource layer: `FCL` is the final assembled app, `Terracotta` and `ZipFileSystem` provide standalone library capabilities, and `LWJGL` writes the class packages needed at runtime into the asset directory of `FCL` in the form of two versioned Java tasks. The four module registrations in `settings.gradle.kts` plus the numeric-name redirection of LWJGL preserve the historical directory version semantics while keeping the modules recognizable in IDEs. The `namespace`, SDK/NDK versions, ABI splitting, JRE filtering, SHA1 updating and Checkstyle in `FCL/build.gradle.kts` together form a reproducible, verifiable and extensible build baseline. The component layout in AndroidManifest around Splash, import, controller, Shell, JVM, the VPN service and the two Providers reflects the typical responsibility division of a mobile game launcher: startup, loading, network proxying, file access and crash fallback.

[This section is summary content and requires no analysis of specific source files]