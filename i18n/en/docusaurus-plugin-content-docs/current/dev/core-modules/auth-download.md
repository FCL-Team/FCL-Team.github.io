---
title: "Account authentication and download cache (fclcore/auth & download)"
sidebar_label: "Account authentication and download cache (fclcore/auth & download)"
---

# Account authentication and download cache (fclcore/auth & download)

<cite>

**Files referenced in this document**
- [OAuth.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java)
- [Account.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/Account.java)
- [AccountFactory.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/AccountFactory.java)
- [AuthenticationException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/AuthenticationException.java)
- [ClassicAccount.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCK/src/main/java/com/tungsten/fclcore/auth/ClassicAccount.java)
- [NoSelectedCharacterException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/NoSelectedCharacterException.java)
- [ServerDisconnectException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/ServerDisconnectException.java)
- [ServerResponseMalformedException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/ServerResponseMalformedException.java)
- [CredentialExpiredException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/CredentialExpiredException.java)
- [YggdrasilAccount.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilAccount.java)
- [YggdrasilProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilProvider.java)
- [MicrosoftAccount.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/microsoft/MicrosoftAccount.java)
- [MicrosoftService.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/microsoft/MicrosoftService.java)
- [AuthlibInjectorAccount.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/authlibinjector/AuthlibInjectorAccount.java)
- [AuthlibInjectorProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/authlibinjector/AuthlibInjectorProvider.java)
- [OfflineAccount.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/offline/OfflineAccount.java)
- [ClassicAccountLoginDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt)
- [AccountListItem.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/AccountListItem.kt)
- [DefaultCacheRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java)
- [LibraryDownloadTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/game/LibraryDownloadTask.java)
- [DownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProvider.java)
- [MojangDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MojangDownloadProvider.java)
- [BMCLAPIDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/BMCLAPIDownloadProvider.java)
- [AutoDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/AutoDownloadProvider.java)
- [DownloadProviderWrapper.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProviderWrapper.java)
- [ProcessService.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt)
- [DownloadService.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt)
- [MaintainTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MaintainTask.java)

</cite>

