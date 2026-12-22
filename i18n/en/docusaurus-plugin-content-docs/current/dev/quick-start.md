---
title: "Quick Start"
sidebar_label: "Quick Start"
---

# Quick Start

<cite>

**Files referenced in this document**   
- [README.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [gradle/wrapper/gradle-wrapper.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [FCL/src/main/AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)
- [.github/workflows/build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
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

FoldCraft Launcher (FCL for short) is a launcher that runs Minecraft: Java Edition on Android. It is built on the core functionality of HMCL and uses the Amethyst-Android backend (the Android branch of PojavLauncher). It supports all Minecraft versions, mod loaders such as Forge/NeoForge/LiteLoader/OptiFine/Fabric/Quilt/Cleanroom, bundles multiple Java runtimes (Java 8 / 17 / 21 / 25), and provides a virtual mouse, custom key mapping, shader support and dynamic resource management.

For developers cloning the source for the first time, the goal of "Quick Start" is to finish the following **within 10 minutes**: install the prerequisites → clone and open the project → write `local.properties` → run one Debug build and install it on a device. This document is organized around those goals.

## Project structure

The repository is organized as a Gradle multi-module build. The top-level `build.gradle.kts` only registers plugins and overrides the R8 version; the actual Android application logic lives in the `FCL` submodule, alongside several auxiliary modules.

```mermaid
graph TB
    subgraph "Root project"
        Root["build.gradle.kts<br/>Aggregate configuration + R8 override"]
        Wrapper["gradle/wrapper/gradle-wrapper.properties<br/>Gradle 8.14.4"]
        Versions["gradle/libs.versions.toml<br/>Centralized version numbers"]
        Props["gradle.properties<br/>JVM arguments + AndroidX"]
    end

    subgraph "Submodules"
        FCL["FCL<br/>Main app (com.tungsten.fcl)"]
        Terracotta["Terracotta<br/>JNI wrapper for the multiplayer solution"]
        ZipFS["ZipFileSystem<br/>OpenJDK zipfs port"]
        LWJGL["LWJGL<br/>Two adaptations: 3.3.3 / 3.4.1"]
    end

    subgraph "External resources"
        CI[".github/workflows/build.yml<br/>CI signing key injection"]
        Docs["docs/source-reading/*<br/>Source reading documents"]
    end

    Root --> FCL
    Root --> Terracotta
    Root --> ZipFS
    Root --> LWJGL
    Wrapper --> Root
    Versions --> Root
    Props --> Root
    CI --> Root
    Docs --> Root
```

**Diagram sources**  
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

The submodules are declared in `settings.gradle.kts`. Because the `LWJGL` directory name starts with a digit, the IDE cannot resolve its module dependencies correctly, so a legal name is used together with a `projectDir` redirect.

**Chapter sources**  
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [README.md:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L1-L40)

## Core components

This section focuses on the key configuration points that are directly related to building and the first run.

| Configuration item | Location | Purpose |
|---|---|---|
| AGP | [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20) | Android Gradle Plugin 8.13.2, sets the compile SDK, min/targetSdk and so on |
| Kotlin | [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20) | Kotlin 2.4.10; must match the R8 version above |
| NDK | [FCL/build.gradle.kts:170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L170) | NDK 27.0.12077973, CMake native code compilation |
| Gradle Wrapper | [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8) | Gradle 8.14.4, downloaded automatically |
| JVM arguments | [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22) | `-Xmx2048m -Dfile.encoding=UTF-8` |
| Package name | [FCL/build.gradle.kts:30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L30), [FCL/src/main/AndroidManifest.xml:55](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L55) | `com.tungsten.fcl` |
| ABI split | [FCL/build.gradle.kts:148-165](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L165) | Filtered by `-Darch` or by `arch` in `local.properties` |
| Signing | [FCL/build.gradle.kts:38-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L38-L70) | `key-store.jks` (release), `debug-key.jks` (debug) |
| API Key | [FCL/build.gradle.kts:44-46](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L44-L46) | Curse/OAuth API Key, injected as `resValue` |

**Chapter sources**  
- [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20)
- [FCL/build.gradle.kts:30-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L30-L170)
- [FCL/src/main/AndroidManifest.xml:55-65](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L55-L65)

## Architecture overview

From the perspective of build artifacts, the project architecture of FCL is as follows:

```mermaid
graph LR
    A["Developer machine<br/>Android Studio / JDK / NDK"] --> B["Gradle 8.14.4<br/>Downloaded automatically by the Wrapper"]
    B --> C["AGP 8.13.2"]
    C --> D["Kotlin 2.4.10"]
    C --> E["R8 9.4.17<br/>Overrides the AGP-bundled version"]
    C --> F["NDK 27.0.12077973<br/>CMake"]
    C --> G["AAPT2 / desugar_jdk_libs"]
    F --> H["native/*.so"]
    D --> I["com.tungsten.fcl<br/>Main APK"]
    E --> I
    G --> I
    H --> I
    I --> J["Device installation and run"]
```

**Diagram sources**  
- [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20)
- [build.gradle.kts:8-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L8-L16)
- [FCL/build.gradle.kts:140-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L140-L170)

## Detailed component analysis

### Environment setup: prerequisites

Before cloning the source, make sure the following components are available locally. They determine whether Gradle dependencies can be resolved, AGP can be invoked and the native layer can be compiled.

| Required component | Requirement | Notes |
|---|---|---|
| Android Studio | Latest stable release (includes AGP 8.13.2) | Provides IDE integration and the SDK/NDK management panel |
| JDK | 17+ | `compileOptions.sourceCompatibility` and `targetCompatibility` are both Java 17 |
| Gradle Wrapper | Bundled with the repository | Gradle 8.14.4, downloaded automatically by `gradle/wrapper` |
| NDK | 27.0.12077973 | Must match `ndkVersion` exactly, used for `jni/CMakeLists.txt` |
| SDK build-tools / platform | compileSdk = 35 | Defined in `libs.versions.toml` |
| Git | — | Used to clone the source |

> Tip: the NDK can be installed through Android Studio's SDK Manager → SDK Tools by checking `NDK (Side by side)` and selecting `27.0.12077973`.

**Chapter sources**  
- [gradle/libs.versions.toml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L20)
- [FCL/build.gradle.kts:148-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L170)
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)

### Getting the source and opening the project

1. **Clone the source**
   ```bash
   git clone https://github.com/FCL-Team/FoldCraftLauncher.git
   cd FoldCraftLauncher
   ```

2. **Open the project in Android Studio**
   - Open Android Studio → `File → Open` → select the repository root (the directory that contains `settings.gradle.kts`).
   - The IDE recognizes the Gradle project automatically and starts syncing. At this point, if `local.properties` does not exist, the build fails (see the next section).

3. **After the sync completes**, confirm that `External Libraries` can resolve the `com.android.application` plugin (AGP 8.13.2) as well as Kotlin 2.4.10.

### local.properties configuration and keystore

`local.properties` holds private information configured by the developer on the **local machine**. It is never committed to Git (it is already ignored by `.gitignore`). It plays two roles in the build:

#### (1) Locating the SDK and NDK

`FCL/build.gradle.kts` reads properties from `${rootDir}/local.properties` (if it exists), but it **does not use those values directly**. What actually determines the build behavior is:
- the `-Darch` passed on the command line (takes priority);
- only then the `arch` in `local.properties` (default `all`); when it is `arm64`, the system property is set to `arm64`.

Therefore, so that CMake can find the NDK, you must make sure `ndk.dir` points at the installed NDK, or simply let AGP resolve it automatically from the path managed by the SDK Manager; likewise, pointing `sdk.dir` at the Android SDK installation directory is enough for Gradle to locate the platform.

Typical contents of `local.properties`:
- `sdk.dir` → Android SDK path
- `ndk.dir` → NDK 27.0.12077973 path (for example `.../ndk/27.0.12077973`)

#### (2) Keystore and password

The signing passwords are read in this order: **the `FCL_KEYSTORE_PASSWORD` environment variable takes priority, falling back to `pwd` in `local.properties`**. The password is used for two signing configurations:
- `FCLKey` → uses `../key-store.jks`, alias `FCL-Key`;
- `FCLDebugKey` → uses `../debug-key.jks`, alias `FCL-API`, password fixed to `FCL-Debug`.

Note: both the `release` and `debug` variants are bound to `FCLKey`, while the test-only `fordebug` variant is bound to `FCLDebugKey`. In addition, all signing configurations enable v2 + v3 (v1 is disabled).

Besides the password, `local.properties` can also provide:
- `curse.api.key` → corresponds to the CI variable `CURSE_API_KEY`;
- `oauth.api.key` → corresponds to the CI variable `OAUTH_API_KEY`;
- `arch=arm64` → packages only `arm64-v8a`, significantly reducing the APK size.

The API Keys are injected as `resValue` (`curse_api_key`, `oauth_api_key`) and take effect in every variant.

```mermaid
flowchart TD
    Start(["Read local.properties"]) --> HasFile{"Does the file exist?"}
    HasFile -->|No| Empty["properties is empty"]
    HasFile -->|Yes| Load["Properties.load()"]
    Load --> ReadPwd["Read pwd"]
    Load --> ReadCurse["Read curse.api.key"]
    Load --> ReadOAuth["Read oauth.api.key"]
    Load --> ReadArch["Read arch (default all)"]
    ReadArch --> ArchCheck{"arch == arm64 ?"}
    ArchCheck -->|Yes| SetProp["System.setProperty('arch','arm64')"]
    ArchCheck -->|No| Skip["Keep the default all"]
    SetProp --> Done(["Available at build time"])
    Skip --> Done
    ReadPwd --> EnvCheck{"Does the FCL_KEYSTORE_PASSWORD environment variable exist?"}
    EnvCheck -->|Yes| UseEnv["Use the environment variable password"]
    EnvCheck -->|No| UseLocal["Use local.properties.pwd"]
    UseEnv --> Done
    UseLocal --> Done
```

**Diagram sources**  
- [FCL/build.gradle.kts:32-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L32-L70)

**Chapter sources**  
- [FCL/build.gradle.kts:32-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L32-L70)
- [.github/workflows/build.yml:23](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L23)
- [docs/source-reading/12-build-manifest-jni-res.md:7](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L7)

### Common build commands

All commands are executed in the **repository root** (the Gradle Wrapper guarantees environment consistency).

| Scenario | Command | Notes |
|---|---|---|
| Clean cache | `./gradlew clean` | Deletes `app/build` |
| Debug, all ABIs | `./gradlew :FCL:assembleDebug` | Packages every ABI |
| Debug, specific ABI | `./gradlew :FCL:assembleDebug -Parch=arm64-v8a` | The parameter that actually takes effect is `-Darch=arm64`, see below |
| Release, all ABIs | `./gradlew :FCL:assembleRelease` | Requires `FCL_KEYSTORE_PASSWORD` or `local.properties.pwd` |
| Release after specifying an ABI | `./gradlew :FCL:assembleRelease -Darch=arm64-v8a` | ABI slice |
| Format check only | `./gradlew :FCL:checkstyle` | The Checkstyle rules are in `config/checkstyle/checkstyle.xml` |

> About ABIs: `splits` reads `System.getProperty("arch", "all")`. `local.properties.arch` only takes effect when `-Darch` is not passed on the command line, and it only switches when its value is `arm64`. The recommended way to restrict ABIs is therefore to pass `-Darch` (such as `arm64`, `arm`, `x86`, `x86_64`) rather than writing only `-Parch`; `-Parch` is converted into a system property at build time and is finally read by `System.getProperty("arch")`.

The ABI switch maps as follows: `arm → armeabi-v7a`, `arm64 → arm64-v8a`, `x86 → x86`, `x86_64 → x86_64`.

In addition, the `filterJreAssets` task filters the bundled JRE archives according to `arch` (keeping `version`, `universal` and the `bin-<arch>.tar.xz` of the current architecture), so a non-`all` build can significantly reduce the APK size.

**Chapter sources**  
- [FCL/build.gradle.kts:32-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L32-L70)
- [FCL/build.gradle.kts:148-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L200)

### First run flow

The application entry point is `SplashActivity`. It is declared in the manifest as the `LAUNCHER` entry activity (`android:exported="true"`), and its screen orientation is fixed to landscape with `sensorLandscape`.

The typical first-run flow is as follows:

```mermaid
sequenceDiagram
    participant U as "User"
    participant Splash as "SplashActivity"
    participant App as "FCLApp"
    participant Provider as "Storage/Permission"
    participant Main as "MainActivity"

    U->>Splash: Tap the launcher icon
    Splash->>Splash: Start the onboarding / show the logo
    Splash->>App: Initialize the global context
    App->>Provider: Request storage/network/notification permissions
    Provider-->>App: Grant results
    App->>App: Extract/verify the bundled JRE and assets
    App->>Main: Jump to the main UI
    Main-->>U: Show the game list and installable versions
```

**Diagram sources**  
- [FCL/src/main/AndroidManifest.xml:55-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L55-L90)
- [FCL/src/main/AndroidManifest.xml:95-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L95-L140)

Key points:
- The manifest declares a large number of permissions required at runtime, including `INTERNET`, `MANAGE_EXTERNAL_STORAGE`, `POST_NOTIFICATIONS`, `REQUEST_INSTALL_PACKAGES`, the `FOREGROUND_SERVICE_*` family, `RECORD_AUDIO` and so on.
- The application class is `FCLApp`, registered through `android:name=".FCLApp"`.
- Besides the main entry, the manifest also registers `ImportActivity` (which imports zip/mrpack/7z modpacks through `file:`/`content:`), the `WebView` page `WebActivity`, the gamepad configuration `ControllerActivity`, the Shell terminal `ShellActivity`, the JVM run `JVMActivity` and the crash capture page `JVMCrashActivity`.
- Several foreground services are provided (`ProcessService`, `DownloadService`, `GameService`, `TerracottaVPNService`).

**Chapter sources**  
- [FCL/src/main/AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

### Minimal viable path to install the first version and launch the game

1. Make sure an APK has been built with `./gradlew :FCL:assembleDebug` or with an `-Darch` variant.
2. Connect a device (with USB debugging enabled) and authorize it.
3. Use `adb install <apk-path>` or simply Run from Android Studio.
4. The first launch enters `SplashActivity` and completes permission grants, agreement acceptance and other steps.
5. The app detects the bundled JRE assets and extracts and verifies the JRE archives filtered by the `filterJreAssets` rules (the bundled jars get `sha1` files generated so that incremental extraction can be decided).
6. After entering `MainActivity`, you can pick a Minecraft version from the list; FCL automatically downloads the required Java runtime and the game itself, then launches through `JVMActivity`.
7. For multiplayer, a LAN multiplayer channel can be established through `TerracottaVPNService` (`BIND_VPN_SERVICE`).

> Note: the architecture filtering logic for the bundled JRE assets is in the `FilterJreAssets` task; the bundled jars (`MioLibPatcher.jar`, `MioLaunchWrapper.jar`) get same-named `.sha1` checksum files, which are compared at runtime to skip repeated unpacking.

**Chapter sources**  
- [FCL/build.gradle.kts:148-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L200)
- [FCL/src/main/AndroidManifest.xml:130-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L130-L207)

## Dependency analysis

The module dependency graph of the root project is very flat: `settings.gradle.kts` centrally declares the four submodules and their alias redirects.

```mermaid
graph TB
    Root["Root project<br/>settings.gradle.kts"]
    FCL[":FCL"]
    TERR[":Terracotta"]
    ZIP[":ZipFileSystem"]
    LWJ33[":LWJGL:lwjgl-3.3.3"]
    LWJ34[":LWJGL:lwjgl-3.4.1"]

    Root --> FCL
    Root --> TERR
    Root --> ZIP
    Root --> LWJ33
    Root --> LWJ34

    Note["The LWJGL module directory name starts with a digit<br/>→ redirected to LWJGL/3.x.y through projectDir"]
    Note -.-> LWJ33
    Note -.-> LWJ34
```

**Diagram sources**  
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

For dependency resolution, `dependencyResolutionManagement` sets `FAIL_ON_PROJECT_REPOS`, which means no submodule may declare its own `repositories { }`; all repositories are provided centrally by the root configuration (`google()`, `mavenCentral()`, `jitpack.io`).

Plugin versions are referenced uniformly through the `[plugins]` section of `gradle/libs.versions.toml` (`android-application`, `android-library`, `kotlin-android`, `kotlin-serialization`, `ksp`), avoiding hard-coded version numbers.

**Chapter sources**  
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [gradle/libs.versions.toml:70-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L70-L88)

## Performance considerations

- **Gradle Daemon memory**: `gradle.properties` sets `org.gradle.jvmargs=-Xmx2048m`; if local memory is sufficient, raise this value to reduce re-indexing time.
- **Parallel builds**: `org.gradle.parallel` is commented out; enable it only in projects confirmed to have no state conflicts.
- **ABIs and APK size**: every build produces all ABIs by default, and `filterJreAssets` copies all JRE archives as well. Shrink the output with `-Darch` as needed, especially during frequent iteration.
- **Resource RClass namespace**: `android.nonTransitiveRClass=true` isolates the R classes of each module, which helps reduce the R class size, but resource references must not depend across modules.
- **desugaring**: `coreLibraryDesugaringEnabled` (`desugar_jdk_libs`) is enabled so that advanced APIs such as java.time can be used on minSdk 26.
- **JNI packaging strategy**: `packaging.useLegacyPackaging = true` together with `pickFirsts += "**/libbytehook.so"` prevents duplicate entries from multiple native libraries from breaking packaging.

## Troubleshooting guide

| Problem | Possible cause | Solution |
|---|---|---|
| Signing configuration fails (`key-store.jks` not found) | The certificate file is not prepared or the password is empty | Place the keystore at `../key-store.jks` and provide the password through the `FCL_KEYSTORE_PASSWORD` environment variable or `pwd` in `local.properties` |
| Signing configuration fails (fordebug variant misbehaves) | `testBuildType` uses the `fordebug` variant | This variant uses `debug-key.jks` with the password fixed to `FCL-Debug`; check that `applicationIdSuffix` and the `file_browser_provider` resValue match the FileProvider authority |
| R8 version mismatch (Kotlin 2.4 output fails to build) | The D8/R8 8.13.19 bundled with AGP 8.13 only supports up to Kotlin 2.3 | The root `build.gradle.kts` already explicitly upgrades it to `com.android.tools:r8:9.4.17` through the `buildscript` classpath; make sure that root configuration is used |
| ABI missing so (`UnsatisfiedLinkError` or installation failure) | The native libraries of the target ABI were not included at build time | Build with `-Darch=<target architecture>`; if you use `local.properties.arch`, confirm that its value is `arm64` |
| NDK version mismatch (CMake error) | The locally installed NDK differs from `ndkVersion = "27.0.12077973"` | Install exactly 27.0.12077973 with the SDK Manager, or point `local.properties.ndk.dir` at that version |
| Build fails in CI (signing missing) | CI did not inject the keystore password | The CI workflow injects it through the `FCL_KEYSTORE_PASSWORD` environment variable (see `.github/workflows/build.yml`) |
| Repository errors during the build | A submodule declared its own `repositories {}` | `settings.gradle.kts` already enables `RepositoriesMode.FAIL_ON_PROJECT_REPOS`; remove the repository declarations from the submodule |
| Crash on first run related to permissions/storage | The Android 13+ runtime permission model | Make sure storage and notification permissions are granted; permissions such as `POST_NOTIFICATIONS` are already declared in the manifest |

### Special note on R8 version matching

The root `build.gradle.kts` explicitly records the version constraint between AGP 8.13 and Kotlin 2.4: the R8 8.13.19 bundled with AGP can only process Kotlin 2.3 output, and upgrading to Kotlin 2.4 requires raising R8 to 9.1.29+. The project pins R8 to `9.4.17`, which is one of the minimum compatibility requirements for Kotlin 2.4 output.

### Interaction between ABI and asset filtering

When `-Darch` is not `all`, `splits.abi` keeps only the corresponding architecture; at the same time `filterJreAssets` excludes the `bin-*.tar.xz` of other architectures and takes the current architecture as a task input so that the task re-runs after the architecture changes. This means that if you find old-architecture JREs left in the output after switching ABIs, check that `-Darch` was passed correctly rather than relying only on `-Parch`.

**Chapter sources**  
- [build.gradle.kts:8-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L8-L16)
- [FCL/build.gradle.kts:32-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L32-L70)
- [FCL/build.gradle.kts:148-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L148-L200)
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [.github/workflows/build.yml:23](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L23)

## Conclusion

With the steps above, you should be able to complete a local build and the first installation of the FCL source within 10 minutes: prepare Android Studio / JDK 17+ / NDK 27.0.12077973, clone the repository and open the project in Android Studio, fill in `sdk.dir`, `ndk.dir` and the keystore password in `local.properties` (or set `FCL_KEYSTORE_PASSWORD` directly), and then run one Debug build with `-Darch` to install it on a device. When you run into signing, R8 version, ABI or missing so problems, work through the "Troubleshooting guide" in this document item by item.

For readers who want to dig deeper into the source, the `docs/source-reading/` directory provides dedicated documents on the event-driven task chain, FakeFX, UI, control layout conversion, the CMake/resource build flow and other topics, which can serve as a starting point for further reading.