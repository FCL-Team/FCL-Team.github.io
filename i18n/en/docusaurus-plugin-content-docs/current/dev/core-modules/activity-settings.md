---
title: "Activity/Fragment layer and Settings"
sidebar_label: "Activity/Fragment layer and Settings"
---

# Activity/Fragment layer and Settings

<cite>

**Files referenced in this document**
- [AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)
- [version_map.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json)
- [08-fcl-activity-game-setting.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md)
- [SplashActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt)
- [MainActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt)
- [JVMCrashActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/JVMCrashActivity.kt)
- [Settings.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java)
- [ConfigHolder.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/ConfigHolder.java)
- [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)
- [LauncherHelper.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt)
- [FCLGameRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/FCLGameRepository.java)
- [FolderProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/scoped/FolderProvider.java)
- [Terracotta.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java)
- [UpdateChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateChecker.kt)
- [UpdateDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateDialog.kt)
- [ChangelogDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/ChangelogDialog.kt)
- [RemoteVersion.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/RemoteVersion.kt)

</cite>

## Contents

1. [Introduction](#introduction)
2. [Project structure positioning](#project-structure-positioning)
3. [Responsibility boundary between Activity and Fragment](#responsibility-boundary-between-activity-and-fragment)
4. [Settings model and the Settings singleton](#settings-model-and-the-settings-singleton)
5. [Version upgrade logic and version_map.json](#version-upgrade-logic-and-version_mapjson)
6. [LAN multiplayer Terracotta integration points](#lan-multiplayer-terracotta-integration-points)
7. [Ownership of scoped and util responsibilities](#ownership-of-scoped-and-util-responsibilities)
8. [DataStore preference read/write and migration](#datastore-preference-readwrite-and-migration)
9. [AndroidManifest registration and Intent filters](#androidmanifest-registration-and-intent-filters)
10. [Common problem troubleshooting](#common-problem-troubleshooting)
11. [Conclusion](#conclusion)

## Introduction

This document focuses on the code related to the "UI activity layer" and "user settings" in FoldCraft Launcher, including activity, game, setting, fragment, upgrade, terracotta, scoped and the data persistence wrapper of com.mio.datastore. The reading goal is not to understand the complete launch chain, but to clarify:

- which classes are responsible for page display, initialization and lifecycle;
- how settings data coexists as DataStore and traditional JSON;
- the entry point of new version upgrades, the check flow and their relationship with the local version mapping file;
- how LAN multiplayer requests the VPN service and exposes the state to the UI;
- how each Activity is registered in AndroidManifest, the exported policy and the permission declarations;
- the directions for locating typical problems such as a stalled upgrade, denied permissions and settings that are not saved.

## Project structure positioning

From the source reading document, the `com.tungsten.fcl` root directory is divided by topic into packages such as activity (about 7), game (about 23), setting (about 15), fragment (2), upgrade (4), terracotta (6), scoped (1) and util (9), totaling about 13.3K lines. The `com.mio` package takes on cross-cutting support capabilities such as utilities, download, skins, plugins and DataStore.

```mermaid
graph TB
    subgraph "Application and entry points"
        App["FCLApp<br/>Application"]
        Splash["SplashActivity<br/>guidance + runtime library readiness checks"]
        Main["MainActivity<br/>main menu + page assembly"]
    end

    subgraph "UI layer"
        Runtime["RuntimeFragment<br/>runtime library installation progress"]
        Eula["EulaFragment<br/>user agreement"]
        JVM["JVMActivity<br/>game and Jar execution container"]
        Crash["JVMCrashActivity<br/>crash log page"]
    end

    subgraph "Launch orchestration"
        Helper["LauncherHelper<br/>version → mod → Java → dependency → login → confirm"]
        Repo["FCLGameRepository<br/>version repository and LaunchOptions assembly"]
    end

    subgraph "Settings domain"
        SettingsCore["Settings<br/>one-time overall initialization"]
        ConfigHolder["ConfigHolder<br/>config.json loading"]
        Store["AppSettingsPreference<br/>DataStore merged file"]
    end

    subgraph "Feature extensions"
        Upgrade["upgrade<br/>remote version + update dialog"]
        Terra["terracotta<br/>LAN multiplayer VPN"]
        Scoped["scoped<br/>storage access framework"]
    end

    Splash --> Runtime
    Runtime --> Main
    Main --> Helper
    Helper --> Repo
    Helper --> JVM
    JVM --> Crash

    App --> Splash
    App --> Main

    Main --> SettingsCore
    SettingsCore --> ConfigHolder
    ConfigHolder --> Store

    Main --> Upgrade
    Main --> Terra
    Main --> Scoped
```

**Diagram sources**
- [SplashActivity.kt:60-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L180)
- [Settings.java:26-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java#L26-L53)
- [LauncherHelper.kt:80-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L80-L200)
- [FolderProvider.java:33-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/scoped/FolderProvider.java#L33-L110)
- [Terracotta.java:46-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L46-L140)

**Section sources**
- [08-fcl-activity-game-setting.md:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L45)
- [AndroidManifest.xml:1-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L80)

## Responsibility boundary between Activity and Fragment

### SplashActivity: entry guidance and runtime library checks

`SplashActivity` is the activity marked as `LAUNCHER` in the manifest, and it also receives `ACTION_VIEW` for modpacks such as ZIP, MRPACK and 7Z through the `ImportActivity` alias. Its responsibilities, in order, are:

1. Check the user agreement and privacy policy first; when they are not accepted, replace with `EulaFragment`; no permission is requested and no network access is made before acceptance.
2. Show a non-cancelable storage notice dialog and write the consent flag in the `launcher` SharedPreferences.
3. Branch by Android version: enter initialization directly when the storage management permission is held, otherwise request runtime permissions.
4. Load the path table and start the log in an IO coroutine, then check item by item whether LWJGL, Cacio, several JREs and JNA are ready.
5. Call `enterLauncher()` once everything is ready; otherwise use `RuntimeFragment` to prompt for installing the missing runtime libraries.

Key behaviors also include: cleaning the cache parent directory once every three days, copying externally opened modpacks into cache and jumping to `MainActivity` with the `modpack_cache_path` extra, and using transitions without animation to reduce visual jitter.

**Section sources**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)

### MainActivity: UI assembly and launch entry

`MainActivity` is the heaviest page. It assembles a vertical ViewPager2 that hosts the home page, version management, download, controls, multiplayer, settings, accounts, version list and other pages, and handles behaviors such as the back key returning to the desktop, killing the process on the home page, collapsing and expanding the right column, long-pressing a version card to switch, and long-pressing the launch key to pop up the renderer selection dialog. When launch is clicked, it first verifies whether the controller and the launch item have been initialized, and then `LauncherHelper` completes the full launch chain.

**Section sources**
- [08-fcl-activity-game-setting.md:46-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L46-L90)

### RuntimeFragment and EulaFragment

`EulaFragment` only takes on the agreement text and the acceptance callback; `RuntimeFragment` is used only when `SplashActivity` enters the installation flow, shows the runtime library status item by item, and automatically returns to the main screen after installation finishes.

**Section sources**
- [SplashActivity.kt:90-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L90-L160)

### JVMActivity and JVMCrashActivity

`JVMActivity` holds the SDL Surface, bridges the JNI JVM, handles window size and soft keyboard occlusion, and passes native output back to the menu layer. Crashes are not handled inside the Activity: when the exit code is non-zero, the business side starts `JVMCrashActivity`, which runs in a separate `:crash` process so that the crash log display is not affected as well.

**Section sources**
- [AndroidManifest.xml:120-175](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L120-L175)
- [08-fcl-activity-game-setting.md:90-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L90-L140)

```mermaid
sequenceDiagram
    participant System as "System entry"
    participant Splash as "SplashActivity"
    participant Eula as "EulaFragment"
    participant Runtime as "RuntimeFragment"
    participant Main as "MainActivity"
    participant Helper as "LauncherHelper"
    participant Game as "JVMActivity"

    System->>Splash: MAIN / LAUNCHER
    Splash->>Eula: Show the agreement (when not accepted)
    Eula-->>Splash: onLegalAgreementAccepted()
    Splash->>Splash: Read the storage notice and permissions
    Splash->>Splash: init checks LWJGL / JRE / JNA
    alt Runtime libraries not ready
        Splash->>Runtime: replace RuntimeFragment
        Runtime-->>Splash: Installation finished callback
    end
    Splash->>Main: startActivity(MainActivity, noAnim)
    Main->>Helper: launch(profile, account, version)
    Helper->>Game: setFCLBridge and startActivity
    Game-->>System: Start the native JVM
```

**Diagram sources**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [LauncherHelper.kt:80-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L80-L200)

## Settings model and the Settings singleton

### Boundary of the Settings singleton

`Settings` is a final class that only provides a static instance accessor and a package-level `init()`. Accessing an instance that has not been initialized throws `IllegalStateException` instead of lazily creating one, which is equivalent to requiring other modules to explicitly wait for initialization.

`Settings.init()` is responsible for a one-time initialization of four things:

| Initialized item | Responsibility |
|---|---|
| `DownloadProviders.init()` | Download sources and download channels |
| `Accounts.init()` | Account and authentication server information |
| `Profiles.init()` | Player profile list |
| `Controllers.init()` | Control configuration, on a background thread |
| `AuthlibInjectorServers.init()` | Third-party authentication injection services |

Afterwards it points the global CacheRepository to the FCL implementation and sets the cache directory. This order matters: many pages read Profiles, Controller and Account at startup, so it should be completed before the Activity is entered.

**Section sources**
- [Settings.java:26-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java#L26-L53)

### ConfigHolder and config.json

`ConfigHolder` loads `config.json` and provides singleton access to the global configuration. It also takes on migration of legacy fields: the originally downloaded `downloadType/autoChooseDownloadType/versionListSource` need to be mapped to the new `fileDownloadSource/versionListSource`. Saving goes through debounced atomic writes, and subscribers re-read through the fakefx invalidation mechanism.

**Section sources**
- [08-fcl-activity-game-setting.md:140-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L140-L180)

### Correspondence between LaunchOptions and page settings

The launch arguments are mainly assembled by `FCLGameRepository.getLaunchOptions(...)` and finally handed to `FCLGameLauncher`. The main mappings between the UI side and the launch arguments can be summarized as follows:

| Settings source | Type | How it lands in LaunchOptions |
|---|---|---|
| Global settings of Profile | Profile of each profile | Serves as the default baseline |
| VersionSetting.isIsolateGameDir | Profile × version | Decides whether to isolate the game directory per version |
| Memory selection | Automatic or manual | When automatic, reserve base memory and compute by the proportion of device memory |
| Resolution | Window scaling, forced resolution | When forced resolution is enabled, write both the launch arguments and the native width and height |
| Direct connect server | Multiplayer option | Passes in the server address |
| Renderer | RendererPlugin or renderer plugin | Decides the driver plugin, compatibility fixes and switches |
| Debug log | Launch switch | Controls the log4j level and the generation of `options.txt` before launch |

The automatic memory algorithm reserves a fixed value and applies different proportions for low memory and high memory, with the upper limit constrained by the configuration file. These values should not be reduced on intuition alone, otherwise large worlds will stutter or OOM will occur.

**Section sources**
- [LauncherHelper.kt:80-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L80-L200)
- [08-fcl-activity-game-setting.md:180-240](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L180-L240)

## Version upgrade logic and version_map.json

### Positioning of version_map.json

The `version_map.json` at the repository root is a locally known version list organized as an array; the current entry records the latest version number, the version number string, the release date, multilingual descriptions, the direct download URL and the cloud drive address. This file is the basic data that helps display the "latest release" offline or on a restricted network.

Note that this JSON sits at the top level of the repository, while the remote metadata inside the app is usually fetched at runtime by the update check module; the two have similar purposes but different scopes:

| Dimension | Repository version_map.json | Runtime UpdateChecker |
|---|---|---|
| Location | Root directory of the source repository | App update check module |
| Update method | Released with the code | Possibly obtained over the network |
| Main content | Version number, release date, description, download URL | Current/latest version, description, comparison result |
| Consumers | Development-time reference, cold backup metadata | Update dialog and announcement display |

**Section sources**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [UpdateChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateChecker.kt)
- [RemoteVersion.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/RemoteVersion.kt)

### Upgrade check and dialog interaction

The upgrade entry usually appears on the main screen or the settings page: first fetch or determine whether a new version exists, then hand the version name, release date and multilingual description to `UpdateDialog`. `ChangelogDialog` is responsible for displaying the changelog content separately. The flow can be understood as "discover a new version → parse the description → trigger the download after the user confirms".

```mermaid
flowchart TD
    Start["Enter the home page or settings"] --> Check["Start the version check"]
    Check --> Remote{"Is an update available"}
    Remote -->|No| KeepCurrent["Keep the current version"]
    Remote -->|Yes| ShowDialog["Show UpdateDialog and the description"]
    ShowDialog --> UserChoice{"User action"}
    UserChoice -->|Cancel| KeepCurrent
    UserChoice -->|View description| Changelog["ChangelogDialog"]
    UserChoice -->|Start download| Download["Invoke the download flow"]
    Download --> Installed{"Installation succeeded"}
    Installed -->|Yes| Restart["Restart the app"]
    Installed -->|No| Retry["Retry after failure"]
```

**Diagram sources**
- [UpdateDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateDialog.kt)
- [ChangelogDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/ChangelogDialog.kt)
- [RemoteVersion.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/RemoteVersion.kt)

### Common reasons why the upgrade flow stalls

A stalled upgrade is generally not in `UpdateDialog` itself but in the network and download chain further upstream:

- The manifest cannot be parsed or the network times out, so there is never any new version message.
- The download URL is inaccessible, but the error is swallowed or not displayed.
- The `updateChecker` task is overwritten or cancelled, which shows up as the dialog appearing and then not responding for a long time.
- Writing the locally cached APK is blocked by permissions, especially partitioned storage on new systems or enterprise policy restrictions.
- When the client and server version numbers are inconsistent, the comparison logic believes it is already up to date.

When troubleshooting, first confirm that the remote is reachable, that the APK can be accessed directly, and that the download service is in the foreground and holds permissions such as `POST_NOTIFICATIONS`.

**Section sources**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [UpdateChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateChecker.kt)

## LAN multiplayer Terracotta integration points

### Modes and states

`Terracotta` exposes operations such as modes, state properties, scanning as host and joining as guest through a Java static facade, and internally pushes changes to `TerracottaState.Ready`. The available public modes include the host `HOST` and the guest `GUEST`. All state changes are switched back to the Android main thread through `InvocationDispatcher`, so that the UI can observe property changes.

| API | Purpose | Precondition |
|---|---|---|
| `initialize(context)` | Initializes the SDK, starts state polling and notifications | Only needs to be called once |
| `setWaiting(context, manual)` | Stops listening or closes the VPN as needed, resetting to the waiting state | Initialized |
| `setScanning(room, player, extraNodes)` | Starts looking for rooms as host | The state must be Waiting |
| `setGuesting(room, player, extraNodes)` | Joins a room as guest | The state must be Waiting |
| `collectLogs()` | Collects VPN related logs | Initialized |
| `parseException / parseProfileKind / parseDifficulty` | Converts underlying enums into localized text | Initialized |

**Section sources**
- [Terracotta.java:46-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L46-L180)

### VPN service request and UI callbacks

`initialize` internally queries the VpnService authorization asynchronously; if there is a pending Intent, it guides the user to authorize through `startActivityForResult`. After success it starts the state notification listener; every time the state becomes a non-waiting state, it syncs the localized text to the notification bar.

```mermaid
stateDiagram-v2
    [*] --> Waiting : "initialize"
    Waiting --> Scanning : "setScanning"
    Waiting --> Joining : "setGuesting"
    Scanning --> Waiting : "setWaiting"
    Joining --> Waiting : "setWaiting"
    Waiting --> [*] : "Released after entering the game"
```

**Diagram sources**
- [Terracotta.java:46-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L46-L200)

### Notes on integration with the Activity layer

Terracotta does not directly inherit from a specific Activity; instead the upper-layer UI calls its static methods. Note the following:

1. `initialize` must be called before first use, otherwise an initialization exception is thrown.
2. Both `setScanning` and `setGuesting` require the current state to be Waiting; rapid consecutive switching will fail.
3. Call `setWaiting` after entering the game to avoid the VPN lingering and occupying the connection.
4. After the user denies the VPN authorization it does not automatically return to a usable state; degrade explicitly or prompt for re-authorization.
5. Before a crash or exit, the JVM side or the UI side should clear the waiting flag, otherwise the next room join may get stuck waiting.

**Section sources**
- [Terracotta.java:140-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L140-L200)

## Ownership of scoped and util responsibilities

### scoped.FolderProvider: storage access framework

`FolderProvider` inherits `DocumentsProvider` and exposes the app private data directory and the Android data directory to the system file picker through the Storage Access Framework. It supports roots, child document queries and opening file handles, and maintains custom extension columns such as last modified time, path passthrough, permission settings and the symlink creation method name.

Key design points:

- The root ID uses the package name, so that a single provider can expose multiple directory trees at the same time.
- `getFileForDocId` resolves the real File according to the `data` or `android_data` type in the docId; an empty docId means the root directory.
- When checking files it uses `Os.lstat` instead of `File.exists`, avoiding misjudgment caused by an inaccessible symlink target.
- `queryChildDocuments` proactively adds the two virtual nodes data and android_data for the root node, instead of letting the user see absolute paths directly.
- File open modes support read-only, truncate-write and append-write, and correspond to the file flags of ParcelFileDescriptor.

**Section sources**
- [FolderProvider.java:33-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/scoped/FolderProvider.java#L33-L200)

### The util package: cross-cutting utility classes

The classes under `com.mio.util` are general utilities and do not take part in UI flow control:

| File | Responsibility boundary |
|---|---|
| `AndroidUtil.kt` | Lightweight tools related to the Android context |
| `DialogUtil.kt` | Generic dialog construction helpers |
| `DisplayUtil.kt` | Screen density and size conversion |
| `ImageUtil.kt` | Image loading and resource extraction |
| `LayoutConverter.kt` | Format conversion of layouts or configurations |
| `GuideUtil.kt` | Reading and prompting of the novice guide state |
| `PerfUtil.kt` | Performance timing or measurement helpers |
| `SystemDns.kt` | DNS service addresses and resolv.conf related logic |

Note in particular that the DNS logic in `SplashActivity` that generates `resolv.conf` depends on utilities such as `getSystemDnsServerAddresses`, because it has to block invalid IPv6 for the Minecraft runtime environment and append stable DNS by region; if the resolution logic returns empty or throws, features that require DNS resolution will be affected.

**Section sources**
- [SplashActivity.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L160)

## DataStore preference read/write and migration

### Overall structure of AppSettingsPreference

`AppSettingsPreference` is the overall model that merges the settings of all domains into a single DataStore file. New settings should not be added by changing this class definition directly; first confirm the domain they belong to, and only consider adding them to the top-level object if they are truly cross-domain app-level preferences.

| Domain field | Data type | Default meaning |
|---|---|---|
| `gameItemBar` | `GameItemBarSetting` | Game card interactions such as swipe selection and double-tap hand switch |
| `guide` | `GuidePreference` | Novice guide tags that have already been shown |
| `launchCount` | `LaunchCountSetting` | Launch count and dialog backoff counters |
| `modSort` | `ModSortPreference` | Mod sorting field and ascending or descending order |
| `plugin` | `PluginPreference` | Disabled plugins, rendering environment variables and the MioLibPatcher switch |
| `skinAnimation` | `SkinAnimationSetting` | Skin animation, entity layers, click sound effects |
| `vulkanCheck` | `VulkanCheckPreference` | Result of the most recent Vulkan check |
| `versionPin` | `VersionPinPreference` | List of version ids pinned for each Profile |

**Section sources**
- [AppSettings.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L120)

### Serialization and fault tolerance

`AppSettingsSerializer` uses kotlinx.serialization for JSON read and write, and switches writes to the IO dispatcher. When decoding fails it returns the default values instead of clearing the entire user settings. It also ignores unknown keys, so that added or renamed fields stay smoothly forward compatible.

This means: **after deleting a deprecated field from the DataStore file, the whole thing will not be reset just because the old JSON has extra keys**. However, if the JSON file on the user's disk is already severely corrupted, it will still fall back to the default values. In that case the DataStore file can be safely deleted and rebuilt, but all user preferences will be lost.

**Section sources**
- [AppSettings.kt:120-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L170)

### Per-file migration strategy

The old version followed the convention of one JSON file per domain, with file names including `game_item_bar_settings.json`, `guide_settings.json`, `launch_count_settings.json`, `mod_sort_settings.json`, `plugin_settings.json`, `skin_animation_settings.json` and `vulkan_check.json`.

The behavior of the migration class `LegacySettingsMigration` is:

1. Read the currently merged settings.
2. Scan the `datastore` directory for the old file names.
3. As long as old files still exist, migration is deemed necessary.
4. Try to parse the old files domain by domain, keeping their original values and not overwriting reasonable default values that already exist.
5. The `cleanUp` stage deletes all matching old files and their temporary files.

This migration is one-time; once it finishes it should not be executed repeatedly.

**Section sources**
- [AppSettings.kt:170-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L170-L193)

### Read and write recommendations

- For read-only scenarios, prefer reading the DataStore provided by `appSettingsDataStore`.
- Write scenarios should avoid blocking on the main thread and reuse the IO dispatcher when necessary.
- Frequently updated fields are not suitable for being put directly into the large DataStore object; use events, SharedPreferences or a dedicated lightweight object instead.
- Domain data migration should add migration rules at field granularity rather than only doing a wholesale rebuild.
- If a new field has a sensitive value, do not write the default value back into the old files during historical migration.

```mermaid
flowchart TD
    Read["Read appSettingsDataStore"] --> HasOld{"Do old domain files still exist under datastore?"}
    HasOld -->|No| UseMerged["Use AppSettingsPreference directly"]
    HasOld -->|Yes| ReadLegacy["Parse the old JSON domain by domain"]
    ReadLegacy --> Merge{"Is the domain value valid?"}
    Merge -->|Yes| Overlay["Overlay onto the merged object"]
    Merge -->|No| KeepDefault["Keep the current default value"]
    Overlay --> Clean["cleanUp deletes the old files"]
    KeepDefault --> Clean
    Clean --> UseMerged
```

**Diagram sources**
- [AppSettings.kt:120-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L193)

## AndroidManifest registration and Intent filters

### Entry point and import routing

`SplashActivity` declares `MAIN` and `LAUNCHER` and locks the landscape orientation. `ImportActivity` is an alias whose actual target is `SplashActivity`, but its intent-filter accepts resources such as zip, mrpack, 7z and octet-stream under the `file` and `content` schemes, so that the system file picker can hand archives to it.

This matters: if a new package extension is added in the future, the intent-filter of the alias should be updated accordingly instead of only adding a check in the business code.

**Section sources**
- [AndroidManifest.xml:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L60-L110)

### General policy for regular Activities

Commonly used Activities, including the main screen, WebView, gamepad settings, command-line Shell, JVM game and crash page, mostly declare `keyboardHidden|orientation|screenSize|smallestScreenSize|screenLayout|keyboard|navigation|uiMode` to reduce the rebuild cost caused by rotation or keyboard switching. The crash page also uses a separate process, so that a crash of the main app does not affect the log page.

| Activity | exported | Key intent or characteristic | Notes |
|---|---|---|---|
| `SplashActivity` | true | `MAIN` + `LAUNCHER` | The real entry point |
| `ImportActivity` | true | VIEW file/content zip, mrpack, 7z | Alias forwarding to `SplashActivity` |
| `MainActivity` | Not marked | Triggered by internal startActivity | Not exported by default |
| `WebActivity` | Not marked | Internal web page display | Not exported by default |
| `ControllerActivity` | Not marked | Controller editing | Not exported by default |
| `ShellActivity` | Not marked | Terminal interaction | Portrait and adjustable soft keyboard |
| `JVMActivity` | Not marked | Game launch | Keeps task state |
| `JVMCrashActivity` | Not marked | Crash page | Separate crash process |

### Provider and VPN Service

The manifest also declares two kinds of components with many external callers:

| Component | exported | Purpose | Notes |
|---|---|---|---|
| `scoped.FolderProvider` | true | DocumentsProvider exposing directories | Requires `MANAGE_DOCUMENTS` |
| `androidx.core.content.FileProvider` | false | Shares temporary file URIs | Consumed by the app itself |
| CrashReporterInitProvider | false | Crash reporting initialization | Specifies initOrder |
| `TerracottaVPNService` | true | VpnService LAN multiplayer | Must have BIND_VPN_SERVICE |

The action of `TerracottaVPNService` is the standard `android.net.VpnService`. Because `exported="true"`, the system finds and calls it through that action, so it cannot be removed casually. However, it also carries the necessary service permission, which is a system preset permission.

**Section sources**
- [AndroidManifest.xml:110-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L110-L207)

## Common problem troubleshooting

### Permission request failure

Symptoms: the authorization dialog does not appear, or it jumps straight to the details page; the storage notice dialog appears repeatedly; modpack import fails.

Troubleshooting directions:

1. First distinguish the "permission notice dialog" from the "system runtime permission". The notice dialog is written in `showStorageNotice`; it only writes the SharedPreferences flag and does not perform real authorization.
2. Android R and above may lack `MANAGE_EXTERNAL_STORAGE`, in which case the runtime permission branch is taken; when permanently denied it should jump to the app details page.
3. If the Activity is reclaimed by the system or `onCreate` is rebuilt multiple times, note that the `isAgree` flag should still be based on persistence.
4. When importing through the system file picker, `content` scheme, mime or pathPattern matching is required; if the manifest does not declare it correctly, the package is silently not recognized.
5. Download and installation require `REQUEST_INSTALL_PACKAGES`, and the silent restart after an upgrade may be blocked by security policies, so the foreground service and notification permissions should be checked.

**Section sources**
- [SplashActivity.kt:90-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L90-L160)
- [AndroidManifest.xml:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L110)

### Settings not persisted

Symptoms: after a restart, the theme, sorting, plugin switches, Vulkan check or pinned versions fall back to the defaults.

Troubleshooting directions:

1. If `AppSettingsPreference` is used, confirm that read and write go through `appSettingsDataStore` rather than a self-made JSON file with the same name.
2. If `readFrom` catches a deserialization exception, the whole settings object is replaced with the default values. This is intentional, to avoid dirty data polluting user preferences.
3. If `shouldMigrate` returns false during migration, the old domain files are not read in; in that case check whether the file naming matches LEGACY_FILE_NAMES.
4. If the DataStore file structure was modified but `ignoreUnknownKeys = true` was omitted, renaming or deleting fields may trigger a wholesale fallback.
5. For traditional configurations still in use, first check whether `ConfigHolder` has called `init()` and whether the save task has completed.

**Section sources**
- [AppSettings.kt:120-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L193)
- [Settings.java:26-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java#L26-L53)

### Launch flow stalls

Symptoms: stuck at the runtime library check, the task dialog checkmarks do not advance, the login dialog does not respond, the Java check reports "not finished".

Troubleshooting directions:

1. Confirm that `Settings` has been called by `ConfigHolder` or the initialization chain, otherwise `Settings.instance()` throws an exception.
2. `LauncherHelper` maintains `launchJob` internally; repeated triggering short-circuits and returns, and does not restart an existing coroutine. In that case, finish the previous launch first and then retry.
3. Stage advancement depends on `enterStage`; if a stage throws an exception that is not caught, the dialog enters the fail branch and shows the error.
4. Java check, integrity verification, dependency completion and login are all independent stages; cancellation of any stage idempotently closes the dialog.
5. `FCLGameRepository` persists part of the state as an `.abnormal` sentinel; after an abnormal exit, the next launch can use that marker to help diagnose.

**Section sources**
- [LauncherHelper.kt:80-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L80-L200)
- [Settings.java:26-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java#L26-L53)

### Upgrade flow stalls

Symptoms: the dialog keeps showing "checking for updates", or it shows a new version but clicking download does nothing.

Troubleshooting directions:

1. First confirm that the network is reachable: whether `UPDATE_CHECKER_URL` or the remote manifest can be parsed normally.
2. Check whether `RemoteVersion` can parse the remote JSON into the expected structure; missing fields cause a parse failure instead of a friendly prompt.
3. If the local `version_map.json` is an offline reference, it can only serve as a supplement and cannot replace the runtime check.
4. When installation fails after the download finishes, confirm whether the package manager has the install permission and whether `POST_NOTIFICATIONS` is allowed.
5. When there is no response for a long time, first check whether the download service is in the foreground and whether the log contains timeouts or SSL errors.

**Section sources**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [UpdateChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateChecker.kt)
- [RemoteVersion.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/RemoteVersion.kt)

### Abnormal Terracotta multiplayer session

Symptoms: rooms cannot be found, joining fails, the VPN notification does not update, or the app is still scanning after the game exits.

Troubleshooting directions:

1. `initialize` must be called first, otherwise any subsequent state setting throws an initialization exception.
2. When calling `setScanning` or `setGuesting` consecutively, the state must be Waiting; a fast retry needs to call `setWaiting` first.
3. After the user denies the VPN authorization, it does not recover automatically; prompt to re-initiate `VpnService.prepare`.
4. Clear the waiting flag when the game exits, otherwise the next room creation may stay in the waiting state.
5. When the problem cannot be located, call `collectLogs` first to get the native VPN logs, and then check whether the state flow is consumed correctly by the UI observers.

**Section sources**
- [Terracotta.java:46-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L46-L200)
- [AndroidManifest.xml:150-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L150-L170)

### FolderProvider inaccessible

Symptoms: the system file picker cannot find the app data, or opening a document reports not found.

Troubleshooting directions:

1. The docId must be prefixed with the package name, otherwise a not-found exception is thrown after parsing.
2. The root node does not need the prefix; the root document_id returned by `queryRoots` is the package name.
3. When the target of a symlink is inaccessible, do not use `File.exists` to decide; use `Os.lstat` as the existing implementation does.
4. The mode string of `openDocument` only recognizes `r`, `w`, `wt` and `wa`; other strings do not enter the valid branch.
5. New directories need to be added explicitly in the root branch of `queryChildDocuments`, otherwise the system picker will not list them.

**Section sources**
- [FolderProvider.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/scoped/FolderProvider.java#L60-L200)

## Conclusion

The core responsibility of the Activity and Fragment layer is "entry, guidance, initialization and lifecycle coordination", while the real business orchestration is pushed down to `LauncherHelper`, `FCLGameRepository` and `FCLGameLauncher`. The settings system shows a two-layer character: `Config`/`Settings`/`ConfigHolder` maintain the backward compatible traditional configuration, while `AppSettingsPreference` provides a typed DataStore aggregate and handles the migration of old files.

Capabilities such as upgrade, Terracotta and scoped are exposed externally through the manifest, static APIs and Providers respectively, and what they have in common is that you cannot look only at UI dialogs — permissions, processes, services, DataStore and the network are all indispensable. When troubleshooting, locate the problem in the following order: first check whether it is registered in the Manifest, then confirm the initialization order, then check the source of the settings data, and finally look at the network and file system permissions. This narrows the problem down to a specific activity, fragment, settings or datastore file in the shortest time.