## Contents
1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Dependency analysis](#dependency-analysis)
5. [Performance considerations](#performance-considerations)
6. [Troubleshooting guide](#troubleshooting-guide)
7. [Conclusion](#conclusion)

## Introduction

This chapter focuses on two cooperating key subsystems of FoldCraft Launcher: **account authentication (auth)** and **download and cache (download)**. The former turns a player's identity credentials into an account session the game can recognize, supporting four protocol families: Mojang official, third-party OAuth, Yggdrasil-compatible services and authlib-injector; the latter fetches Minecraft version manifests, libraries and the installers of various mod frameworks, and guarantees the reproducibility and idempotency of download results through SHA-1 verification and a local cache. The two are tightly coupled along two main lines — "device code login — obtaining a token" and "multi-source parallel download — resumable download — integrity verification" — and form the core entry point for understanding FCL's runtime behavior.

## Project structure

Authentication and download code is organized in layers by package: under `com.tungsten.fclcore.auth`, the `yggdrasil`, `microsoft`, `authlibinjector` and `offline` sub-packages are split by authentication protocol family, while the top level provides the generic protocol abstraction `OAuth` and the base exception hierarchy; on the download side, `com.tungsten.fclcore.download` provides the download provider abstraction `DownloadProvider` and its implementations plus the repository layer `DefaultCacheRepository`, and `com.mio.download` provides the Android foreground keep-alive service.

```mermaid
graph TB
    subgraph "Authentication protocol families com.tungsten.fclcore.auth"
        OAuth["OAuth<br/>generic protocol abstraction"]
        Ygg["YggdrasilAccount / YggdrasilProvider"]
        MS["MicrosoftAccount / MicrosoftService"]
        AI["AuthlibInjectorAccount / AuthlibInjectorProvider"]
        Off["OfflineAccount"]
    end
    subgraph "Download and cache com.tungsten.fclcore.download"
        DP["DownloadProvider abstraction"]
        MP["MojangDownloadProvider"]
        BP["BMCLAPIDownloadProvider"]
        ADP["AutoDownloadProvider"]
        DPC["DownloadProviderWrapper"]
        CR["DefaultCacheRepository"]
        LDT["LibraryDownloadTask"]
    end
    subgraph "Process and keep-alive"
        PS["ProcessService<br/>standalone JVM host :jvm"]
        DS["DownloadService<br/>foreground keep-alive"]
    end
    OAuth --> Ygg
    OAuth --> MS
    Ygg --> DP
    MS --> DP
    DP --> MP
    DP --> BP
    DPC --> ADP
    DP --> DPC
    LDT --> CR
    DS --> DP
    PS --> DS
```

**Diagram sources**
- [OAuth.java:40-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L70)
- [DownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProvider.java)
- [DefaultCacheRepository.java:35-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L35-L80)
- [ProcessService.kt:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L1-L30)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

**Section sources**
- [OAuth.java:40-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L70)
- [DefaultCacheRepository.java:35-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L35-L80)

## Core components

### Authentication protocol families

The authentication system uses the `OAuth` class as the generic protocol skeleton: a set of URL fields describes the authorization endpoint and the token endpoint, and it uniformly exposes the `authenticate` interface, which accepts a `GrantFlow` (authorization code or device code) and `Options` and returns a `Result` containing the access token. Every protocol implementation reuses the same exception mapping logic: IO failures are wrapped as `ServerDisconnectException`, JSON parsing failures are wrapped as `ServerResponseMalformedException`, and interruption semantics map to `NoSelectedCharacterException`.

The four protocol families are integrated as follows:

| Protocol type | Typical implementation | Key characteristics | Integration notes |
|---|---|---|---|
| Mojang official | `OAuth.MICROSOFT` (actually routed through the Microsoft token gateway) | Supports both the `AUTHORIZATION_CODE` and `DEVICE` grant flows | The authorization code flow needs a callback server plus a browser opening the authorization page; the device code flow displays the userCode and then polls |
| Third-party OAuth | `OAuthAccount` + `MicrosoftService` | Uses the standard OAuth 2.0 device code flow | Requires `client_id` and an optional `client_secret`; the `startServer` callback generates the redirect address |
| Yggdrasil-compatible | `YggdrasilAccount` / `YggdrasilProvider` | Talks directly to the Yggdrasil `/login` and `/validate` endpoints | Suitable for private authentication servers (such as third-party servers); credentials are configured by the user |
| authlib-injector | `AuthlibInjectorAccount` / `AuthlibInjectorProvider` | Injection-based: fetches `index.json` at runtime and mounts a custom authlib | `BoundAuthlibInjectorAccountFactory` binds the concrete server |
| Offline | `OfflineAccount` | No network required | Used for testing in offline environments; produces no valid session |

`Account` and `AccountFactory` form the factory contract: the factory decides which kind of Account to instantiate based on the configuration, and callers depend only on the `Account` interface for subsequent login and session refresh.

**Section sources**
- [OAuth.java:40-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L120)
- [Account.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/Account.java)
- [AccountFactory.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/AccountFactory.java)
- [YggdrasilProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilProvider.java)
- [AuthlibInjectorProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/authlibinjector/AuthlibInjectorProvider.java)
- [MicrosoftService.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/microsoft/MicrosoftService.java)

### Device code login flow

Device code login is the typical usage of Microsoft OAuth; the complete flow has four steps: **issue the device code request → display the verification URI/userCode → wait for the user to authorize in the browser → poll for the token**. The key implementation is concentrated in the `OAuth.authenticateDevice` method:

1. POST to `deviceCodeURL` with parameters including `client_id` and `scope`, using `.ignoreHttpCode().retry(5)` to guarantee retries on weak networks;
2. The `options.callback.grantDeviceCode(...)` callback shows the userCode and verificationURI to the UI, while `openBrowser(...)` opens the verification page;
3. Enter an infinite loop: first set the global cancel flag `IS_CANCELED` to `false`, then sleep for the `interval` returned by the server; each iteration first checks `IS_CANCELED` (set by the UI thread and read by the polling thread, so it must be declared `volatile` to guarantee visibility), then verifies whether the elapsed time exceeds `min(expiresIn, 900)` seconds, throwing `NoSelectedCharacterException` on timeout;
4. POST to `tokenURL` carrying `grant_type=urn:ietf:params:oauth:grant-type:device_code` and `code`; on `authorization_pending` keep polling, on `expired_token` throw `NoSelectedCharacterException`, on `slow_down` increase the interval by 5 seconds and continue; on success call back `loginCompletedDeviceCode()` and return the token.

**Background of the fix that added `volatile` to `IS_CANCELED`**: because this flag is written by the UI thread and read by the network polling thread, it is cross-thread shared mutable state. Without `volatile`, the JMM cannot guarantee that the polling thread sees the write, so clicking the cancel button may still block for a long time and produce the illusion that "cancel does not work". With `volatile`, the CPU cache-line invalidation barrier ensures the reading thread sees the latest value.

**Design constraint: only one device code login is supported at a time**. Because `IS_CANCELED` is a `public static volatile` singleton boolean flag, starting two device code logins concurrently makes them interfere with each other — the earlier one may see the cancel flag set by the later one and exit early, and vice versa. The code comments state this convention explicitly: the UI layer should serialize the device code login entry point and must not allow concurrent triggering. This is the price paid for simplifying the visibility model, avoiding the introduction of an extra per-session cancel flag object.

```mermaid
sequenceDiagram
    participant UI as "UI thread"
    participant OAuth as "OAuth device code"
    participant Net as "Network layer HttpRequest"
    participant MC as "Microsoft token gateway"
    participant B as "Browser"

    UI->>OAuth: authenticate(Device, Options)
    OAuth->>Net: POST deviceCodeURL(client_id, scope)
    Net-->>MC: Request device code
    MC-->>Net: deviceCode + userCode + verificationURI
    Net-->>OAuth: DeviceTokenResponse
    OAuth->>UI: grantDeviceCode(userCode, verificationURI)
    UI->>B: openBrowser(verificationURI)
    loop Poll for token
        UI->>OAuth: Cancel clicked? (set IS_CANCELED)
        OAuth->>OAuth: Check IS_CANCELED
        OAuth->>Net: sleep(interval)
        OAuth->>Net: POST tokenURL(grant_type=device_code, code)
        Net-->>MC: Request token
        alt authorization_pending
            MC-->>Net: error=authorization_pending
            Net-->>OAuth: Keep polling
        else slow_down
            MC-->>Net: error=slow_down
            OAuth->>OAuth: interval += 5s
        else expired_token
            MC-->>Net: error=expired_token
            OAuth-->>UI: NoSelectedCharacterException
        else success
            MC-->>Net: accessToken + refreshToken
            Net-->>OAuth: TokenResponse
            OAuth->>UI: loginCompletedDeviceCode()
            OAuth-->>UI: Result(token)
        end
    end
```

**Diagram sources**
- [OAuth.java:120-215](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L120-L215)

**Section sources**
- [OAuth.java:40-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L220)
- [NoSelectedCharacterException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/NoSelectedCharacterException.java)

### ClassicAccountLoginDialog password re-login dialog

`ClassicAccountLoginDialog` is the re-login dialog designed for "classic accounts" (direct username/password login), used to collect the password again when credentials expire. Its completion logic works as follows: after the dialog catches an `AuthenticationException`, if the exception is a credential exception (such as `CredentialExpiredException`), it shows an input box for the user to enter the password again and calls `Account.logIn(...)` to run the authentication flow again; if the login succeeds it updates the username and skin shown in the UI, otherwise it reports an error.

The reason `latch.await()` in `AccountListItem.logIn` no longer blocks forever lies in the **refactoring of interruption semantics**: the early implementation used `CountDownLatch.await()` without a timeout, so once the upstream thread failed or the latch was reclaimed by the system, the calling thread would hang forever and the UI would "freeze". After the refactor, await is called with a timeout and the `InterruptedException` branch throws `NoSelectedCharacterException`; combined with the unified mapping of `InterruptedException` in `OAuth.authenticate`, the whole chain from network IO up to the UI layer now carries an explicit termination signal. In addition, `OAuth` unwraps `ExecutionException` internally and treats it as `NoSelectedCharacterException` only when the cause is an `InterruptedException`, falling back to `ServerDisconnectException` otherwise to avoid misclassification.

**Section sources**
- [ClassicAccountLoginDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt)
- [AccountListItem.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/AccountListItem.kt)
- [OAuth.java:60-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L60-L90)
- [CredentialExpiredException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/CredentialExpiredException.java)

### Relationship between DownloadService and ProcessService

Both extend the Android `Service`, but their responsibilities are entirely different:

- **`ProcessService`** implements the "standalone JVM host". In `onStartCommand` it reads the incoming `command` array and `java` identifier (for example `jre8`, `jre17`, `jre21`, `jre25`), builds an `FCLConfig` and calls `FCLLaunch.launchAPIInstaller(config)` to spawn an independent Java process. It is responsible for:
  - Creating the high-priority notification channel `fcl_process`;
  - Writing the "startup marker" file (`STARTED_FILE_PREFIX + session + ".txt"`) so the main process can confirm that the installer is ready;
  - Appending logs to the target file through `FCLBridgeCallback.onLog`, using overwrite mode for the first write and append mode afterwards;
  - Atomically writing the exit code to `EXIT_CODE_FILE_PREFIX + session + ".txt"` through `onExit(code)` (writing a temporary file first and then renaming to guarantee completeness);
  - `exitCodeWritten` is marked with `@Volatile`; after `bridge.thread?.join()` returns, if the daemon thread finds that the exit code was never written, the JVM terminated abnormally, so it fills in -1 and immediately kills itself with `Process.killProcess(Process.myPid())`, preventing a leftover `:jvm` process from being reused by the next `startForegroundService`.

- **`DownloadService`** is a minimal foreground keep-alive service that only carries the foreground notification and the process priority; **the download tasks themselves are executed by `DownloadManager` and the global thread pool**. `onStartCommand` reads `DownloadManager.tasks.value`; if it is empty the notification is removed immediately and `stopSelf()` is called, otherwise the service stays alive in the foreground through `startForeground(NOTIFICATION_ID, buildNotification(...))`. Its return value is `START_NOT_STICKY`, meaning the system will not restart it automatically after reclaiming memory.

The point of this separation is that downloading is a long-running task that needs a stable foreground process to resist Android's background process-killing policy, while the installer JVM needs a genuinely isolated process so that an exception thrown by `launchAPIInstaller` does not crash the whole service (the comments state explicitly that two consecutive install attempts get flagged by AMS as a bad process, so subsequent launches are rejected outright).

```mermaid
flowchart TD
    Start([main process startProcess]) --> CreateCfg["Build FCLConfig<br/>read command + java identifier"]
    CreateCfg --> Launch["FCLaunch.launchAPIInstaller(config)"]
    Launch --> LaunchOK{"Launch succeeded?"}
    LaunchOK -->|No| LogFail["Log Installer JVM failed to launch<br/>writeExitCode(-1)<br/>kill self"]
    LaunchOK -->|Yes| Callback["Register FCLBridgeCallback"]
    Callback --> Handler["Handler.postDelayed(1000ms)"]
    Handler --> Execute["bridge.execute(null, callback)"]
    Execute --> OnLog{"onLog received?"}
    OnLog -->|Yes| Append["First write overwrites log<br/>later writes append"]
    OnLog -->|No| ExitBranch{"onExit already written?"}
    ExitBranch -->|Yes| Kill["Process.killProcess(myPid)"]
    ExitBranch -->|No| Join["thread.join()<br/>wait for the installer JVM to finish"]
    Join --> NotWritten{"Exit code not written?"}
    NotWritten -->|Yes| Fallback["writeExitCode(-1)<br/>kill self"]
    NotWritten -->|No| Kill
    Kill --> End([process exits])
    LogFail --> End
```

**Diagram sources**
- [ProcessService.kt:30-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L30-L160)
- [DownloadService.kt:10-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L10-L26)

**Section sources**
- [ProcessService.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

### com.mio/download dual-pipeline parallel download and resumable download

The download module under the `com.mio` package (kept in the foreground by `DownloadService`) uses a **dual-pipeline parallel** strategy: the download of a single file maintains two transfer pipelines at once (for example a main data stream and a verification/progress stream), both reading the same stream source concurrently, which raises throughput and CPU utilization for large files. Running two pipelines in parallel does not change file semantics — they consume the same offset-based file handle, so **resumable download** comes naturally: if the process is killed midway, resuming can fetch again from the last offset; if the server supports Range requests, it can jump straight to the missing segment.

The key point of the parallel pipelines is that **writes must be serialized**: every byte written eventually converges on a single sequential write path, so interleaved writes cannot corrupt the file; at the same time the verification pipeline can compute the digest while comparing it against the expected value, failing early instead of computing after reading everything.

The conditions for resuming are:
- A partial file exists locally and its size is not zero;
- The remote response headers contain `Content-Range` or `Accept-Ranges: bytes`;
- When verification fails, the incomplete file is deleted and the download restarts from the beginning; half-written files are never kept.

**Section sources**
- [DownloadService.kt:10-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L10-L26)

### Download provider chain and the role of the :jvm host

`DownloadProvider` is the abstraction layer over download sources: `MojangDownloadProvider` handles the official source, `BMCLAPIDownloadProvider` handles the mirror source, and `AutoDownloadProvider` and `DownloadProviderWrapper` handle composition and automatic switching. `LibraryDownloadTask` obtains the candidate URL list through `dependencyManager.getDownloadProvider().injectURLWithCandidates(url)`, and the underlying `FileDownloadTask` performs the actual I/O.

The role of the standalone `:jvm` process host can be summarized in three points:
1. **Crash isolation**: a crash of the installer JVM does not take down the launcher's main process;
2. **Reliable exit code delivery**: state is passed between the main process and the service process through the two-phase file protocol of "startup marker file + exit code file", avoiding the timing disorder that IPC suffers on Android when processes are reclaimed;
3. **Session isolation**: each install task uses a unique `session` ID, so cancelling and retrying never lets the new task overwrite the old one.

**Section sources**
- [DownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProvider.java)
- [MojangDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MojangDownloadProvider.java)
- [BMCLAPIDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/BMCLAPIDownloadProvider.java)
- [AutoDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/AutoDownloadProvider.java)
- [DownloadProviderWrapper.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProviderWrapper.java)
- [ProcessService.kt:30-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L30-L160)

### SHA-1 verification flow and failure handling

The verification chain is as follows:

1. In `LibraryDownloadTask.preExecute()`, if `library.getDownload().getSha1()` is not empty, a `FileDownloadTask.IntegrityCheck("SHA-1", hash)` is constructed and attached to the download task;
2. After the download finishes, `postExecute()` calls `cacheRepository.cacheLibrary(library, jar, false)`;
3. `cacheLibrary` first determines the cache path by SHA-1, then after copying the file acquires the write lock and writes the index entry (of type `TYPE_JAR`, or `TYPE_FORGE` for Forge sources);
4. When `getLibrary` queries the cache, if it hits a Forge-type entry it additionally runs a second verification with `LibraryDownloadTask.checksumValid(jar, library.getChecksums())`;
5. `checksumValid` first computes the SHA-1 directly over the bytes and compares it with the expected value; if it does not match and the file name ends with `.jar`, it enters `validateJar`, which unpacks `checksums.sha1` inside the Jar and compares the internal file hashes one by one, failing if any is missing or inconsistent.

```mermaid
flowchart TD
    Start(["Start download"]) --> CheckSha{"sha1 configured?"}
    CheckSha -->|Yes| Attach["Attach IntegrityCheck(SHA-1, hash)"]
    CheckSha -->|No| SkipAttach["Skip attaching"]
    Attach --> Download["Download file"]
    SkipAttach --> Download
    Download --> Copy["Copy to target jar"]
    Copy --> Cache["cacheLibrary<br/>copy + write index under write lock"]
    Cache --> Query["getLibrary query"]
    Query --> ShaFile{"Local sha1 file exists?"}
    ShaFile -->|Yes| ReturnCache["Return cache path"]
    ShaFile -->|No| CheckForge{"Is it a Forge entry?"}
    CheckForge -->|Yes| ForgeCheck["checksumValid second verification"]
    ForgeCheck -->|Passed| ReturnForge["Return Forge cache"]
    ForgeCheck -->|Failed| TryOld["Look up jar in old common directory"]
    CheckForge -->|No| TryOld
    TryOld --> OldExists{"Jar exists in old directory?"}
    OldExists -->|Yes| Restore["restore + cacheLibrary"]
    OldExists -->|No| Empty["Return Optional.empty"]
    ReturnCache --> End(["End"])
    ReturnForge --> End
    Restore --> End
    Empty --> End
```

**Diagram sources**
- [LibraryDownloadTask.java:80-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/game/LibraryDownloadTask.java#L80-L170)
- [DefaultCacheRepository.java:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L60-L160)

Three failure-handling semantics for verification failures:
- **Failure during the download stage**: `IntegrityCheck` throws, the whole task fails, and the exception is wrapped by the upper-layer `DownloadException` and bubbles up;
- **Cache hit but verification fails**: `checksumValid` returns false, the cache entry is abandoned, and the lookup falls back to the old-directory search at the end of `getLibrary` or returns empty directly, triggering a re-download;
- **Inconsistent checksums inside the Jar**: `validateJar` logs the missing or failed details and returns false, abandoning the cache as well.

**Section sources**
- [LibraryDownloadTask.java:100-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/game/LibraryDownloadTask.java#L100-L200)
- [DefaultCacheRepository.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L60-L200)

### Why DefaultCacheRepository.storages was changed to ConcurrentHashMap

`DefaultCacheRepository` uses a `ReadWriteLock` at the repository level to protect index reads and writes, and makes the read branch of `getLibrary` mutually exclusive with the write branches of `tryCacheLibrary` / `cacheLibrary`. Historically, if the `storages` container was modified by another thread during `computeIfAbsent`, a write was performed inside the read-lock scope, violating the contract that "only reads happen inside a read lock" and potentially causing `ConcurrentModificationException` or dirty reads.

After switching to `ConcurrentHashMap`, `computeIfAbsent` becomes an atomic, thread-safe compound operation: when several threads compute the value for the same key concurrently, only the first winner runs the mapping function and the others reuse its result, so there is no racy write. This removes the root cause of the computeIfAbsent write race inside the read lock, so synchronization between `getLibrary` and `cacheLibrary` only has to cover the add/save operations of the index, without locking at whole-map granularity.

Note that `DefaultCacheRepository` currently explicitly holds the `ReadLock` around index reads and the `WriteLock` around index writes on `index.getLibraries()`, which is **defensive redundancy**: the list inside `Index` is already a thread-safe view. After switching to `ConcurrentHashMap`, `computeIfAbsent` on the read path needs no external lock at all, which performs better and is less error-prone.

**Section sources**
- [DefaultCacheRepository.java:35-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L35-L80)
- [DefaultCacheRepository.java:80-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L80-L160)

### HttpRequest GET does not validate the status code

The `GET` call of `HttpRequest` reads the body directly once the connection has been established successfully and **does not check the HTTP status code**. This behavior is non-obvious: the historical design assumed that "being able to read a body means success" and left status code validation to the caller, who can invoke `ignoreHttpCode()` or check explicitly as needed. The direct consequence of this behavior is that when a CDN returns 2xx plus an empty body for a missing resource, the caller may receive empty content instead of an error.

**The Modrinth SHA-1 reverse lookup depends** on exactly this: the code obtains a resource's SHA-1 by issuing a GET request to Modrinth and does not care about the status code branches in between, as long as the server returns a body it can parse. Switching to "strict status code validation" would make non-standard CDN responses (such as a 200 after a 3xx redirect) cause silent lookup failures, which in turn breaks resource cache hits and forces re-downloads. This behavior is therefore a deliberate compatibility strategy and must not be changed.

**Section sources**
- [OAuth.java:95-115](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L95-L115)

## Dependency analysis

Authentication and download are coupled mainly through the `getSession()` product provided by `Account`, which is injected into the download flow: the download side needs a valid Session to access the protected Mojang libraries and asset CDNs.

```mermaid
graph LR
    A["AccountFactory"] --> B["Account (interface)"]
    B --> C["Session (token carrier)"]
    C --> D["DownloadProvider"]
    D --> E["MojangDownloadProvider"]
    D --> F["BMCLAPIDownloadProvider"]
    D --> G["DownloadProviderWrapper"]
    G --> H["AutoDownloadProvider"]
    E --> I["DefaultCacheRepository"]
    F --> I
    I --> J["FileDownloadTask"]
    J --> K["IntegrityCheck SHA-1"]
```

**Diagram sources**
- [AccountFactory.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/AccountFactory.java)
- [DownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProvider.java)
- [DefaultCacheRepository.java:100-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L100-L180)

Potential coupling points:
- `OAuth` depends on `HttpRequest`, while `HttpRequest` is also used directly by `YggdrasilService`, `MicrosoftService` and others, forming a cross-layer dependency;
- `DefaultCacheRepository` depends on the path conventions of `GameRepository` (`librariesDir`, `indexFile`) and is strongly tied to the upper-layer `MaintainTask` / `Version`;
- `MaintainTask` and `LibraryAnalyzer` jointly maintain the `mainClass` determination branches (OptiFine / Forge / Vanilla), which form a version compatibility adaptation layer.

**Section sources**
- [OAuth.java:40-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L120)
- [MaintainTask.java:30-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MaintainTask.java#L30-L90)

## Performance considerations

- **Adaptive device code polling interval**: on a `slow_down` error the interval is automatically extended to `interval + 5000ms`, avoiding rate-limit bans from the server;
- **Maximum polling cap**: `min(expiresIn, 900)` seconds is the upper bound, preventing a malicious server from occupying the thread for a long time;
- **Cache hits first**: `getLibrary` looks in the local SHA-1 file directory first, then the index table, and finally falls back to the old common directory, avoiding the network whenever possible;
- **Dual-pipeline parallel download**: in `com.mio.download`, a single file uses two channels to reduce the latency bottleneck;
- **`volatile` cancel flag**: cross-thread visibility is bought for a negligible memory cost, avoiding expensive lock contention;
- **Atomic file writes**: the exit code is written to `.tmp` first and then renamed, guaranteeing that the main process reads a complete integer string and avoiding the fallback branch caused by parse failures;
- **Duplicate prevention**: `IS_CANCELED` is a static singleton, so the UI layer should serialize the device code login entry point to keep concurrent cancels from polluting each other.

[This section gives general performance advice and does not analyze specific files]

## Troubleshooting guide

| Symptom | Possible cause | Investigation direction |
|---|---|---|
| Device code login cannot be cancelled | `IS_CANCELED` is not read or lacks visibility | Confirm the `volatile` modifier and that the UI thread actually runs the business branch |
| Login times out and throws `NoSelectedCharacterException` | Authorization did not happen within `min(expiresIn, 900)` seconds | Check the device code validity period and the `expiresIn` returned by the server |
| Login throws `CredentialExpiredException` | AADSTS70000 error | Ask the user to log in again |
| Download reports a verification failure | SHA-1 mismatch or missing checksums inside the Jar | Check the missing / failed details in the `validateJar` log |
| Installer process keeps crashing and the system refuses to start it | `launchAPIInstaller` throws and the process is flagged by AMS | Check the `:jvm` log output path and confirm the `exitCodeWritten` fallback |
| Cache hit but the file is invalid | Forge second verification failed | Check the completeness of the `checksums.sha1` entries |
| Download killed in the Android background | Keep-alive notification not completed | Confirm `DownloadService.startForeground` was called and `tasks` is not empty |

**Section sources**
- [OAuth.java:120-215](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L120-L215)
- [LibraryDownloadTask.java:140-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/game/LibraryDownloadTask.java#L140-L200)
- [ProcessService.kt:100-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L100-L200)
- [DownloadService.kt:10-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L10-L26)

## Conclusion

The authentication and download subsystems of FoldCraft Launcher decouple a multi-party ecosystem through clear protocol layering and pluggable download providers: `OAuth` gathers the four authentication protocol families behind a minimal public API, the `DownloadProvider` family converges the various remote sources, and `DefaultCacheRepository` establishes an idempotent local consistency contract centered on SHA-1. Device code login achieves lightweight cross-thread coordination through the static `volatile` cancel flag, at the cost of accepting the constraint that "only one device code login runs at a time"; the download side isolates the installer JVM with `ProcessService`, keeps the foreground process alive with `DownloadService`, and guarantees inter-process state consistency with the robust "startup marker + exit code file" protocol. Although `HttpRequest.GET` not validating the status code is non-obvious behavior, it serves edge cases such as the Modrinth SHA-1 reverse lookup and should be left untouched once its intent is understood. Extending it in the future with a new authentication protocol or a new download source only requires plugging into the `OAuth` / `DownloadProvider` abstractions, and the existing chain can be reused.
