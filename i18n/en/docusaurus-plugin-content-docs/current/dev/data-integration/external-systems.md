---
title: "External system integration"
sidebar_label: "External system integration"
---

# External system integration

<cite>

**Files referenced in this document**
- [OAuth.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java)
- [ClassicAccount.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/ClassicAccount.java)
- [ClassicAccountLoginDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt)
- [YggdrasilService.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilService.java)
- [YggdrasilProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilProvider.java)
- [CurseForgeRemoteModRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java)
- [CurseAddon.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseAddon.java)
- [ModrinthRemoteModRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthRemoteModRepository.java)
- [TerracottaAndroidAPI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java)
- [TerracottaVPNService.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java)
- [build.gradle.kts (Terracotta)](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts)
- [TouchController.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt)
- [HttpServer.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/io/HttpServer.java)
- [YggdrasilServer.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/offline/YggdrasilServer.java)
- [ZipFileSystem.build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [java.nio.file.spi.FileSystemProvider](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider)
- [AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)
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
10. [Appendix](#appendix)

## Introduction

This chapter focuses on how FoldCraftLauncher (FCL) connects to "external systems". It is not a purely local feature: it gathers several third-party capabilities into the launcher, including authentication protocols, mod resource platforms, LAN mesh networking, device input proxying, optional RPC dependencies and a built-in HTTP service. Understanding these integration points helps maintainers locate typical problems such as "login failure", "mod search returns no results", "mesh networking cannot be established", "touch proxy does not respond" and "local service port conflict".

One point deserves emphasis: a large number of HTTP calls in this repository (authentication endpoints, the CurseForge API, the Modrinth API) are built on the in-house `HttpRequest` wrapper rather than okHttp, while NanoHTTPD is used only for the local loopback HTTP service. This document describes everything strictly on the basis of source code evidence.

## Project structure

External system integration is spread over several packages by responsibility; among them Terracotta and ZipFileSystem are standalone Gradle modules that are explicitly included by `settings.gradle.kts`.

```mermaid
graph TB
    subgraph "Application layer"
        FCL["FCL main module<br/>Android app"]
    end

    subgraph "Standalone library modules"
        TERRACOTTA["Terracotta<br/>net.burningtnt.terracotta"]
        ZIPFS["ZipFileSystem<br/>com.sun.nio.zipfs"]
        LWJGL_MODULE["LWJGL prepackaged module"]
    end

    subgraph "Authentication protocols"
        OAUTH["OAuth / Microsoft OAuth<br/>IS_CANCELED device code"]
        YGG["YggdrasilService / Provider"]
        AUTHLIB["AuthlibInjector compatible endpoint"]
        OFFLINE["Offline Yggdrasil emulator"]
    end

    subgraph "Resource platforms"
        CF["CurseForge repository<br/>CurseForgeRemoteModRepository"]
        MR["Modrinth repository<br/>ModrinthRemoteModRepository"]
        REMPOS["RemoteModRepository interface"]
    end

    subgraph "Network and mesh networking"
        EASYTIER["EasyTier + Terracotta JNI<br/>TerracottaAndroidAPI"]
        VPN["TerracottaVPNService<br/>android.net.VpnService"]
        NANOHTTPD["NanoHTTPD local HttpServer"]
    end

    subgraph "Input proxy"
        TOUCH["TouchController proxy client<br/>UnixSocketTransport"]
    end

    FCL --> OAUTH
    FCL --> YGG
    FCL --> AUTHLIB
    FCL --> OFFLINE
    FCL --> CF
    FCL --> MR
    FCL --> EASYTIER
    FCL --> TOUCH
    FCL --> NANOHTTPD
    EASYTIER --> TERRACOTTA
    VPN --> EASYTIER
    CF --> REMPOS
    MR --> REMPOS
    FCL --> ZIPFS
    FCL --> LWJGL_MODULE
```

**Diagram sources**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

**Section sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

## Core components

The core abstractions of the external integrations fall into four categories:

| Category | Core implementation classes | Responsibility summary |
| --- | --- | --- |
| Authentication protocols | `OAuth`, `YggdrasilService`, `AuthlibInjectorAccount`, `OfflineAccount` | Connects to Mojang/Microsoft OAuth, Yggdrasil compatible endpoints, authlib-injector private endpoints and the offline signing server |
| Resource sources | `CurseForgeRemoteModRepository`, `ModrinthRemoteModRepository`, `CurseAddon` | Searches, pages and validates mods over HTTP APIs and converts them into `RemoteMod` |
| LAN mesh networking | `TerracottaAndroidAPI`, `TerracottaVPNService` | Starts the Rust EasyTier backend through JNI and opens the tunnel together with `VpnService` |
| Input proxy | `TouchController` | Acts as a device input proxy, forwarding touch events to a remote Java process over a Unix socket |

There are also two infrastructure-level integrations: the built-in NanoHTTPD local HTTP service (used by Yggdrasil offline mode), and `ZipFileSystem`, which exposes the OpenJDK zipfs SPI (providing `java.nio.file.spi.FileSystemProvider` as a standalone module).

**Section sources**
- [OAuth.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L1-L200)
- [YggdrasilService.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilService.java#L1-L200)
- [CurseForgeRemoteModRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java#L1-L200)
- [TerracottaAndroidAPI.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L1-L200)

## Architecture overview

The diagram below shows the main call paths between the external systems and the launcher, highlighting the three main lines of authentication, resources and networking.

```mermaid
sequenceDiagram
    participant User as "User"
    participant UI as "Account UI / ClassicAccountLoginDialog"
    participant OAuth as "OAuth"
    participant MS as "Microsoft OAuth endpoint"
    participant Ygg as "YggdrasilService"
    participant AuthServ as "Yggdrasil authentication server"
    participant CF as "CurseForge API"
    participant MR as "Modrinth API"
    participant TJ as "TerracottaAndroidAPI"
    participant JNI as "Terracotta JNI / EasyTier"
    participant VPN as "TerracottaVPNService / VpnService"

    User->>UI: Trigger account login
    alt Mojang / Microsoft
        UI->>OAuth: authenticate(AUTHORIZATION_CODE or DEVICE)
        OAuth->>MS: Request authorization code or device code
        MS-->>OAuth: Return code / deviceCode + verificationURI
        OAuth->>MS: Poll tokenURL to exchange for accessToken
        MS-->>OAuth: accessToken + refreshToken
    else Yggdrasil / authlib-injector
        UI->>Ygg: authenticate(username, password, clientToken)
        Ygg->>AuthServ: POST authenticationURL
        AuthServ-->>Ygg: Return session
    end

    UI->>CF: search(gameVersion, category, pageOffset, pageSize)
    CF-->>UI: SearchResult (with paging totalCount)

    UI->>MR: search(query, facets, offset, limit)
    MR-->>UI: ProjectSearchResult(totalHits)

    UI->>TJ: initialize(context, callback)
    TJ->>JNI: start0(baseDir, logFd)
    TJ->>VPN: on onStartVpnService()
    VPN->>JNI: getPendingVpnServiceRequest().startVpnService(builder)
    JNI-->>VPN: ParcelFileDescriptor (TUN interface)
    VPN-->>JNI: Establish VpnService
    JNI-->>TJ: stateProperty change notification
```

**Diagram sources**
- [OAuth.java:88-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L88-L170)
- [YggdrasilService.java:70-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilService.java#L70-L160)
- [CurseForgeRemoteModRepository.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java#L120-L200)
- [ModrinthRemoteModRepository.java:80-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthRemoteModRepository.java#L80-L140)
- [TerracottaAndroidAPI.java:140-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L140-L200)
- [TerracottaVPNService.java:70-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java#L70-L130)

## Detailed component analysis

### Authentication protocols: Mojang OAuth, authlib-injector and device code login

#### OAuth and device code flow

The `OAuth` class centrally defines the four Microsoft OAuth endpoints (authorization URL, access token URL, device code URL, token URL) and exposes them through the `MICROSOFT` singleton. The key to device code login lies in `authenticateDevice(Options)`:

1. Request a device code from `deviceCodeURL` with `client_id` + `scope`;
2. Show `userCode` and `verificationURI` through a callback and open the browser;
3. Initialize the global cancellation flag `IS_CANCELED = false`;
4. Enter the loop: if `IS_CANCELED` is set by the UI thread, throw `CancellationException` and exit; otherwise request `tokenURL` every `interval` seconds and handle the three states `authorization_pending`, `expired_token` and `slow_down`;
5. The timeout threshold is `min(deviceTokenResponse.expiresIn, 900)` seconds, and a timeout throws `NoSelectedCharacterException`.

`IS_CANCELED` is declared `volatile`, and its comment states explicitly: **the UI thread sets it while the polling thread reads it, so visibility must be guaranteed; only one device code login is supported at a time**. This is important background for the fix of the cross-thread visibility problem — under the Java memory model a shared boolean that is not `volatile` is invisible to another thread, which leads to the symptom of "already cancelled but still polling".

The authorization code mode `authenticateAuthorizationCode` follows the standard authorization_code flow: start a local session service, open the browser with `response_type=code`, wait for the callback to obtain the code, then exchange it for a token with `grant_type=authorization_code`, converting every JSON deserialization failure into `ServerResponseMalformedException`.

#### Resolution of Yggdrasil compatible endpoints

`YggdrasilService` is a unified upper-layer wrapper over any `YggdrasilProvider`. The `YggdrasilProvider` interface exposes only URL generation methods (authentication, refresh, validation, invalidation, skin upload, property retrieval), while the concrete address resolution is pushed down into the provider implementation (such as a custom authlib-injector endpoint). This allows FCL to talk both to the official servers and to any third-party private server compatible with the Yggdrasil protocol.

Key interactions include:

- `authenticate(username, password, clientToken)`: builds a request body containing agent, username, password, clientToken and requestUser, and sends it to `authenticationURL`;
- `refresh(accessToken, clientToken, selectedProfile)`: supports optionally switching the profile, and throws `ServerResponseMalformedException` when the profile does not match;
- `validate` / `invalidate`: uses `ForbiddenOperationException` to distinguish "insufficient permission" from ordinary errors;
- `uploadSkin`: uses a `PUT` request and uploads model and file as multipart/form-data;
- `getCompleteGameProfile(uuid)`: fetches the complete profile including the skin through the properties URL, caching it internally with `ObservableOptionalCache` and deduplicating by UUID.

#### When the password re-login dialog is triggered

`ClassicAccount` is the abstract base class of the Classic account system and declares the abstract method `logInWithPassword(password)`. Its comment explains that when the credentials expire, the authentication server requires the credentials to be refreshed with the password. This means the method is the "secondary authentication entry point triggered by a server-side rejection after the credentials have expired".

`ClassicAccountLoginDialog` is exactly the UI carrier of this scenario:

- The constructor parameters carry the `ClassicAccount` to re-login and the success/failure callbacks;
- The layout root is fixed at 400dp × WRAP_CONTENT, because shrinking to content by default would render it as a clump;
- On clicking login it first validates that the password is not empty, then disables the buttons to prevent duplicate submission and runs `account.logInWithPassword(password)` asynchronously;
- On success it invokes the `success.accept(authInfo)` callback and closes the dialog; on failure it logs the error and shows an `FCLAlertDialog` with the localized error message, while restoring the button state.

This dialog is a top-level business Dialog whose lifecycle is not managed by an Activity, so it explicitly calls `setCancelable(false)` and is responsible for its own `dismiss()`.

```mermaid
flowchart TD
    Start(["Credential expired exception received"]) --> ShowDialog["Show ClassicAccountLoginDialog"]
    ShowDialog --> CheckPwd{"Is the password empty?"}
    CheckPwd -->|Yes| ShowHint["Show input_hint_not_empty hint"]
    CheckPwd -->|No| DisableBtn["Disable login/cancel buttons"]
    DisableBtn --> AsyncLogin["Task.supplyAsync(account.logInWithPassword)"]
    AsyncLogin --> Result{"Succeeded?"}
    Result -->|Success| Callback["success.accept(AuthInfo)"]
    Callback --> Dismiss["dismiss()"]
    Result -->|Failure| LogError["LOG.log(INFO, Failed to login with password)"]
    LogError --> ShowAlert["Show FCLAlertDialog with Accounts.localizeErrorMessage"]
    ShowAlert --> Reenable["Restore button state"]
```

**Diagram sources**
- [ClassicAccountLoginDialog.kt:33-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt#L33-L77)
- [ClassicAccount.java:15-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/ClassicAccount.java#L15-L29)

**Section sources**
- [OAuth.java:30-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L30-L200)
- [YggdrasilService.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilService.java#L60-L200)
- [YggdrasilProvider.java:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilProvider.java#L1-L58)
- [ClassicAccount.java:15-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/ClassicAccount.java#L15-L29)
- [ClassicAccountLoginDialog.kt:1-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt#L1-L77)

### Resource source integration: CurseForge and Modrinth

#### CurseForgeRemoteModRepository

This class implements the `RemoteModRepository` interface and is the unified entry point of all CurseForge queries. Its key behaviours are as follows:

- **Credential injection**: `withApiKey(request)` checks whether the target URL starts with `https://api.curseforge.com` and appends the `X-API-KEY` header when the in-app configuration string is not empty. Availability is decided by `isAvailable()`, which checks that the API key is not equal to `"null"`.
- **Search paging**: `search(...)` assembles parameters such as `gameId=432`, `classId` (section), `categoryId`, `gameVersion`, `searchFilter`, `sortField`, `sortOrder`, `index` (page offset × page size) and `pageSize`; it calls `downloadProvider.injectURLWithCandidates` to support retrying multiple candidate addresses.
- **Total page calculation**: `calculateTotalPages` uses `Math.ceil(totalCount / pageSize)` and caps `totalCount` with `min(totalCount, 10000)`, avoiding the integer overflow caused by extremely large result counts.
- **Relevance ranking**: search results first go through a regular expression that removes whitespace, punctuation and case differences (`normalizeRelevanceKey`); an exact match scores 3_000_000 points, a prefix hit scores 2_000_000 points, and the rest are scored by Levenshtein distance, with an extra bonus for the name tokens that match the query word (`WORD_PERFECT_MATCH_WEIGHT`).
- **File fingerprint**: `calculateFingerprint(Path)` strips whitespace characters (`0x9/0xa/0xd/0x20`) and then performs two streaming passes with MurmurHash2, using a 1MB buffer to avoid OOM on large files; the result is written into `RemoteModCache` under the `cf:fp:` prefix as a permanent cache entry.
- **Reverse lookup APIs**: `getRemoteVersionByLocalFile` and `matchFingerprints` call `/v1/fingerprints/432`; two known hash values are hard-coded as skipped (corresponding to the historical issues of 1.20.1 Forge GeckoLib and wonderland.jar, see the issue number comments in the code).
- **Details and versions**: `getModById`, `getModFile` and `getRemoteVersionsById` all use cache keys with different TTLs (`cf:mod:`, `cf:file:`, `cf:ver:`), and version list requests force `pageSize=10000`.
- **Category tree reconstruction**: `getCategoriesImpl` fetches a flat list, and `reorganizeCategories` recursively rebuilds the hierarchical tree by `parentCategoryId`, discarding entries whose parent does not exist.
- **Static instances**: it exposes singletons such as `MODS`, `MODPACKS`, `RESOURCE_PACKS`, `WORLDS`, `CUSTOMIZATIONS` and `SHADER_PACKS`.

The download pipeline linkage shows up as follows: `CurseAddon.LatestFile.downloadUrl()` falls back to the ForgeCDN direct link `https://edge.forgecdn.net/files/{id/1000}/{id%1000}/{fileName}` when the official response is empty; `loadDependencies` iterates over `dependencies`, keeps only those with `relationType==3` (RECOMMENDED), and then resolves the complete dependencies through `modRepository.getModById`.

#### CurseAddon data model

`CurseAddon` is a Kotlin record implementing `RemoteMod.IMod`. It maps the raw CurseForge fields onto FCL internal types:

- The `DependencyType` mapping table `RELATION_TYPE` maps relation numbers 1~6 to embedded/optional/required/tool/incompatible/include;
- `LatestFile.toVersion()` infers `Beta`/`Alpha`/`Release` from `releaseType` and maps the game version name to `ModLoaderType.FABRIC/FORGE/QUILT/NEO_FORGED`;
- The class comment states explicitly: on Android D8 desugars the record into an ordinary class, and Gson deserialization instantiates it directly through Unsafe without running any constructor — therefore the fallback logic for missing components cannot be relied upon, and no derived state may be held (the hierarchical tree is assembled by the repository implementation).

```mermaid
classDiagram
    class RemoteModRepository {
        <<interface>>
        +getType() Type
        +search(...) SearchResult
        +getModById(id) RemoteMod
        +getModFile(modId,fileId) RemoteMod.File
        +getRemoteVersionsById(id) Stream
        +getCategories() Stream
        +getRemoteVersionByLocalFile(file,path) Optional
    }

    class CurseForgeRemoteModRepository {
        -String PREFIX
        -String apiKey
        -Type type
        -int section
        +isAvailable() boolean
        +search(...) SearchResult
        +getModById(id) RemoteMod
        +getRemoteVersionsById(id) Stream
        +getCategories() Stream
        +calculateFingerprint(path) long
        +matchFingerprints(list) Map
        +getModFile(modId,fileId) RemoteMod.File
    }

    class CurseAddon {
        +int id
        +int gameId
        +String name
        +String slug
        +List latestFiles
        +toMod() RemoteMod
        +loadDependencies(repository) List
        +loadVersions(repository) Stream
        +loadScreenshots(repository) List
    }

    class RemoteMod {
        <<interface>>
        +IMod IMod
        +IVersion IVersion
    }

    RemoteModRepository <|.. CurseForgeRemoteModRepository
    CurseForgeRemoteModRepository --> CurseAddon : "Deserialized into"
    CurseAddon ..|> RemoteMod.IMod : "Implements"
```

**Diagram sources**
- [CurseForgeRemoteModRepository.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java#L60-L200)
- [CurseAddon.java:25-198](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseAddon.java#L25-L198)

#### ModrinthRemoteModRepository

The Modrinth implementation is symmetric to it but uses completely different API semantics:

- **Paging parameters**: search requests use `offset` (page offset × page size) and `limit` (page size), and sorting converts the enum into `newest/relevance/updated/downloads` through `convertSortType`;
- **Filtering**: parameters are passed through the `facets` array in forms such as `project_type:{type}`, `versions:{gameVersion}` and `categories:{categoryId}`;
- **Candidate retry**: it likewise tries multiple addresses through `DownloadProvider.injectURLWithCandidates`, and throws an exception or aggregates suppressed exceptions when all of them fail;
- **File reverse lookup**: `getRemoteVersionByLocalFile` computes the SHA-1 of the local file and then requests `/v2/version_file/{sha1}?algorithm=sha1`. **Both 404 and `FileNotFoundException` are treated as negative results and cached permanently** — the code comment points out in particular that `HttpGetRequest` does not check the status code, so 404/410 make `getInputStream` throw `FileNotFoundException`; they must be recorded as negative cache entries, otherwise every scan would repeat a wasted lookup;
- **Batch reverse lookup**: `matchFilesBySha1` calls `/v2/version_files` and prefers the file marked `primary()`, falling back to the first one when there is none;
- **Details and versions**: `getModById` and `getRemoteVersionsById` likewise use the two-level cache `TTL_DETAIL`/`TTL_VERSIONS`, and strip the `local-` prefix from the incoming ID.

**Section sources**
- [CurseForgeRemoteModRepository.java:1-453](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java#L1-L453)
- [CurseAddon.java:1-198](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseAddon.java#L1-L198)
- [ModrinthRemoteModRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthRemoteModRepository.java#L1-L200)

### LAN multiplayer: EasyTier + Terracotta JNI

#### Terracotta Android Library build configuration

`Terracotta/build.gradle.kts` is a pure Android Library module:

| Configuration item | Value |
| --- | --- |
| `namespace` | `net.burningtnt.terracotta` |
| `compileSdk` | From `libs.versions.compileSdk` |
| `minSdk` | From `libs.versions.minSdk` |
| targetSdk | From `libs.versions.targetSdk` (lint configuration) |
| `defaultConfig.release.isMinifyEnabled` | `false` |
| `fordebug` build type | Created from the `debug` build type |
| `sourceCompatibility` / `targetCompatibility` | `JavaVersion.VERSION_17` |
| Dependencies | `appcompat` |

`settings.gradle.kts` includes this module through `include(":Terracotta")`.

#### JNI bridging responsibilities

`TerracottaAndroidAPI` lives inside this module and bridges the Java ↔ Rust native layer:

- The static block sets the `net.burningtnt.terracotta.native_location` system property to the binary path of the current class, and then calls `System.loadLibrary("terracotta")`;
- `initialize(Context, VpnServiceCallback)` initializes synchronously: it validates that the context and the callback are non-null, forbids repeated initialization, creates the `rs` subdirectory under the application directory and prepares `application.log`, and finally calls `start0(baseDir, logFd)` and returns `Metadata` (containing the terracotta/easytier version numbers and the compile timestamp);
- It stays thread safe externally, and all methods may be called concurrently;
- It provides hook methods such as `getState()`, `setWaiting()`, `setGuesting()` and `setScanning()` to expose the native state;
- It keeps the pending `VpnServiceRequest` in the static volatile reference `pendingRequest`.

#### vpn_service subscription and cooperation with android.net.VpnService

`TerracottaVPNService` extends `android.net.VpnService`; in `AndroidManifest.xml` it declares the `BIND_VPN_SERVICE` permission and the `android.net.VpnService` filter action, and sets `foregroundServiceType="connectedDevice|dataSync"`. The Action constants it exposes are `ACTION_START`, `ACTION_STOP`, `ACTION_REPOST` and `ACTION_UPDATE_STATE`.

The core flow of `onStartCommand`:

1. Handle `ACTION_STOP`: set `isStopping` → `cleanup()` → stop the foreground service → `stopSelf()`;
2. Handle `ACTION_UPDATE_STATE`: update the state text and rebuild the notification (`START_STICKY`);
3. Handle `ACTION_REPOST`: re-post after the user dismisses the notification from the shade (carrying `EXTRA_FROM_DELETE`);
4. Normal startup: create the notification channel → call `buildVpnNotification()` → `startForeground(VPN_NOTIFICATION_ID, notification)`;
5. Build a `VpnService.Builder`, set the session name to `Terracotta Connection`, and exclude itself from the VPN through `addDisallowedApplication(getPackageName())`;
6. Call `TerracottaAndroidAPI.getPendingVpnServiceRequest().startVpnService(vpnBuilder)` to establish the TUN interface.

`onRevoke()` and `onDestroy()` clean up the state, close the TUN interface and cancel the notification.

#### Key stages of the mesh discovery flow

The Javadoc of `TerracottaAndroidAPI` gives the state definition contract: every state carries an increasing `index` and a `state` field identifying its type, and a larger `index` means a newer state. The state subclasses (subclasses of `Ready`) are defined in `TerracottaState`; the concrete stages include `Waiting` (waiting for a connection), `Hosting` (host), `Guesting` (guest) and `Scanning` (scanning), and they are advanced jointly by the upper-layer `Terracotta` class and the state broadcasts of `TerracottaVPNService`.

The convention for VpnService requests is: the developer must complete the request (call `startVpnService` or `reject()`) **within 30 seconds**, otherwise it is treated as timed out; if it is neither completed nor rejected, EasyTier cannot submit a new request and the whole thing stalls.

```mermaid
stateDiagram-v2
    [*] --> Waiting : "initialize()"
    Waiting --> Scanning : "setScanning(true)"
    Scanning --> Hosting : "Mesh discovery finds a peer"
    Scanning --> Guesting : "Join as guest"
    Hosting --> Scanning : "End host role"
    Guesting --> Scanning : "Disconnect"
    Scanning --> Waiting : "setWaiting(false)"
    Waiting --> [*] : "dispose()"
```

**Diagram sources**
- [TerracottaAndroidAPI.java:20-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L20-L200)
- [TerracottaVPNService.java:20-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java#L20-L200)

**Section sources**
- [build.gradle.kts (Terracotta):1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [TerracottaAndroidAPI.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L1-L200)
- [TerracottaVPNService.java:1-210](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java#L1-L210)
- [AndroidManifest.xml:160-175](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L160-L175)

### TouchController proxy client

`TouchController` is a local device input proxy client in the `com.mio.touchcontroller` package. Its role is to forward the local touch coordinates and key events to a remote Java process over a Unix domain socket, so that the game running on a PC can also be controlled from a phone.

Key implementation points:

- The constructor takes a `Context`, the screen `width/height` and the vibration duration (100ms by default);
- Internally it uses `FoldCraftLauncher` as the socket name and writes it into the environment through `Os.setenv("TOUCH_CONTROLLER_PROXY_SOCKET", ...)`, so that the other end can identify it;
- It establishes the transport channel with `top.fifthlight.touchcontroller.proxy.client.android.transport.UnixSocketTransport` and declares support for `PlatformCapability.TEXT_STATUS` to `LauncherProxyClient`;
- It provides a `VibrationHandler` callback that converts the `VibrateMessage.Kind` sent by the remote end into `VibrationEffect.createOneShot(vibrationDuration, DEFAULT_AMPLITUDE)` to trigger local vibration;
- `handleTouchEvent(MotionEvent)` maintains `pointerIdMap` and `nextPointerId`, maps every finger to an independent pointerId, and handles `DOWN`, `POINTER_DOWN`, `MOVE`, `UP`, `CANCEL` and `POINTER_UP` separately;
- `moveView(MotionEvent)` tracks the initial position and the last position of every finger with the two `SparseArray`s `initialPoints` and `lastPoints`, computes `deltaX/deltaY` and then calls `client.moveView(true, deltaY/height, deltaX/width)` to drag the view.

If `createProxy` throws any `Throwable`, only a WARNING log is printed (`TouchController proxy client create failed`) and the subsequent logic is not interrupted, so that the upper layer can still use the basic features.

```mermaid
sequenceDiagram
    participant UI as "Touch view layer"
    participant TC as "TouchController"
    participant Proxy as "LauncherProxyClient"
    participant Transport as "UnixSocketTransport"
    participant Remote as "Remote Java process"

    UI->>TC: handleTouchEvent(event)
    TC->>TC: Assign pointerId and map
    TC->>Proxy: addPointer(pointerId, event, index)
    Proxy->>Transport: Serialize and send
    Transport-->>Remote: Deliver touch coordinates

    UI->>TC: moveView(event)
    TC->>TC: Compute deltaX/deltaY
    TC->>Proxy: moveView(true, deltaY/height, deltaX/width)
    Proxy->>Remote: Scroll displacement message

    Remote-->>Proxy: VibrateMessage
    Proxy-->>TC: vibrationHandler.vibrate(kind)
    TC->>TC: VibrationEffect.createOneShot
```

**Diagram sources**
- [TouchController.kt:1-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt#L1-L160)

**Section sources**
- [TouchController.kt:1-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt#L1-L160)

### Discord RPC optional dependency

The project references `discord-rpc` in several places (the Chinese/English/Russian README versions, strings, AboutPage, README.md and so on all contain related text), but no Discord RPC client initialization code was found in the actual Java sources of this repository, which indicates that it is a **conditionally enabled / optional extension point**: it takes part in the build only when the corresponding dependency is present at compile time, and at runtime the upper layer skips it when it is missing.

Because the definition file of the conditional compilation switch is missing, this section makes no inference beyond what the source code proves; the practical note is: **when adding Discord-related features you must make sure that the project still compiles successfully in build artifacts that do not contain the dependency**, and you must degrade gracefully when initialization fails at runtime to avoid a ClassNotFoundException interrupting the main flow.

[This section does not directly analyze specific source files, so no Sources annotation is provided]

### NanoHTTPD built-in HTTP service

`HttpServer` extends `fi.iki.elonen.NanoHTTPD` and is the base class of the lightweight loopback HTTP service provided by FCL:

- It can be constructed from a port or from `(hostname, port)`; `getRootUrl()` returns `http://localhost:{listeningPort}`, that is, it always binds to the loopback address and never listens on a public interface;
- Route registration uses `addRoute(Method, Pattern, server)` and matches sequentially over an internal `ArrayList<Route>`; `DefaultRoute.serve` catches `JsonParseException` and returns `badRequest()`, while any other exception is logged at SEVERE level and returns `internalError()`;
- Every request produces a log entry with an auto-incrementing traceId that prints the method, uri and query string, which makes it easy to troubleshoot route matching problems;
- It provides five convenience response factories: `ok` / `notFound` / `noContent` / `badRequest` / `internalError`;
- The `Request` object wraps the regex groups (path variables), the query parameter map and the original `IHTTPSession`.

`YggdrasilServer` extends `HttpServer` and provides the local signing and skin service in offline / private server mode:

- The registered GET/POST routes cover `/$`, `/status`, `/api/profiles/minecraft`, `/sessionserver/session/minecraft/hasJoined`, `/sessionserver/session/minecraft/join`, `/sessionserver/session/minecraft/profile/{uuid}` and `/textures/{hash}`;
- `/status` reports the number of registered users; `root` returns the signing public key, skinDomains (`127.0.0.1`, `localhost`) and the meta information;
- `/textures/{hash}` decides whether the texture exists through `Texture.hasTexture(hash)`; if it does, the response is a PNG with the `ETag` and `Cache-Control: max-age=2592000, public` headers attached, otherwise it returns 404.

Security note: the service binds to the loopback address (`localhost`) by default and is therefore not exposed externally; if the binding policy is changed, extra care is required to avoid leaking player credentials and skin data to other machines on the LAN.

```mermaid
flowchart TD
    Start(["HTTP request received"]) --> Trace["traceId++ and log"]
    Trace --> Loop["Iterate routes matching method and URI regex"]
    Loop --> Matched{"Matched?"}
    Matched -->|Yes| Serve["Call DefaultRoute.serve(server.apply)"]
    Serve --> TryCatch{"Exception thrown?"}
    TryCatch -->|JsonParseException| BadReq["Return 400 bad request"]
    TryCatch -->|Other exception| InternalErr["Log SEVERE and return 500"]
    TryCatch -->|Normal| OkResp["Return normal response"]
    Matched -->|No| NotFound["Return 404 not found"]
    NotFound --> End(["End"])
    BadReq --> End
    InternalErr --> End
    OkResp --> End
```

**Diagram sources**
- [HttpServer.java:30-164](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/io/HttpServer.java#L30-L164)
- [YggdrasilServer.java:45-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/offline/YggdrasilServer.java#L45-L180)

**Section sources**
- [HttpServer.java:1-164](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/io/HttpServer.java#L1-L164)
- [YggdrasilServer.java:1-261](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/offline/YggdrasilServer.java#L1-L261)

### ZipFileSystem: OpenJDK zipfs SPI port module

`ZipFileSystem` is a standalone Android Library module providing an adapted implementation of the OpenJDK `zipfs`:

| Configuration item | Value |
| --- | --- |
| `namespace` | `com.sun.nio.zipfs` |
| `compileSdk` | From `libs.versions.compileSdk` |
| `minSdk` | From `libs.versions.minSdk` |
| targetSdk | From `libs.versions.targetSdk` (lint) |
| `defaultConfig.release.isMinifyEnabled` | `false` |
| `fordebug` build type | Created from `debug` |
| `sourceCompatibility` / `targetCompatibility` | `JavaVersion.VERSION_17` |

The sources live in the `com.sun.nio.zipfs` package and contain a series of classes such as `ZipFileSystem`, `ZipFileSystemProvider`, `ZipPath`, `ZipDirectoryStream`, `ZipFileAttributeView`, `ZipFileStore`, `JarFileSystemProvider`, `ZipCoder`, `ZipConstants`, `ZipFileAttributes`, `ZipInfo` and `ZipUtils`, essentially aligned with the internal OpenJDK implementation.

SPI registration is done through the `META-INF/services/java.nio.file.spi.FileSystemProvider` file, whose content is `com.sun.nio.zipfs.ZipFileSystemProvider`. This is the standard `java.nio.file` service discovery mechanism — at startup Java scans all `FileSystemProvider` implementations and loads them through the SPI, while Android D8/R8 shrinking and merging normally does not carry `META-INF/services` into the APK automatically, so it must be placed in a standalone module and be depended on by the main application.

Why a standalone module is needed:

1. **Namespace isolation**: the classes live in the internal `com.sun.*` namespace and are strictly separated from the business code of the main application, avoiding pollution of the main module namespace;
2. **The SPI manifest must be packageable into the final artifact**: a standalone module lets Gradle handle the `resources/META-INF/services/*` resources correctly;
3. **Depended on demand**: only the modules that need the Zip file system capability pull it in, which reduces the size;
4. **Consistent with the `fordebug` build type of build.gradle.kts**: it keeps the same debug branch structure as Terracotta, which helps joint debugging.

```mermaid
graph TB
    Main["FCL main module"]
    Sub["com.sun.nio.zipfs package"]
    SPI["META-INF/services/java.nio.file.spi.FileSystemProvider"]
    Impl["ZipFileSystemProvider"]
    SPI --> Impl
    Main --> SPI
    Main --> Impl
```

**Diagram sources**
- [ZipFileSystem.build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)

**Section sources**
- [ZipFileSystem.build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)

## Dependency analysis

The inter-module dependencies of the external integrations are as follows:

```mermaid
graph LR
    subgraph "Gradle modules"
        FCL["FCL"]
        TERRACOTTA["Terracotta"]
        ZIPFS["ZipFileSystem"]
        LWJGL333["LWJGL:lwjgl-3.3.3"]
        LWJGL341["LWJGL:lwjgl-3.4.1"]
    end

    subgraph "Third-party libraries"
        NANOH["NanoHTTPD"]
        DISCORD["discord-rpc<br/>optional"]
        OPENSSL["BouncyCastle and other crypto libraries"]
    end

    FCL --> TERRACOTTA
    FCL --> ZIPFS
    FCL --> LWJGL333
    FCL --> LWJGL341
    FCL --> NANOH
    FCL -.optional .-> DISCORD
    FCL --> OPENSSL
```

**Diagram sources**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

**Section sources**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

## Performance considerations

- **Resource platform paging and total cap**: the `totalCount` of a CurseForge search is capped at no more than 10000 (`Math.min(totalCount, 10000)`), which avoids precision loss when an extremely large count takes part in the float-to-integer conversion.
- **Streaming file fingerprint calculation**: `CurseForgeRemoteModRepository.calculateFingerprint` uses two passes with a 1MB buffer; the first pass counts the length after filtering whitespace characters, the second pass strips the whitespace in place and feeds the data to `MurmurHash2.hash32`, keeping no complete filtered copy and thus fundamentally avoiding OOM on large files.
- **Modrinth negative cache**: in the SHA-1 reverse lookup both 404 and `FileNotFoundException` are treated as negative results and cached persistently, which avoids issuing an HTTP request for every file that misses each time the mod directory is scanned.
- **Profile property cache**: `YggdrasilService` uses `ObservableOptionalCache<UUID, CompleteGameProfile>`; the profile properties of the same UUID are requested only once, and the background thread pool size is 2~10, which effectively reduces duplicate requests.
- **Device code polling throttling**: `OAuth.authenticateDevice` derives the interval with `TimeUnit.MILLISECONDS.convert(interval, TimeUnit.SECONDS)` and proactively adds 5000ms to the interval on a `slow_down` response, which together with `Thread.sleep` avoids frequent polling triggering rate limiting.

[This section is a general performance discussion and does not directly analyze specific source files, so no Sources annotation is provided]

## Troubleshooting guide

| Symptom | Possible cause | Diagnostic clue |
| --- | --- | --- |
| Device code login keeps polling after cancellation | `IS_CANCELED` is not `volatile`, causing a visibility problem | Check the modifier and the assigning side of `OAuth.IS_CANCELED` |
| Authorization code mode reports `ServerResponseMalformedException` | The server returned non-JSON or fields are missing | The JSON deserialization branch of `AuthenticationException` |
| Profile mismatch after Yggdrasil refresh | `selectedProfile` does not match | `ServerResponseMalformedException` in `YggdrasilService.refresh` |
| The password re-login dialog keeps appearing | The server keeps rejecting the old credentials | The failure callback of `ClassicAccountLoginDialog.logInWithPassword` |
| CurseForge search results are empty | The API Key is `"null"` or there is no candidate address | `isAvailable()` and `injectURLWithCandidates` |
| Search results are ranked abnormally | Normalization / Levenshtein score calculation | `normalizeRelevanceKey`, `calculateTotalPages` |
| Modrinth repeatedly wastes a lookup on the same file | The negative cache for 404/410 is not handled correctly | The catch branch of `getRemoteVersionByLocalFile` |
| Networking stalls and no new VpnService request appears | The VpnServiceRequest was not completed within 30 seconds | `TerracottaAndroidAPI.pendingRequest` and `startVpnService` |
| The VPN is preempted by the system | The user revoked it or started another VPN | `TerracottaVPNService.onRevoke()` |
| The touch proxy does not respond | The error thrown by `createProxy` is silently swallowed | The `Logging.LOG.warning` log |
| The local skin service returns 404 | The texture hash is not in the `Texture` table | `YggdrasilServer.texture` |
| Archives cannot be opened | `java.nio.file.spi.FileSystemProvider` was not loaded | Whether `META-INF/services` made it into the APK |

**Section sources**
- [OAuth.java:30-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L30-L200)
- [ClassicAccountLoginDialog.kt:33-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt#L33-L77)
- [ModrinthRemoteModRepository.java:130-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthRemoteModRepository.java#L130-L180)
- [TerracottaAndroidAPI.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L120-L200)
- [TerracottaVPNService.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java#L120-L200)
- [TouchController.kt:45-75](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt#L45-L75)
- [YggdrasilServer.java:150-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/offline/YggdrasilServer.java#L150-L180)

## Conclusion

The external system integration of FoldCraftLauncher falls into five areas: authentication, resource platforms, LAN mesh networking, device input proxying and infrastructure services. Their common characteristics are:

1. **Implementation details are decoupled through interface abstractions** — `OAuth` supports both the authorization code and the device code; `YggdrasilProvider` makes the authentication service address pluggable; `RemoteModRepository` unifies CurseForge and Modrinth; `HttpServer` unifies the routing style of the local services;
2. **Boundary errors and degradation are taken seriously** — DNS failure retry, JSON deserialization exception conversion, the 30-second timeout of VpnService requests, and `IOException` aggregating suppressed exceptions;
3. **Cross-thread visibility and lifecycle are declared explicitly** — `IS_CANCELED` is `volatile`; `running`, `isStopping`, `runtimeContext` and `pendingRequest` are all `volatile`;
4. **Standalone modules solve the packaging problem of SPI and native dependencies** — both `ZipFileSystem` and `Terracotta` are delivered with a clear namespace + manifest.

In day-to-day maintenance it is advisable to start from the "exception chain": the authentication chain ends up in the `AuthenticationException` family, the resource chain is about the keys and TTLs of `RemoteModCache`, and the networking chain is about whether the `VpnServiceRequest` was consumed by the 30-second timeout — that is enough to locate the vast majority of problems quickly.

[This section is a summary and does not directly analyze specific source files, so no Sources annotation is provided]

## Appendix

### Summary of external system permissions and dependencies

| External system | Required Android permission | Dependent module / third-party library | Notes |
| --- | --- | --- | --- |
| Mojang / Microsoft OAuth | `INTERNET`, `ACCESS_NETWORK_STATE` | In-house `HttpRequest`, `NetworkUtils`, `OAuth` | Device code polling needs `volatile IS_CANCELED`; authorization code mode needs a callback service; `expiresIn` is capped at 900 seconds |
| Yggdrasil / authlib-injector | `INTERNET` | `YggdrasilService`, `YggdrasilProvider` | The provider only generates URLs; `uploadSkin` uses the `Authorization: Bearer` header and multipart |
| Offline Yggdrasil local service | None (local loopback only) | `NanoHTTPD`, `HttpServer` | Always `localhost`; `skinDomains` is only `127.0.0.1`/`localhost`; texture returns 404 |
| CurseForge | `INTERNET` | `CurseForgeRemoteModRepository`, `CurseAddon` | Requires `X-API-KEY`; `totalCount` is capped at 10000; `pageSize` is at most 10000; the fingerprint lookup skips the fixed hash of a historical issue |
| Modrinth | `INTERNET` | `ModrinthRemoteModRepository` | Paging with `offset`/`limit`; parameters passed through `facets`; 404/410 must be negatively cached |
| EasyTier + Terracotta JNI | `android.permission.BIND_VPN_SERVICE` | `Terracotta` module (native `terracotta.so`) + `appcompat` | Requires `android:exported="true"` and `<action android:name="android.net.VpnService"/>`; VpnServiceRequest has a 30-second timeout |
| TouchController proxy | `VIBRATE` | `top.fifthlight.touchcontroller.*` (external SDK) | The socket name is passed through the `TOUCH_CONTROLLER_PROXY_SOCKET` environment variable; creation failure degrades silently |
| Discord RPC | No extra permission | `discord-rpc` (optional) | Should be conditionally compiled; initialization failure must degrade to avoid ClassNotFoundException |
| Zip FileSystem SPI | None | Standalone module `ZipFileSystem` (namespace=`com.sun.nio.zipfs`) | `META-INF/services/java.nio.file.spi.FileSystemProvider` must be packaged into the final APK by the module |

**Section sources**
- [AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)
- [build.gradle.kts (Terracotta):1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [ZipFileSystem.build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
