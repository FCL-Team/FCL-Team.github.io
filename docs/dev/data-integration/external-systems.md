---
title: "外部系统集成"
sidebar_label: "外部系统集成"
---

# 外部系统集成

<cite>

**本文引用的文件**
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

## 目录

1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [组件详细分析](#组件详细分析)
6. [依赖分析](#依赖分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 引言

本章节聚焦 FoldCraftLauncher（FCL）中与「外部系统」的对接机制。它并非单纯的本地功能，而是把认证协议、Mod 资源平台、局域网组网、设备输入代理、RPC 可选依赖与内置 HTTP 服务等多个第三方能力汇聚到 Launcher 中。理解这些集成点，有助于维护者定位「登录失败」「搜索 Mod 无结果」「组网无法建立」「触控代理未响应」「本地服务端口冲突」等典型问题。

需要强调的是：本仓库中大量 HTTP 调用（认证端点、CurseForge API、Modrinth API）均基于自研的 `HttpRequest` 封装而非 okHttp；而 NanoHTTPD 仅用于本地回环 HTTP 服务。文档将严格以源码证据为依据进行描述。

## 项目结构

外部系统集成按职责分散在多个包中，其中 Terracotta 与 ZipFileSystem 是独立的 Gradle module，由 `settings.gradle.kts` 显式 include。

```mermaid
graph TB
    subgraph "应用层"
        FCL["FCL 主模块<br/>Android 应用"]
    end

    subgraph "独立库模块"
        TERRACOTTA["Terracotta<br/>net.burningtnt.terracotta"]
        ZIPFS["ZipFileSystem<br/>com.sun.nio.zipfs"]
        LWJGL_MODULE["LWJGL 预打包模块"]
    end

    subgraph "认证协议"
        OAUTH["OAuth / Microsoft OAuth<br/>IS_CANCELED 设备码"]
        YGG["YggdrasilService / Provider"]
        AUTHLIB["AuthlibInjector 兼容端点"]
        OFFLINE["离线 Yggdrasil 模拟器"]
    end

    subgraph "资源平台"
        CF["CurseForge 仓库<br/>CurseForgeRemoteModRepository"]
        MR["Modrinth 仓库<br/>ModrinthRemoteModRepository"]
        REMPOS["RemoteModRepository 接口"]
    end

    subgraph "网络与组网"
        EASYTIER["EasyTier + Terracotta JNI<br/>TerracottaAndroidAPI"]
        VPN["TerracottaVPNService<br/>android.net.VpnService"]
        NANOHTTPD["NanoHTTPD 本地 HttpServer"]
    end

    subgraph "输入代理"
        TOUCH["TouchController 代理客户端<br/>UnixSocketTransport"]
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

**图示来源**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

**本节来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

## 核心组件

外部集成的核心抽象可以归为四类：

| 类别 | 核心实现类 | 职责摘要 |
| --- | --- | --- |
| 认证协议 | `OAuth`、`YggdrasilService`、`AuthlibInjectorAccount`、`OfflineAccount` | 对接 Mojang/Microsoft OAuth、Yggdrasil 兼容端点、authlib-injector 私有端点、离线签名服务器 |
| 资源源 | `CurseForgeRemoteModRepository`、`ModrinthRemoteModRepository`、`CurseAddon` | 通过 HTTP API 搜索/分页/校验 Mod，并转换为 `RemoteMod` |
| 局域网组网 | `TerracottaAndroidAPI`、`TerracottaVPNService` | 通过 JNI 启动 Rust EasyTier 后端，配合 `VpnService` 打通隧道 |
| 输入代理 | `TouchController` | 作为设备输入代理，经 Unix socket 将触控事件转发给远端 Java 进程 |

此外还有两个基础设施级集成：NanoHTTPD 内置本地 HTTP 服务（供 Yggdrasil 离线模式使用），以及 `ZipFileSystem` 暴露 OpenJDK zipfs SPI（以独立 module 形式提供 `java.nio.file.spi.FileSystemProvider`）。

**本节来源**
- [OAuth.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L1-L200)
- [YggdrasilService.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilService.java#L1-L200)
- [CurseForgeRemoteModRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java#L1-L200)
- [TerracottaAndroidAPI.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L1-L200)

## 架构总览

下图展示外部系统与 Launcher 之间的主要调用路径，重点标出认证、资源、组网三条主线。

```mermaid
sequenceDiagram
    participant User as "用户"
    participant UI as "账号界面 / ClassicAccountLoginDialog"
    participant OAuth as "OAuth"
    participant MS as "Microsoft OAuth 端点"
    participant Ygg as "YggdrasilService"
    participant AuthServ as "Yggdrasil 鉴权服务器"
    participant CF as "CurseForge API"
    participant MR as "Modrinth API"
    participant TJ as "TerracottaAndroidAPI"
    participant JNI as "Terracotta JNI / EasyTier"
    participant VPN as "TerracottaVPNService / VpnService"

    User->>UI: 触发账号登录
    alt Mojang / Microsoft
        UI->>OAuth: authenticate(AUTHORIZATION_CODE 或 DEVICE)
        OAuth->>MS: 请求授权码或设备码
        MS-->>OAuth: 返回 code / deviceCode + verificationURI
        OAuth->>MS: 轮询 tokenURL 换取 accessToken
        MS-->>OAuth: accessToken + refreshToken
    else Yggdrasil / authlib-injector
        UI->>Ygg: authenticate(username, password, clientToken)
        Ygg->>AuthServ: POST authenticationURL
        AuthServ-->>Ygg: 返回 session
    end

    UI->>CF: search(gameVersion, category, pageOffset, pageSize)
    CF-->>UI: SearchResult(含分页 totalCount)

    UI->>MR: search(query, facets, offset, limit)
    MR-->>UI: ProjectSearchResult(totalHits)

    UI->>TJ: initialize(context, callback)
    TJ->>JNI: start0(baseDir, logFd)
    TJ->>VPN: on onStartVpnService()
    VPN->>JNI: getPendingVpnServiceRequest().startVpnService(builder)
    JNI-->>VPN: ParcelFileDescriptor (TUN 接口)
    VPN-->>JNI: 建立 VpnService
    JNI-->>TJ: stateProperty 变更通知
```

**图示来源**
- [OAuth.java:88-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L88-L170)
- [YggdrasilService.java:70-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilService.java#L70-L160)
- [CurseForgeRemoteModRepository.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java#L120-L200)
- [ModrinthRemoteModRepository.java:80-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthRemoteModRepository.java#L80-L140)
- [TerracottaAndroidAPI.java:140-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L140-L200)
- [TerracottaVPNService.java:70-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java#L70-L130)

## 组件详细分析

### 认证协议：Mojang OAuth、authlib-injector 与设备码登录

#### OAuth 与设备码流程

`OAuth` 类集中定义了微软 OAuth 的四段端点（授权 URL、访问令牌 URL、设备码 URL、令牌 URL），并通过单例 `MICROSOFT` 暴露。设备码登录的关键点在 `authenticateDevice(Options)`：

1. 向 `deviceCodeURL` 以 `client_id` + `scope` 申请设备码；
2. 通过回调展示 `userCode` 与 `verificationURI` 并打开浏览器；
3. 初始化全局取消标志 `IS_CANCELED = false`；
4. 进入循环：若 `IS_CANCELED` 被 UI 线程置位则抛出 `CancellationException` 退出；否则每隔 `interval` 秒请求 `tokenURL`，处理 `authorization_pending`、`expired_token`、`slow_down` 三种状态；
5. 超时阈值取 `min(deviceTokenResponse.expiresIn, 900)` 秒，超时抛出 `NoSelectedCharacterException`。

`IS_CANCELED` 使用 `volatile` 修饰，其注释明确指出：**UI 线程置位、轮询线程读取，须保证可见性；同一时刻仅支持一次设备码登录**。这是修复跨线程可见性问题的重要背景——Java 内存模型下非 `volatile` 的共享布尔对另一线程不可见，会导致「已取消却仍在轮询」的现象。

授权码模式 `authenticateAuthorizationCode` 走的是标准的 authorization_code 流程：本地启动会话服务，用 `response_type=code` 打开浏览器，等待回调拿到 code，再以 `grant_type=authorization_code` 换取 token，并对 JSON 反序列化失败统一转为 `ServerResponseMalformedException`。

#### Yggdrasil 兼容端点的解析

`YggdrasilService` 是对任意 `YggdrasilProvider` 的统一上层封装。`YggdrasilProvider` 接口只暴露 URL 生成方法（认证、刷新、校验、注销、头像上传、属性获取），具体的地址解析下沉到 Provider 实现（如 authlib-injector 自定义端点）。这使得 FCL 既可直接对接官方服务端，也可对接任意兼容 Yggdrasil 协议的第三方私服。

关键交互包括：

- `authenticate(username, password, clientToken)`：构造包含 agent、username、password、clientToken、requestUser 的请求体，发送至 `authenticationURL`；
- `refresh(accessToken, clientToken, selectedProfile)`：支持选择性切换角色，并在角色不匹配时抛出 `ServerResponseMalformedException`；
- `validate` / `invalidate`：通过 `ForbiddenOperationException` 区分「权限不足」与普通错误；
- `uploadSkin`：使用 `PUT` 请求并以 multipart/form-data 上传 model 与 file；
- `getCompleteGameProfile(uuid)`：通过属性 URL 拉取包含 skin 的完整 Profile，内部借助 `ObservableOptionalCache` 缓存并按 UUID 做去重。

#### 密码重登弹窗的工作时机

`ClassicAccount` 是 Classic 账户体系的抽象基类，声明了 `logInWithPassword(password)` 抽象方法，注释说明：当凭据过期时，鉴权服务器会要求使用密码刷新凭据。这意味着该方法是「凭据失效后由服务端拒绝所触发的二次认证入口」。

`ClassicAccountLoginDialog` 正是这一场景的 UI 承载：

- 构造参数携带待重登的 `ClassicAccount` 以及成功/失败的回调；
- 布局根节点固定为 400dp × WRAP_CONTENT，因为默认按内容收缩会显示成一团；
- 点击登录时先校验密码非空，随后禁用按钮防止重复提交，异步执行 `account.logInWithPassword(password)`；
- 成功后通过 `success.accept(authInfo)` 回调并把对话框关闭；失败时记录日志并弹出 `FCLAlertDialog` 展示本地化错误信息，同时恢复按钮状态。

该弹窗属于顶层业务 Dialog，其生命周期不由 Activity 管理，因此显式调用了 `setCancelable(false)` 并自行负责 `dismiss()`。

```mermaid
flowchart TD
    Start(["收到凭据过期异常"]) --> ShowDialog["展示 ClassicAccountLoginDialog"]
    ShowDialog --> CheckPwd{"密码是否为空?"}
    CheckPwd -->|是| ShowHint["提示 input_hint_not_empty"]
    CheckPwd -->|否| DisableBtn["禁用登录/取消按钮"]
    DisableBtn --> AsyncLogin["Task.supplyAsync(account.logInWithPassword)"]
    AsyncLogin --> Result{"是否成功?"}
    Result -->|成功| Callback["success.accept(AuthInfo)"]
    Callback --> Dismiss["dismiss()"]
    Result -->|失败| LogError["LOG.log(INFO, Failed to login with password)"]
    LogError --> ShowAlert["弹出 FCLAlertDialog 展示 Accounts.localizeErrorMessage"]
    ShowAlert --> Reenable["恢复按钮状态"]
```

**图示来源**
- [ClassicAccountLoginDialog.kt:33-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt#L33-L77)
- [ClassicAccount.java:15-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/ClassicAccount.java#L15-L29)

**本节来源**
- [OAuth.java:30-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L30-L200)
- [YggdrasilService.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilService.java#L60-L200)
- [YggdrasilProvider.java:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilProvider.java#L1-L58)
- [ClassicAccount.java:15-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/ClassicAccount.java#L15-L29)
- [ClassicAccountLoginDialog.kt:1-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt#L1-L77)

### 资源源集成：CurseForge 与 Modrinth

#### CurseForgeRemoteModRepository

该类实现 `RemoteModRepository` 接口，是所有 CurseForge 查询的统一入口。其关键行为如下：

- **凭证注入**：`withApiKey(request)` 检查目标 URL 是否以 `https://api.curseforge.com` 开头，且应用内配置字符串不为空时追加 `X-API-KEY` 头。可用性由 `isAvailable()` 判断 API Key 不等于 `"null"`。
- **搜索分页**：`search(...)` 组装 `gameId=432`、`classId`（section）、`categoryId`、`gameVersion`、`searchFilter`、`sortField`、`sortOrder`、`index`（页偏移×页大小）、`pageSize` 等参数；调用 `downloadProvider.injectURLWithCandidates` 支持多候选地址重试。
- **总页数计算**：`calculateTotalPages` 用 `Math.ceil(totalCount / pageSize)`，并对 `totalCount` 做 `min(totalCount, 10000)` 上限保护，避免超大数据量导致整型溢出。
- **相关性排序**：对搜索结果先用正则去除空格/标点/大小写差异（`normalizeRelevanceKey`），完全匹配得 3_000_000 分，前缀命中得 2_000_000 分，其余按 Levenshtein 距离打分，并对名称分词中与查询词匹配的片段进一步加分（`WORD_PERFECT_MATCH_WEIGHT`）。
- **文件指纹**：`calculateFingerprint(Path)` 剔除空白符（`0x9/0xa/0xd/0x20`）后用 MurmurHash2 流式两遍扫描，1MB 缓冲避免大文件 OOM，结果以 `cf:fp:` 前缀写入 `RemoteModCache` 永久缓存。
- **反查接口**：`getRemoteVersionByLocalFile` 和 `matchFingerprints` 调用 `/v1/fingerprints/432`；其中硬编码跳过了两个已知哈希值（对应 1.20.1 Forge GeckoLib 与 wonderland.jar 的历史问题，见代码中的 issue 编号注释）。
- **详情与版本**：`getModById`、`getModFile`、`getRemoteVersionsById` 均带不同 TTL 的缓存键（`cf:mod:`、`cf:file:`、`cf:ver:`），版本列表请求强制 `pageSize=10000`。
- **分类树重构**：`getCategoriesImpl` 拉取扁平列表，`reorganizeCategories` 按 `parentCategoryId` 递归重组层级树，父项不存在时丢弃条目。
- **静态实例**：对外暴露 `MODS`、`MODPACKS`、`RESOURCE_PACKS`、`WORLDS`、`CUSTOMIZATIONS`、`SHADER_PACKS` 等单例。

下载体系联动体现在：`CurseAddon.LatestFile.downloadUrl()` 会在官方返回为空时退回 ForgeCDN 直链 `https://edge.forgecdn.net/files/{id/1000}/{id%1000}/{fileName}`；`loadDependencies` 会遍历 `dependencies` 并仅保留 `relationType==3`（RECOMMENDED），再通过 `modRepository.getModById` 解析完整依赖。

#### CurseAddon 数据模型

`CurseAddon` 是一个 Kotlin record，实现了 `RemoteMod.IMod`。它将 CurseForge 原始字段映射为 FCL 内部类型：

- `DependencyType` 映射表 `RELATION_TYPE` 将关系编号 1~6 映射到嵌入/可选/必需/工具/不兼容/include；
- `LatestFile.toVersion()` 根据 `releaseType` 推断 `Beta`/`Alpha`/`Release`，并把游戏版本名映射为 `ModLoaderType.FABRIC/FORGE/QUILT/NEO_FORGED`；
- 类注释明确说明：Android 上 D8 会把 record 脱糖为普通类，Gson 反序列化走 Unsafe 直接实例化，不执行任何构造器——因此不能依赖缺失组件时的兜底逻辑，也不能持有派生状态（层级树由仓库实现组装）。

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
    CurseForgeRemoteModRepository --> CurseAddon : "反序列化为"
    CurseAddon ..|> RemoteMod.IMod : "实现"
```

**图示来源**
- [CurseForgeRemoteModRepository.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java#L60-L200)
- [CurseAddon.java:25-198](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseAddon.java#L25-L198)

#### ModrinthRemoteModRepository

Modrinth 侧的实现与之对称，但使用完全不同的 API 语义：

- **分页参数**：搜索请求使用 `offset`（页偏移×页大小）与 `limit`（页大小），排序通过 `convertSortType` 把枚举转为 `newest/relevance/updated/downloads`；
- **筛选**：使用 `facets` 数组传参，格式形如 `project_type:{type}`、`versions:{gameVersion}`、`categories:{categoryId}`；
- **候选重试**：同样通过 `DownloadProvider.injectURLWithCandidates` 做多地址尝试，并在全部失败时抛出异常或聚合 suppressed 异常；
- **文件反查**：`getRemoteVersionByLocalFile` 对本地文件求 SHA-1 后请求 `/v2/version_file/{sha1}?algorithm=sha1`。**404 与 `FileNotFoundException` 都被视为负结果并永久缓存**——代码注释特别指出 `HttpGetRequest` 不检查状态码，404/410 会从 `getInputStream` 抛 `FileNotFoundException`，必须归为负缓存否则每次扫描都会重复白查；
- **批量反查**：`matchFilesBySha1` 调用 `/v2/version_files`，优先挑选 `primary()` 的文件，没有则取第一个；
- **详情与版本**：`getModById`、`getRemoteVersionsById` 同样带 `TTL_DETAIL`/`TTL_VERSIONS` 两级缓存，并对传入 ID 去掉 `local-` 前缀。

**本节来源**
- [CurseForgeRemoteModRepository.java:1-453](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseForgeRemoteModRepository.java#L1-L453)
- [CurseAddon.java:1-198](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/curse/CurseAddon.java#L1-L198)
- [ModrinthRemoteModRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthRemoteModRepository.java#L1-L200)

### 局域网联机：EasyTier + Terracotta JNI

#### Terracotta Android Library 构建配置

`Terracotta/build.gradle.kts` 是一个纯粹的 Android Library 模块：

| 配置项 | 取值 |
| --- | --- |
| `namespace` | `net.burningtnt.terracotta` |
| `compileSdk` | 取自 `libs.versions.compileSdk` |
| `minSdk` | 取自 `libs.versions.minSdk` |
| targetSdk | 取自 `libs.versions.targetSdk`（lint 配置） |
| `defaultConfig.release.isMinifyEnabled` | `false` |
| `fordebug` 构建类型 | 基于 `debug` 构建类型创建 |
| `sourceCompatibility` / `targetCompatibility` | `JavaVersion.VERSION_17` |
| 依赖 | `appcompat` |

`settings.gradle.kts` 中通过 `include(":Terracotta")` 引入该模块。

#### JNI 桥接职责

`TerracottaAndroidAPI` 位于该 module 内，承担 Java ↔ Rust 原生层的桥接：

- 静态块设置 `net.burningtnt.terracotta.native_location` 系统属性，值为当前类的二进制路径，随后 `System.loadLibrary("terracotta")`；
- `initialize(Context, VpnServiceCallback)` 同步初始化：校验上下文与回调非空、禁止重复初始化、在应用目录下创建 `rs` 子目录并准备 `application.log`，最终调用 `start0(baseDir, logFd)`，返回 `Metadata`（含 terracotta/easytier 版本号与编译时间戳）；
- 对外保持线程安全，所有方法均可并发调用；
- 提供 `getState()`、`setWaiting()`、`setGuesting()`、`setScanning()` 等钩子方法暴露 Native 状态；
- 通过 `pendingRequest` 静态 volatile 引用保存待处理的 `VpnServiceRequest`。

#### vpn_service 订阅与 android.net.VpnService 的配合

`TerracottaVPNService` 继承 `android.net.VpnService`，在 `AndroidManifest.xml` 中声明了 `BIND_VPN_SERVICE` 权限、`android.net.VpnService` 过滤动作，并设置了 `foregroundServiceType="connectedDevice|dataSync"`。它暴露的 Action 常量包括 `ACTION_START`、`ACTION_STOP`、`ACTION_REPOST`、`ACTION_UPDATE_STATE`。

`onStartCommand` 的核心流程：

1. 处理 `ACTION_STOP`：置位 `isStopping` → `cleanup()` → 停止前台服务 → `stopSelf()`；
2. 处理 `ACTION_UPDATE_STATE`：更新状态文本并重建通知（`START_STICKY`）；
3. 处理 `ACTION_REPOST`：用户在通知栏移除后重新上报（携带 `EXTRA_FROM_DELETE`）；
4. 正常启动：创建通知渠道 → 调用 `buildVpnNotification()` → `startForeground(VPN_NOTIFICATION_ID, notification)`；
5. 构造 `VpnService.Builder`，设置 session 名为 `Terracotta Connection`，并通过 `addDisallowedApplication(getPackageName())` 把自己排除在 VPN 之外；
6. 调用 `TerracottaAndroidAPI.getPendingVpnServiceRequest().startVpnService(vpnBuilder)` 建立 TUN 接口。

`onRevoke()` 与 `onDestroy()` 会清理状态、关闭 TUN 接口并取消通知。

#### 组网发现流程的关键阶段

`TerracottaAndroidAPI` 的 Javadoc 给出了状态定义契约：每个状态附带递增的 `index` 与标识类型的 `state` 字段，较大 `index` 表示更新的状态。状态子类（`Ready` 的子类）定义可在 `TerracottaState` 中找到，具体阶段包括 `Waiting`（等待连接）、`Hosting`（主机）、`Guesting`（访客）、`Scanning`（扫描）等，由上层 `Terracotta` 类与 `TerracottaVPNService` 的状态广播协同推进。

VpnService 请求的约定是：开发者必须在 **30 秒内**完成请求（调用 `startVpnService` 或 `reject()`），否则视为超时；若既不完成也不拒绝，EasyTier 将无法提交新的请求，整体卡死。

```mermaid
stateDiagram-v2
    [*] --> Waiting : "initialize()"
    Waiting --> Scanning : "setScanning(true)"
    Scanning --> Hosting : "组网发现对方"
    Scanning --> Guesting : "作为访客加入"
    Hosting --> Scanning : "结束主机身份"
    Guesting --> Scanning : "断开连接"
    Scanning --> Waiting : "setWaiting(false)"
    Waiting --> [*] : "dispose()"
```

**图示来源**
- [TerracottaAndroidAPI.java:20-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L20-L200)
- [TerracottaVPNService.java:20-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java#L20-L200)

**本节来源**
- [build.gradle.kts (Terracotta):1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [TerracottaAndroidAPI.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L1-L200)
- [TerracottaVPNService.java:1-210](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java#L1-L210)
- [AndroidManifest.xml:160-175](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L160-L175)

### TouchController 代理客户端

`TouchController` 是本地设备输入代理客户端，位于 `com.mio.touchcontroller` 包，角色是把本机的触摸坐标与按键事件通过 Unix domain socket 转发到远端 Java 进程，从而在手机上也能操控 PC 上的游戏。

关键实现要点：

- 构造函数接收 `Context`、屏幕宽高 `width/height`、振动时长（默认 100ms）；
- 内部以 `FoldCraftLauncher` 作为 socket 名，通过 `Os.setenv("TOUCH_CONTROLLER_PROXY_SOCKET", ...)` 写入环境变量，供另一端识别；
- 使用 `top.fifthlight.touchcontroller.proxy.client.android.transport.UnixSocketTransport` 建立传输通道，并向 `LauncherProxyClient` 声明支持 `PlatformCapability.TEXT_STATUS`；
- 提供 `VibrationHandler` 回调，把远端发来的 `VibrateMessage.Kind` 转换为 `VibrationEffect.createOneShot(vibrationDuration, DEFAULT_AMPLITUDE)` 触发本机震动；
- `handleTouchEvent(MotionEvent)` 维护 `pointerIdMap` 与 `nextPointerId`，把每一根手指映射成独立的 pointerId，分别处理 `DOWN`、`POINTER_DOWN`、`MOVE`、`UP`、`CANCEL`、`POINTER_UP`；
- `moveView(MotionEvent)` 用 `initialPoints` 与 `lastPoints` 两个 `SparseArray` 跟踪每根手指的初始位置与上次位置，计算出 `deltaX/deltaY` 后调用 `client.moveView(true, deltaY/height, deltaX/width)` 实现视图拖拽。

如果 `createProxy` 过程中抛出任何 `Throwable`，只会打印 WARNING 日志（`TouchController proxy client create failed`），不会中断后续逻辑，从而让上层仍可使用基础功能。

```mermaid
sequenceDiagram
    participant UI as "触控视图层"
    participant TC as "TouchController"
    participant Proxy as "LauncherProxyClient"
    participant Transport as "UnixSocketTransport"
    participant Remote as "远端 Java 进程"

    UI->>TC: handleTouchEvent(event)
    TC->>TC: 分配 pointerId 并映射
    TC->>Proxy: addPointer(pointerId, event, index)
    Proxy->>Transport: 序列化发送
    Transport-->>Remote: 投递触摸坐标

    UI->>TC: moveView(event)
    TC->>TC: 计算 deltaX/deltaY
    TC->>Proxy: moveView(true, deltaY/height, deltaX/width)
    Proxy->>Remote: 滚动位移消息

    Remote-->>Proxy: VibrateMessage
    Proxy-->>TC: vibrationHandler.vibrate(kind)
    TC->>TC: VibrationEffect.createOneShot
```

**图示来源**
- [TouchController.kt:1-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt#L1-L160)

**本节来源**
- [TouchController.kt:1-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt#L1-L160)

### Discord RPC 可选依赖

项目在多处引用 `discord-rpc`（README 中英文/俄文版、strings、AboutPage、README.md 等均有相关文案），但在本仓库的实际 Java 源码中未发现 Discord RPC 的客户端初始化代码，说明它是一个**条件启用/可选的扩展点**：仅在编译期包含相应依赖时才参与构建，运行时若缺失则由上层控制跳过。

由于缺少具体的条件编译开关定义文件，本节不作超出源码实证的推断；实践中的注意事项是：**新增 Discord 相关特性时必须确保在不含该依赖的编译产物下仍可成功编译**，并在运行时对初始化失败做降级处理，避免出现 ClassNotFoundException 导致主流程中断。

[本节不直接分析具体源码文件，故不提供 Sources 标注]

### NanoHTTPD 内置 HTTP 服务

`HttpServer` 继承自 `fi.iki.elonen.NanoHTTPD`，是 FCL 提供的轻量级回环 HTTP 服务基类：

- 支持按端口或 `(hostname, port)` 构造；`getRootUrl()` 返回 `http://localhost:{listeningPort}`，即始终绑定到回环地址，不监听公网接口；
- 路由注册采用 `addRoute(Method, Pattern, server)`，内部以 `ArrayList<Route>` 顺序匹配；`DefaultRoute.serve` 捕获 `JsonParseException` 返回 `badRequest()`，其余异常记录 SEVERE 日志并返回 `internalError()`；
- 每个请求都会产生带自增 traceId 的日志，输出 method、uri 与 query string，便于排查路由匹配问题；
- 提供 `ok` / `notFound` / `noContent` / `badRequest` / `internalError` 五个便捷响应工厂；
- `Request` 对象包装了正则分组（路径变量）、Query 参数 Map 与原始 `IHTTPSession`。

`YggdrasilServer` 继承 `HttpServer`，用于离线/私服模式下的本地签名与皮肤服务：

- 注册的 GET/POST 路由覆盖 `/$`、`/status`、`/api/profiles/minecraft`、`/sessionserver/session/minecraft/hasJoined`、`/sessionserver/session/minecraft/join`、`/sessionserver/session/minecraft/profile/{uuid}`、`/textures/{hash}`；
- `/status` 报告注册用户数；`root` 返回签名公钥、skinDomains（`127.0.0.1`、`localhost`）以及元信息；
- `/textures/{hash}` 通过 `Texture.hasTexture(hash)` 判定是否存在纹理，存在则以 PNG 形式响应并附加 `ETag` 与 `Cache-Control: max-age=2592000, public` 头，不存在返回 404。

安全性注意：该服务默认绑定回环地址（`localhost`），天然不对外暴露；但若修改绑定策略需格外谨慎，避免将玩家凭据与皮肤数据泄露至局域网其他机器。

```mermaid
flowchart TD
    Start(["收到 HTTP 请求"]) --> Trace["traceId++ 并记录日志"]
    Trace --> Loop["遍历 routes 匹配 method 与 URI 正则"]
    Loop --> Matched{"是否匹配?"}
    Matched -->|是| Serve["调用 DefaultRoute.serve(server.apply)"]
    Serve --> TryCatch{"是否抛异常?"}
    TryCatch -->|JsonParseException| BadReq["返回 400 bad request"]
    TryCatch -->|其他异常| InternalErr["记录 SEVERE 日志并返回 500"]
    TryCatch -->|正常| OkResp["返回正常响应"]
    Matched -->|否| NotFound["返回 404 not found"]
    NotFound --> End(["结束"])
    BadReq --> End
    InternalErr --> End
    OkResp --> End
```

**图示来源**
- [HttpServer.java:30-164](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/io/HttpServer.java#L30-L164)
- [YggdrasilServer.java:45-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/offline/YggdrasilServer.java#L45-L180)

**本节来源**
- [HttpServer.java:1-164](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/io/HttpServer.java#L1-L164)
- [YggdrasilServer.java:1-261](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/offline/YggdrasilServer.java#L1-L261)

### ZipFileSystem：OpenJDK zipfs SPI 移植模块

`ZipFileSystem` 是独立的 Android Library 模块，提供了 OpenJDK `zipfs` 的适配实现：

| 配置项 | 取值 |
| --- | --- |
| `namespace` | `com.sun.nio.zipfs` |
| `compileSdk` | 取自 `libs.versions.compileSdk` |
| `minSdk` | 取自 `libs.versions.minSdk` |
| targetSdk | 取自 `libs.versions.targetSdk`（lint） |
| `defaultConfig.release.isMinifyEnabled` | `false` |
| `fordebug` 构建类型 | 基于 `debug` 创建 |
| `sourceCompatibility` / `targetCompatibility` | `JavaVersion.VERSION_17` |

源码位于 `com.sun.nio.zipfs` 包，包含 `ZipFileSystem`、`ZipFileSystemProvider`、`ZipPath`、`ZipDirectoryStream`、`ZipFileAttributeView`、`ZipFileStore`、`JarFileSystemProvider`、`ZipCoder`、`ZipConstants`、`ZipFileAttributes`、`ZipInfo`、`ZipUtils` 等一系列类，基本对齐 OpenJDK 内部实现。

SPI 注册机制通过 `META-INF/services/java.nio.file.spi.FileSystemProvider` 文件完成，内容为 `com.sun.nio.zipfs.ZipFileSystemProvider`。这是标准 `java.nio.file` 服务发现机制——Java 启动时会扫描所有 `FileSystemProvider` 实现并通过 SPI 加载，而 Android 的 D8/R8 压缩合并通常不会把 `META-INF/services` 自动搬运进 APK，因此必须将其放在一个独立的 module 中并确保被主应用依赖。

为何需要独立 module：

1. **命名空间隔离**：该类位于 `com.sun.*` 内部命名空间，与主应用业务代码严格分离，避免污染主模块命名空间；
2. **SPI 清单必须可被打包进最终产物**：独立 module 使 Gradle 能够正确处理 `resources/META-INF/services/*` 资源；
3. **可被按需依赖**：只有需要使用 Zip 文件系统能力的模块才引入，减少体积；
4. **与 build.gradle.kts 的 `fordebug` 构建类型一致**：与 Terracotta 保持一致的调试分支结构，利于联合调试。

```mermaid
graph TB
    Main["FCL 主模块"]
    Sub["com.sun.nio.zipfs 包"]
    SPI["META-INF/services/java.nio.file.spi.FileSystemProvider"]
    Impl["ZipFileSystemProvider"]
    SPI --> Impl
    Main --> SPI
    Main --> Impl
```

**图示来源**
- [ZipFileSystem.build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)

**本节来源**
- [ZipFileSystem.build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)

## 依赖分析

各外部集成的模块间依赖关系如下：

```mermaid
graph LR
    subgraph "Gradle 模块"
        FCL["FCL"]
        TERRACOTTA["Terracotta"]
        ZIPFS["ZipFileSystem"]
        LWJGL333["LWJGL:lwjgl-3.3.3"]
        LWJGL341["LWJGL:lwjgl-3.4.1"]
    end

    subgraph "第三方库"
        NANOH["NanoHTTPD"]
        DISCORD["discord-rpc<br/>可选"]
        OPENSSL["BouncyCastle 等加密库"]
    end

    FCL --> TERRACOTTA
    FCL --> ZIPFS
    FCL --> LWJGL333
    FCL --> LWJGL341
    FCL --> NANOH
    FCL -.可选 .-> DISCORD
    FCL --> OPENSSL
```

**图示来源**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)

**本节来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

## 性能考量

- **资源平台分页与总量限制**：CurseForge 搜索的 `totalCount` 被限制为不超过 10000（`Math.min(totalCount, 10000)`），避免超大计数参与浮点到整型转换时的精度丢失。
- **文件指纹流式计算**：`CurseForgeRemoteModRepository.calculateFingerprint` 使用 1MB 缓冲的两遍扫描，第一遍统计过滤空白符后的长度，第二遍原地剔除空白符后喂给 `MurmurHash2.hash32`，不保留过滤后的完整副本，从根本上规避大文件 OOM。
- **Modrinth 负缓存**：SHA-1 反查中 404 与 `FileNotFoundException` 都归为负结果并持久缓存，避免每次扫描模组目录都对未命中的文件发起 HTTP 请求。
- **Profile 属性缓存**：`YggdrasilService` 使用 `ObservableOptionalCache<UUID, CompleteGameProfile>`，同一个 UUID 的 profile 属性只请求一次，后台线程池大小为 2～10，有效降低重复请求。
- **设备码轮询节流**：`OAuth.authenticateDevice` 中使用 `TimeUnit.MILLISECONDS.convert(interval, TimeUnit.SECONDS)` 得到间隔，并对 `slow_down` 返回主动增加 5000ms 间隔，配合 `Thread.sleep` 避免频繁轮询触发限流。

[本节为通用性能讨论，不直接分析具体源码文件，故不提供 Sources 标注]

## 故障排查指南

| 现象 | 可能原因 | 定位线索 |
| --- | --- | --- |
| 设备码登录取消后仍在轮询 | `IS_CANCELED` 非 `volatile` 导致可见性问题 | 检查 `OAuth.IS_CANCELED` 的修饰与赋值方 |
| 授权码模式报错 `ServerResponseMalformedException` | 服务端返回非 JSON 或字段缺失 | `AuthenticationException` 的 JSON 反序列化分支 |
| Yggdrasil 刷新后角色不符 | `selectedProfile` 不匹配 | `YggdrasilService.refresh` 的 `ServerResponseMalformedException` |
| 密码重登一直弹框 | 服务端持续拒绝旧凭据 | `ClassicAccountLoginDialog.logInWithPassword` 失败回调 |
| CurseForge 搜索结果为空 | API Key 为 `"null"` 或无候选人地址 | `isAvailable()` 与 `injectURLWithCandidates` |
| 搜索结果排序异常 | 归一化/Levenshtein 分数计算 | `normalizeRelevanceKey`、`calculateTotalPages` |
| Modrinth 反复白查同一文件 | 未正确处理 404/410 的负缓存 | `getRemoteVersionByLocalFile` 的 catch 分支 |
| 组网卡住、不再出现新 VpnService 请求 | VpnServiceRequest 未在 30 秒内完成 | `TerracottaAndroidAPI.pendingRequest` 与 `startVpnService` |
| VPN 被系统抢占 | 用户撤销或另启 VPN | `TerracottaVPNService.onRevoke()` |
| 触控代理无反应 | `createProxy` 抛错被静默吞掉 | `Logging.LOG.warning` 日志 |
| 本地皮肤服务 404 | 纹理 hash 不在 `Texture` 表中 | `YggdrasilServer.texture` |
| 压缩包打不开 | `java.nio.file.spi.FileSystemProvider` 未被加载 | `META-INF/services` 是否打入 APK |

**本节来源**
- [OAuth.java:30-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L30-L200)
- [ClassicAccountLoginDialog.kt:33-77](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt#L33-L77)
- [ModrinthRemoteModRepository.java:130-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthRemoteModRepository.java#L130-L180)
- [TerracottaAndroidAPI.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java#L120-L200)
- [TerracottaVPNService.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/TerracottaVPNService.java#L120-L200)
- [TouchController.kt:45-75](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt#L45-L75)
- [YggdrasilServer.java:150-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/offline/YggdrasilServer.java#L150-L180)

## 结论

FoldCraftLauncher 的外部系统集成可分为认证、资源平台、局域网组网、设备输入代理与基础设施服务五大面。它们的共同特征是：

1. **通过接口抽象解耦实现细节**——`OAuth` 同时支撑授权码与设备码；`YggdrasilProvider` 让认证服务地址可插拔；`RemoteModRepository` 统一 CursecForge 与 Modrinth；`HttpServer` 统一了本地服务的路由风格；
2. **重视边界错误与降级**——DNS 失败重试、JSON 反序列化异常转换、VpnService 请求 30 秒超时、`IOException` 聚合 suppressed 异常；
3. **显式声明跨线程可见性与生命周期**——`IS_CANCELED` 用 `volatile`；`running`、`isStopping`、`runtimeContext`、`pendingRequest` 均为 `volatile`；
4. **通过独立 module 解决 SPI 与原生依赖的打包问题**——`ZipFileSystem` 与 `Terracotta` 均以清晰 namespace + manifest 方式交付。

在实际维护中，建议优先从「异常链路」入手：认证链路走到 `AuthenticationException` 家族、资源链路关注 `RemoteModCache` 的键与 TTL、组网链路关注 `VpnServiceRequest` 是否被 30 秒超时消费，即可快速定位绝大多数问题。

[本节为总结性内容，不直接分析具体源码文件，故不提供 Sources 标注]

## 附录

### 外部系统权限与依赖汇总

| 外部系统 | 所需 Android 权限 | 依赖模块 / 第三方库 | 注意事项 |
| --- | --- | --- | --- |
| Mojang / Microsoft OAuth | `INTERNET`、`ACCESS_NETWORK_STATE` | 自研 `HttpRequest`、`NetworkUtils`、`OAuth` | 设备码轮询需 `volatile IS_CANCELED`；授权码模式需回调服务；`expiresIn` 上限 900 秒 |
| Yggdrasl / authlib-injector | `INTERNET` | `YggdrasilService`、`YggdrasilProvider` | Provider 只提供 URL 生成；`uploadSkin` 使用 `Authorization: Bearer` 头与 multipart |
| 离线 Yggdrasil 本地服务 | 无（仅本地回环） | `NanoHTTPD`、`HttpServer` | 始终 `localhost`；`skinDomains` 仅 `127.0.0.1`/`localhost`；texture 返回 404 |
| CurseForge | `INTERNET` | `CurseForgeRemoteModRepository`、`CurseAddon` | 需 `X-API-KEY`；`totalCount` 上限 10000；`pageSize` 最多 10000；指纹跳过一个历史 issue 的固定哈希 |
| Modrinth | `INTERNET` | `ModrinthRemoteModRepository` | 使用 `offset`/`limit` 分页；`facets` 传参；404/410 必须负缓存 |
| EasyTier + Terracotta JNI | `android.permission.BIND_VPN_SERVICE` | `Terracotta` 模块（native `terracotta.so`）+ `appcompat` | 需 `android:exported="true"` 与 `<action android:name="android.net.VpnService"/>`；VpnServiceRequest 30 秒超时 |
| TouchController 代理 | `VIBRATE` | `top.fifthlight.touchcontroller.*`（外部 SDK） | socket 名通过 `TOUCH_CONTROLLER_PROXY_SOCKET` 环境变量传递；创建失败静默降级 |
| Discord RPC | 无额外权限 | `discord-rpc`（可选） | 应条件编译，初始化失败需降级，避免 ClassNotFoundException |
| Zip FileSystem SPI | 无 | 独立 module `ZipFileSystem`（namespace=`com.sun.nio.zipfs`） | `META-INF/services/java.nio.file.spi.FileSystemProvider` 必须由 module 打包到最终 APK |

**本节来源**
- [AndroidManifest.xml:1-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L207)
- [build.gradle.kts (Terracotta):1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [ZipFileSystem.build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)