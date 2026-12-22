---
title: "Project Overview"
sidebar_label: "Project Overview"
---

# Project Overview

<cite>

**Files referenced in this document**
- [README.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [FCL/src/main/AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)
- [.github/workflows/build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [.github/workflows/release.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml)
- [docs/source-reading/01-fclcore-task-event-launch.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md)

</cite>

## Contents

1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Features and Positioning](#core-features-and-positioning)
4. [Target Platform and System Requirements](#target-platform-and-system-requirements)
5. [Key Terms Glossary](#key-terms-glossary)
6. [Open Source License and Contribution Channels](#open-source-license-and-contribution-channels)
7. [Navigation to Later Chapters](#navigation-to-later-chapters)

## Introduction

Fold Craft Launcher is a `Minecraft: Java Edition` launcher developed by FCL-Team for the Android platform. The project publicly states that its core value is "core functionality based on HMCL, using the Amethyst-Android backend", letting users install, manage and run multiple versions of Minecraft Java Edition games and mod loading environments on mobile devices.

It plays two roles at the same time:

- **User application**: provides version browsing, resource download, configuration management, UI, control layout and other launcher capabilities;
- **Android application container**: through the native layer working together with the JVM process, bridges resources such as LWJGL, rendering drivers, input events and the audio stack into the Android runtime.

This repository uses a Gradle multi-module organization, containing the Android application module, the LWJGL native library adaptation module, the Terracotta multiplayer module wrapper and the ZipFileSystem port module. The Gradle root project and its submodules share Kotlin, AGP, KSP and other plugin versions, and run build or release flows for multiple CPU ABIs in GitHub Actions.

**Section sources**
- [README.md:14-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L14-L30)
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [.github/workflows/build.yml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L20)

## Project Structure

The repository adopts a flat organization of "application module + auxiliary Gradle modules". The top level keeps only common Gradle plugin declarations, while the real application logic is concentrated in the `FCL` module. LWJGL, Terracotta and ZipFileSystem are introduced as independent Gradle modules, making them easy to maintain separately by version number or responsibility.

```mermaid
graph TB
    Root["Gradle root project<br/>Fold Craft Launcher"] --> Settings["settings.gradle.kts<br/>module list and repository sources"]
    Root --> Build["build.gradle.kts<br/>central R8 and plugin declarations"]
    Root --> Properties["gradle.properties<br/>Gradle JVM arguments and AndroidX options"]

    Root --> FCL["FCL<br/>Android application module"]
    Root --> LWJGL["LWJGL<br/>LWJGL 3.3.3 and 3.4.1 native code adaptation"]
    Root --> Terracotta["Terracotta<br/>EasyTier multiplayer JNI wrapper"]
    Root --> ZipFileSystem["ZipFileSystem<br/>OpenJDK zipfs port"]

    FCL --> ComPackage["com.mio package<br/>application entry point and business components"]
    FCL --> CorePackage["tungsten.fclcore<br/>task, event and launch core"]
    FCL --> LibraryPackage["tungsten.fclauncher<br/>FCLLibrary capabilities"]
    FCL --> JNI["jni<br/>C/C++, JNI interfaces and native libraries"]
    FCL --> Resources["assets / res<br/>resources and multiple languages"]
```

**Diagram sources**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

### Main Directory Meanings

| Path | Purpose |
|---|---|
| `FCL/src/main/java` | Kotlin and Java application sources, including packages such as `com.mio`, `org.tungsten.fcl` and `org.tungsten.fclcore` |
| `FCL/src/main/jni` | C/C++ sources, JNI headers and CMake build configuration, connecting Android, OpenGL/EGL, the virtual mouse, JRE launch and so on |
| `FCL/src/main/jreAssets` | Built-in multi-version JRE archive resources, filtered by architecture at build time |
| `FCL/src/main/assets` | Application resources such as controllers, game-related assets and legal information |
| `FCL/src/main/res` | Android resources, themes, layouts and multi-language resources |
| `FCL/libs` and `schema` | Dependency resources and Room database migration definitions |
| `LWJGL` | Versioned Android adaptation module for LWJGL 3.3.3 and 3.4.1 |
| `Terracotta` | JNI wrapper module for the Terracotta networking solution |
| `ZipFileSystem` | Port module of the OpenJDK `zipfs` `java.nio.file.spi.FileSystemProvider` |
| `docs` | Source reading documents and Weblate translation instructions |
| `.github/workflows` | GitHub Actions build, release and cleanup scripts |

**Section sources**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [README.md:90-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L90-L130)

## Core Features and Positioning

### Product Positioning

FCL is a Minecraft Java Edition launcher for the Android platform. Its public positioning can be summarized in three parts:

1. A core feature system ported from HMCL;
2. Uses Amethyst-Android (the Android fork of PojavLauncher) to implement JVM startup and the rendering backend;
3. A complete Java Edition experience for Android users, including mod loaders and all-version support.

This means users neither need to deploy a complex external Java development toolchain directly on Android, nor manually prepare a runtime environment for each game version; the launcher takes care of lifecycle orchestration, resource management and the key flows for interacting with the game process.

### Confirmed Core Features

Based on the public documentation and the build configuration, the following capabilities can be summarized:

| Category | Feature |
|---|---|
| Game versions | Full version support including Release, Classic, Snapshot and others |
| Mod ecosystem | Forge, NeoForge, LiteLoader, OptiFine, Fabric, Quilt, Cleanroom |
| Java environment | Built-in Java 8, Java 17, Java 21 and Java 25 runtimes, with support for importing custom Java |
| Input | Virtual mouse, custom key mapping, gamepad remapping |
| Control layout | Bidirectional conversion between FCL and ZalithLauncher2 control layouts |
| Graphics and shaders | VirGL, Zink, MG and other rendering backends with their corresponding shader solutions |
| Resource management | Dynamic management of mods, modpacks, resource packs, shaders and saves |
| Appearance | Theme customization and internationalization |
| Extension mechanism | Renderer pluginization and driver pluginization |

Among these, JVM startup is completed by the Amethyst-Android side capabilities cooperating with native JNI; FCL itself takes on more of the task orchestration, resource assembly, configuration and user interface responsibilities.

**Section sources**
- [README.md:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L20-L40)
- [README.md:41-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L41-L58)
- [FCL/src/main/AndroidManifest.xml:1-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L60)

### Technical Capability Overview

```mermaid
flowchart TD
    User["User"] --> App["Fold Craft Launcher application"]
    App --> Task["Task and event system"]
    App --> Version["Version and resource management"]
    App --> Config["Settings and internationalization"]
    App --> Control["Control layout and key mapping"]

    App --> Runtime["JVM runtime"]
    Runtime --> Game["Minecraft Java Edition"]

    Runtime --> Render["Rendering backend"]
    Render --> OpenGL["OpenGL context"]
    Input["Input devices"] --> Runtime
    Storage["Storage and network"] --> Version
    Network["Network services"] --> Version
```

This diagram helps readers understand the relationships between the application layer, the runtime, the rendering side and external resources; it is not a precise mapping of any specific line of implementation.

## Target Platform and System Requirements

### Android Platform Requirements

| Item | Value | Basis |
|---|---|---|
| Android minimum API | minSdk 26 | Gradle version catalog |
| Target API | targetSdk 34 | Gradle version catalog |
| Compile API | compileSdk 35 | Gradle version catalog |
| NDK version | 27.0.12077973 | FCL application module build script |
| AGP and KSP | AGP 8.13.2, KSP 2.3.12 | Gradle version catalog |
| JDK toolchain | JDK 17 | GitHub Actions workflow |
| Java source compatibility level | 17 | FCL application module build script |

GitHub Actions enables JDK 17 of the Temurin distribution on `ubuntu-latest`, and generates artifacts for architectures such as `all`, `arm`, `arm64`, `x86` and `x86_64`. Developers can locally use the Gradle Wrapper with `-Darch` to build different ABI variants.

### ABI and Binary Distribution

The application supports four ABIs:

- `armeabi-v7a`
- `arm64-v8a`
- `x86`
- `x86_64`

When `arch` is not `all`, Gradle enables ABI splitting, keeping only the native resources of the specified ABI and the corresponding JRE archive. The JRE filtering stage explicitly depends on the current `arch` property, so that artifacts are correctly recomputed when switching architectures.

### Android Permissions and App Characteristics

AndroidManifest declares the `game` category, landscape orientation, screen configuration change handling, external storage access, network, foreground services, notifications, sensor sampling, package installation and removal and other permissions. This means the application needs the following at runtime:

- Read and write long-term storage;
- Download and manage game resources;
- Coordinate long-running tasks in the foreground;
- Connect to the network and obtain network status;
- Take limited part in installation and uninstallation processes;
- Support high-precision sensor and audio capture requirements.

**Section sources**
- [gradle/libs.versions.toml:1-25](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L25)
- [FCL/build.gradle.kts:60-125](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L125)
- [FCL/build.gradle.kts:160-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L160-L220)
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [FCL/src/main/AndroidManifest.xml:1-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L60)

## Key Terms Glossary

| Term | Meaning |
|---|---|
| In-process JVM launch | The launcher and the game Java process share the same JVM instance instead of starting a separate JVM process through an external command. This approach allows tighter injection of class loading, debugging and memory monitoring capabilities, but it also means error boundaries and resource cleanup need more careful design |
| ABI | Application Binary Interface, the binary interface format of an application. FCL supports the four Android ABIs arm64-v8a, armeabi-v7a, x86 and x86_64 |
| LWJGL | Lightweight Java Game Library, the low-level Java graphics and input library used by Minecraft. This repository maintains native adaptation in the form of LWJGL 3.3.3 and 3.4.1 |
| RendererPlugin | Renderer plugin extension point, allowing new rendering backends to be plugged in without modifying the core flow of the main program |
| DriverPlugin | Driver plugin extension point, used to plug in device drivers such as Turnip or other native display backends |
| fclcore | Core capabilities ported from HMCL, including tasks, events, launch flow and basic abstractions |
| fclauncher | The external capability layer of FCLLibrary, carrying the bridge logic between the launcher and the Android host |
| com.mio | Application-level Java/Kotlin package namespace, carrying the application entry point, activities, data, cache and business components |
| FCL control layout | The touch and gamepad control layout semantics defined by Fold Craft Launcher on mobile |
| ZL2 control layout | The control layout semantics of ZalithLauncher2; FCL supports bidirectional conversion with it |

"In-process JVM launch" is not only a difference in launch method, it also directly affects exception capture, log output, the thread model and crash stack analysis. Combining `jre_launcher.c`, the JNI entry points and the hook layer, the launch flow needs to handle the Java lifecycle, native resources, the GL context and input forwarding at the same time.

**Section sources**
- [README.md:20-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L20-L58)
- [README.md:70-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L70-L90)
- [FCL/build.gradle.kts:130-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L130-L190)
- [docs/source-reading/01-fclcore-task-event-launch.md:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L30)

## Open Source License and Contribution Channels

### License

The project explicitly adopts the GPL-3.0 license in the README. GPL-3.0 requires derivative works to generally also be open sourced under the same license, so any redistribution should respect the obligations of source openness, copyright notices and license consistency.

### Community Channels

| Channel | Purpose |
|---|---|
| GitHub Issues and Pull Requests | Bug reports, feature discussion and code contributions |
| Discord | Community communication and update news |
| QQ groups | Usage and problem discussion for Chinese users |
| Weblate | Contribute translations directly on the web without local tools |
| GitHub Sponsors | Project sponsorship support |

### Automated Build and Release

GitHub Actions provides two main pipelines:

- **Build**: on commits to all branches, pull requests and workflow triggers, compile release or debug artifacts for multiple architectures and upload them as Artifacts. When the actor is the repository owner and it is not a PR scenario, the release signing task is used by default; otherwise a debug variant is generated.
- **Release**: after a tag is pushed, reuse the build results, extract the corresponding version notes from the CHANGELOG and publish the GitHub Release attachments.

CI environment variables include the keystore password, the Curse media key and the OAuth key. These configurations are injected by secrets or supplemented by `local.properties`, avoiding committing sensitive information to the repository.

**Section sources**
- [README.md:59-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L59-L90)
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [.github/workflows/release.yml:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml#L1-L38)

## Navigation to Later Chapters

This section is the entry point of the project overview; the following chapters expand on specific details from different angles:

| Later chapter | Focus |
|---|---|
| Technology stack and dependencies | Dependency relationships and licenses of Android SDK, NDK, Kotlin, Room, Jackson/Gson, OpenNBT, LWJGL, Terracotta, ZipFileSystem and others |
| Architecture overview | Layering between the application layer, `fclcore`, `fclauncher`, `com.mio`, JNI and the Amethyst-Android backend |
| Core modules | Task orchestration, event bus, launch flow, resource management, control layout, theme and internationalization |
| Data and integration | Version metadata, favorites, resource cache, database schema, external media and network service integration |
| Build and deployment | Gradle plugin version management, ABI splitting, JRE resource filtering, Checkstyle, signing and CI |
| Extension and maintenance | RendererPlugin, DriverPlugin, LWJGL adaptation, Terracotta, ZipFileSystem and test resources |

Before entering the next chapter, it is recommended to first clarify three levels:

1. **What**: what FCL is and what problem it solves;
2. **Where**: which module and package each responsibility lives in;
3. **How to continue**: whether developers should read the build first, or fclcore's tasks and events first.

If the goal is to quickly fix a bug, prioritize the task system and event bus documentation; if the goal is to add mod or version support, focus on resource parsing and the launch flow; if the goal is to extend graphics capabilities, start from RendererPlugin, DriverPlugin and the jni layer.