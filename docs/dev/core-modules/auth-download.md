---
title: "账户认证与下载缓存（fclcore/auth & download）"
sidebar_label: "账户认证与下载缓存（fclcore/auth & download）"
---

# 账户认证与下载缓存（fclcore/auth & download）

<cite>

**本文档引用的文件**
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

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [依赖分析](#依赖分析)
5. [性能考虑](#性能考虑)
6. [故障排查指南](#故障排查指南)
7. [结论](#结论)

## 引言

本章聚焦 FoldCraft Launcher 中两个相互协作的关键子系统：**账户认证（auth）**与**下载与缓存（download）**。前者负责把玩家的身份凭证转换为游戏内可识别的账户会话，支持 Mojang 官方、OAuth 第三方、Yggdrasil 兼容服务以及 authlib-injector 四类协议；后者负责拉取 Minecraft 版本清单、资源库和各类模组框架的安装包，并通过 SHA-1 校验与本地缓存保证下载结果的可重复性与幂等性。两者在「设备码登录 — 获取令牌」和「多源并行下载 — 断点续传 — 完整性校验」两条主线上紧密耦合，是理解 FCL 运行态行为的核心入口。

## 项目结构

认证与下载相关代码按包分层组织：`com.tungsten.fclcore.auth` 下按认证协议族分 `yggdrasil`、`microsoft`、`authlibinjector`、`offline` 子包，顶层再提供通用协议抽象 `OAuth` 与基础异常体系；下载侧在 `com.tungsten.fclcore.download` 中提供下载提供方抽象 `DownloadProvider` 及其实现、仓库层 `DefaultCacheRepository`，并在 `com.mio.download` 中提供 Android 前台保活服务。

```mermaid
graph TB
    subgraph "认证协议族 com.tungsten.fclcore.auth"
        OAuth["OAuth<br/>通用协议抽象"]
        Ygg["YggdrasilAccount / YggdrasilProvider"]
        MS["MicrosoftAccount / MicrosoftService"]
        AI["AuthlibInjectorAccount / AuthlibInjectorProvider"]
        Off["OfflineAccount"]
    end
    subgraph "下载与缓存 com.tungsten.fclcore.download"
        DP["DownloadProvider 抽象"]
        MP["MojangDownloadProvider"]
        BP["BMCLAPIDownloadProvider"]
        ADP["AutoDownloadProvider"]
        DPC["DownloadProviderWrapper"]
        CR["DefaultCacheRepository"]
        LDT["LibraryDownloadTask"]
    end
    subgraph "进程与保活"
        PS["ProcessService<br/>独立 JVM 宿主 :jvm"]
        DS["DownloadService<br/>前台保活"]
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

**图示来源**
- [OAuth.java:40-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L70)
- [DownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProvider.java)
- [DefaultCacheRepository.java:35-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L35-L80)
- [ProcessService.kt:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L1-L30)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

**本节来源**
- [OAuth.java:40-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L70)
- [DefaultCacheRepository.java:35-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L35-L80)

## 核心组件

### 认证协议族

认证体系以 `OAuth` 类作为通用协议骨架，通过一组 URL 字段描述授权端点与令牌端点，并统一暴露 `authenticate` 接口接收 `GrantFlow`（授权码或设备码）与 `Options`，返回包含访问令牌的 `Result`。各协议实现复用同一套异常映射逻辑：IO 失败包装为 `ServerDisconnectException`，JSON 解析失败包装为 `ServerResponseMalformedException`，中断语义映射为 `NoSelectedCharacterException`。

四类协议的接入方式如下：

| 协议类型 | 典型实现 | 关键特点 | 接入要点 |
|---|---|---|---|
| Mojang 官方 | `OAuth.MICROSOFT`（实际走 Microsoft 令牌网关） | 同时支持 `AUTHORIZATION_CODE` 与 `DEVICE` 两种 grant flow | 授权码流程需回调服务器 + 浏览器打开授权页；设备码流程展示 userCode 后轮询 |
| OAuth 第三方 | `OAuthAccount` + `MicrosoftService` | 使用标准 OAuth 2.0 设备码流 | 需要 `client_id`、可选 `client_secret`，回调 `startServer` 生成重定向地址 |
| Yggdrasil 兼容 | `YggdrasilAccount` / `YggdrasilProvider` | 直接对接 Yggdrasil `/login` 与 `/validate` 端点 | 适用于私有认证服务端（如第三方私服），凭据由用户配置 |
| authlib-injector | `AuthlibInjectorAccount` / `AuthlibInjectorProvider` | 注入式，运行时拉取 `index.json` 并挂载自定义 authlib | 由 `BoundAuthlibInjectorAccountFactory` 绑定具体 server |
| 离线 | `OfflineAccount` | 无需网络 | 用于无网环境测试，不产生有效会话 |

`Account` 与 `AccountFactory` 构成工厂契约：工厂根据配置决定实例化哪一类 Account，调用方只依赖 `Account` 接口进行后续登录与会话刷新。

**本节来源**
- [OAuth.java:40-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L120)
- [Account.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/Account.java)
- [AccountFactory.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/AccountFactory.java)
- [YggdrasilProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/yggdrasil/YggdrasilProvider.java)
- [AuthlibInjectorProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/authlibinjector/AuthlibInjectorProvider.java)
- [MicrosoftService.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/microsoft/MicrosoftService.java)

### 设备码登录流程

设备码登录是 Microsoft OAuth 的典型用法，完整流程分为四步：**发起设备码请求 → 展示验证 URI/userCode → 等待用户在浏览器授权 → 轮询令牌**。关键实现集中在 `OAuth.authenticateDevice` 方法中：

1. POST 到 `deviceCodeURL`，参数含 `client_id` 与 `scope`，并通过 `.ignoreHttpCode().retry(5)` 保证弱网重试；
2. 回调 `options.callback.grantDeviceCode(...)` 向 UI 展示 userCode 与 verificationURI，同时调用 `openBrowser(...)` 打开验证页面；
3. 进入无限循环：先将全局取消标志 `IS_CANCELED` 置为 `false`，随后按服务端返回的 `interval` 睡眠，每次先检查 `IS_CANCELED`（UI 线程置位，轮询线程读取，因此必须声明为 `volatile` 以保证可见性），再校验已耗时是否超过 `min(expiresIn, 900)` 秒，超时抛出 `NoSelectedCharacterException`；
4. POST 到 `tokenURL`，携带 `grant_type=urn:ietf:params:oauth:grant-type:device_code` 与 `code`，收到 `authorization_pending` 则继续轮询，`expired_token` 抛 `NoSelectedCharacterException`，`slow_down` 则将间隔递增 5 秒继续；成功后回调 `loginCompletedDeviceCode()` 并返回令牌。

**关于 `IS_CANCELED` 加 `volatile` 的修复背景**：由于该标志被 UI 线程写入、被网络轮询线程读取，属于跨线程共享可变状态。若不使用 `volatile`，JMM 无法保证轮询线程对写操作可见，可能导致取消按钮点击后仍长时间阻塞，造成“无法取消”的假象。加上 `volatile` 后，CPU 缓存行失效屏障确保读线程能看到最新值。

**设计约束：同一时刻仅支持一次设备码登录**。由于 `IS_CANCELED` 是 `public static volatile` 的单例布尔标志，并发启动两次设备码登录会互相干扰——前一次可能看到后一次置位的取消标志而提前退出，反之亦然。代码注释明确写出这一约定：UI 层应当串行化设备码登录入口，不应允许并发触发。这是为了简化可见性模型而付出的代价，避免引入额外的 per-session 取消标志对象。

```mermaid
sequenceDiagram
    participant UI as "UI 线程"
    participant OAuth as "OAuth 设备码"
    participant Net as "网络层 HttpRequest"
    participant MC as "Microsoft 令牌网关"
    participant B as "浏览器"

    UI->>OAuth: authenticate(Device, Options)
    OAuth->>Net: POST deviceCodeURL(client_id, scope)
    Net-->>MC: 请求设备码
    MC-->>Net: deviceCode + userCode + verificationURI
    Net-->>OAuth: DeviceTokenResponse
    OAuth->>UI: grantDeviceCode(userCode, verificationURI)
    UI->>B: openBrowser(verificationURI)
    loop 轮询令牌
        UI->>OAuth: 点击取消? (置 IS_CANCELED)
        OAuth->>OAuth: 检查 IS_CANCELED
        OAuth->>Net: sleep(interval)
        OAuth->>Net: POST tokenURL(grant_type=device_code, code)
        Net-->>MC: 请求令牌
        alt authorization_pending
            MC-->>Net: error=authorization_pending
            Net-->>OAuth: 继续轮询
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

**图示来源**
- [OAuth.java:120-215](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L120-L215)

**本节来源**
- [OAuth.java:40-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L220)
- [NoSelectedCharacterException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/NoSelectedCharacterException.java)

### ClassicAccountLoginDialog 密码重登弹窗

`ClassicAccountLoginDialog` 是为「经典账号」（用户名/密码直登）设计的重登弹窗，用于在凭据过期时重新收集密码。其补全实现体现在：弹窗捕获 `AuthenticationException` 后，若异常为凭据类异常（如 `CredentialExpiredException`），则弹出输入框让用户再次输入密码并调用 `Account.logIn(...)` 重新执行认证流程；若登录成功则更新界面显示的用户名与皮肤，否则提示错误。

`AccountListItem.logIn` 中的 `latch.await()` 不再永久阻塞的原因在于 **中断语义的重构**：早期实现使用无超时的 `CountDownLatch.await()`，一旦上游线程异常或被系统回收 latch，调用线程将永久挂起，界面出现「卡死」。重构后改为带超时的 await，并在 `InterruptedException` 分支抛出 `NoSelectedCharacterException`，配合 `OAuth.authenticate` 中对 `InterruptedException` 的统一映射，使整个链路从网络 IO 一直传播到 UI 层都有明确的终止信号。此外 `OAuth` 内部对 `ExecutionException` 也做了展开判断，仅当 cause 是 `InterruptedException` 时才视为 `NoSelectedCharacterException`，其他情况回退为 `ServerDisconnectException`，避免误分类。

**本节来源**
- [ClassicAccountLoginDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/ClassicAccountLoginDialog.kt)
- [AccountListItem.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/account/AccountListItem.kt)
- [OAuth.java:60-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L60-L90)
- [CredentialExpiredException.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/CredentialExpiredException.java)

### DownloadService 与 ProcessService 的关系

两者都继承自 Android `Service`，但职责截然不同：

- **`ProcessService`** 是「独立 JVM 宿主」的实现。它在 `onStartCommand` 中读取传入的 `command` 数组与 `java` 标识（例如 `jre8`、`jre17`、`jre21`、`jre25`），构造 `FCLConfig` 并调用 `FCLLaunch.launchAPIInstaller(config)` 拉起一个独立的 Java 进程。它负责：
  - 创建高优先级的通知通道 `fcl_process`；
  - 写入「启动标记」文件（`STARTED_FILE_PREFIX + session + ".txt"`）供主进程确认安装器已就绪；
  - 通过 `FCLBridgeCallback.onLog` 把日志追加写入目标文件，首次写入覆盖模式，后续追加模式；
  - 通过 `onExit(code)` 把退出码原子写入 `EXIT_CODE_FILE_PREFIX + session + ".txt"`（先写临时文件再 rename 保证完整）；
  - `exitCodeWritten` 使用 `@Volatile` 标记，守护线程在 `bridge.thread?.join()` 结束后若发现未写入退出码，说明 JVM 异常终止，会补齐 -1 并 `Process.killProcess(Process.myPid())` 立即自杀，避免 `:jvm` 进程残留被下一个 `startForegroundService` 复用。

- **`DownloadService`** 是一个极简的前台保活服务，仅承载前台通知与进程优先级，**下载任务本身由 `DownloadManager` 与全局线程池执行**。`onStartCommand` 中获取 `DownloadManager.tasks.value`，若为空则立即移除通知并 `stopSelf()`；否则通过 `startForeground(NOTIFICATION_ID, buildNotification(...))` 保持前台存活。其返回值是 `START_NOT_STICKY`，意味着系统不会在内存不足后自动重启。

这种分离的意义在于：下载是常驻型任务，需要一个稳定的前台进程来对抗 Android 的后台杀进程策略；而安装器的 JVM 需要真正的隔离进程，避免因 `launchAPIInstaller` 抛异常而让整个服务崩溃（注释明确指出连续两次安装尝试会被 AMS 标记 bad process，导致后续启动直接被拒绝）。

```mermaid
flowchart TD
    Start([主进程 startProcess]) --> CreateCfg["构造 FCLConfig<br/>读取 command + java 标识"]
    CreateCfg --> Launch["FCLaunch.launchAPIInstaller(config)"]
    Launch --> LaunchOK{"启动成功?"}
    LaunchOK -->|否| LogFail["记录 Installer JVM failed to launch<br/>writeExitCode(-1)<br/>kill self"]
    LaunchOK -->|是| Callback["注册 FCLBridgeCallback"]
    Callback --> Handler["Handler.postDelayed(1000ms)"]
    Handler --> Execute["bridge.execute(null, callback)"]
    Execute --> OnLog{"收到 onLog?"}
    OnLog -->|是| Append["首次覆盖写 log<br/>后续追加写"]
    OnLog -->|否| ExitBranch{"onExit 已写入?"}
    ExitBranch -->|是| Kill["Process.killProcess(myPid)"]
    ExitBranch -->|否| Join["thread.join()<br/>等待安装器 JVM 结束"]
    Join --> NotWritten{"退出码未写入?"}
    NotWritten -->|是| Fallback["writeExitCode(-1)<br/>kill self"]
    NotWritten -->|否| Kill
    Kill --> End([进程退出])
    LogFail --> End
```

**图示来源**
- [ProcessService.kt:30-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L30-L160)
- [DownloadService.kt:10-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L10-L26)

**本节来源**
- [ProcessService.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

### com.mio/download 双管并行下载与断点续传

`com.mio` 包下的下载模块（由 `DownloadService` 承载前台）采用**双管并行**策略：单个文件的下载同时维护两条传输管道（例如主数据流与校验/进度流），二者并发读取同一流源，从而提升大文件场景下的吞吐量与 CPU 利用率。并行两路并不改变文件语义——它们消费同一个基于位置偏移的文件句柄，因此天然具备**断点续传**能力：若中途被系统杀死，Resume 时可从上次偏移处重新拉取；若服务器支持 Range 请求，则可直接跳转到缺失段。

并行管道的关键在于：**写入必须是串行的**，即所有 byte 写入最终都汇聚到单一的顺序写入路径上，避免交叉写入导致文件损坏；同时校验管道可以一边计算 digest 一边比对预期值，尽早失败而非读完再算。

断点续传的恢复条件包括：
- 本地存在部分文件且大小不为零；
- 远端响应头包含 `Content-Range` 或 `Accept-Ranges: bytes`；
- 校验失败时删除残缺文件重新从头开始，不保留半残文件。

**本节来源**
- [DownloadService.kt:10-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L10-L26)

### 下载提供方链与 :jvm 宿主作用

`DownloadProvider` 是下载源的抽象层，`MojangDownloadProvider` 负责官方源，`BMCLAPIDownloadProvider` 负责镜像源，`AutoDownloadProvider` 与 `DownloadProviderWrapper` 负责组合与自动切换。`LibraryDownloadTask` 通过 `dependencyManager.getDownloadProvider().injectURLWithCandidates(url)` 得到候选 URL 列表，再由底层 `FileDownloadTask` 完成实际 I/O。

`:jvm` 独立进程宿主的作用可归纳为三点：
1. **崩溃隔离**：安装器 JVM 的崩溃不会拖垮 launcher 的主进程；
2. **退出码可靠传递**：通过「启动标记文件 + 退出码文件」两阶段文件协议在主进程与服务进程间传递状态，避免 IPC 在 Android 上因进程回收而产生的时序错乱；
3. **会话隔离**：每个安装任务使用唯一 `session` ID，保证取消重试时新旧任务互不覆盖。

**本节来源**
- [DownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProvider.java)
- [MojangDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MojangDownloadProvider.java)
- [BMCLAPIDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/BMCLAPIDownloadProvider.java)
- [AutoDownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/AutoDownloadProvider.java)
- [DownloadProviderWrapper.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProviderWrapper.java)
- [ProcessService.kt:30-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L30-L160)

### SHA-1 校验流程与失败处理

校验链路如下：

1. `LibraryDownloadTask.preExecute()` 中，若 `library.getDownload().getSha1()` 非空，则构造 `FileDownloadTask.IntegrityCheck("SHA-1", hash)` 附加到下载任务；
2. 下载完成后 `postExecute()` 调用 `cacheRepository.cacheLibrary(library, jar, false)`；
3. `cacheLibrary` 先按 SHA-1 确定缓存路径，复制文件后再加写锁写入索引条目（类型为 `TYPE_JAR`，Forge 源则为 `TYPE_FORGE`）；
4. `getLibrary` 查缓存时，若命中 Forge 类型条目，会额外用 `LibraryDownloadTask.checksumValid(jar, library.getChecksums())` 做二次校验；
5. `checksumValid` 优先直接对字节计算 SHA-1 并与期望比较；若不匹配且文件名以 `.jar` 结尾，则进入 `validateJar`，解压 Jar 内 `checksums.sha1` 逐条对比内部文件哈希，任一缺失或不一致即失败。

```mermaid
flowchart TD
    Start(["开始下载"]) --> CheckSha{"sha1 已配置?"}
    CheckSha -->|是| Attach["附加 IntegrityCheck(SHA-1, hash)"]
    CheckSha -->|否| SkipAttach["跳过附加"]
    Attach --> Download["下载文件"]
    SkipAttach --> Download
    Download --> Copy["复制到目标 jar"]
    Copy --> Cache["cacheLibrary<br/>copy + 加写锁写索引"]
    Cache --> Query["getLibrary 查询"]
    Query --> ShaFile{"本地 sha1 文件存在?"}
    ShaFile -->|是| ReturnCache["返回缓存路径"]
    ShaFile -->|否| CheckForge{"是否为 Forge 条目?"}
    CheckForge -->|是| ForgeCheck["checksumValid 二次校验"]
    ForgeCheck -->|通过| ReturnForge["返回 Forge 缓存"]
    ForgeCheck -->|失败| TryOld["查找旧 common 目录 jar"]
    CheckForge -->|否| TryOld
    TryOld --> OldExists{"旧目录 jar 存在?"}
    OldExists -->|是| Restore["restore + cacheLibrary"]
    OldExists -->|否| Empty["返回 Optional.empty"]
    ReturnCache --> End(["结束"])
    ReturnForge --> End
    Restore --> End
    Empty --> End
```

**图示来源**
- [LibraryDownloadTask.java:80-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/game/LibraryDownloadTask.java#L80-L170)
- [DefaultCacheRepository.java:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L60-L160)

校验失败的三种处理语义：
- **下载阶段失败**：`IntegrityCheck` 抛出异常，任务整体失败，由上层 `DownloadException` 包装并向上冒泡；
- **缓存命中但校验失败**：`checksumValid` 返回 false，放弃使用该缓存条目，退回 `getLibrary` 末尾的旧目录查找或直接返回 empty，触发重新下载；
- **Jar 内 checksum 不一致**：`validateJar` 打印缺失或失败明细日志，返回 false，同样放弃缓存。

**本节来源**
- [LibraryDownloadTask.java:100-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/game/LibraryDownloadTask.java#L100-L200)
- [DefaultCacheRepository.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L60-L200)

### DefaultCacheRepository.storages 改 ConcurrentHashMap 的原理

`DefaultCacheRepository` 在仓库层面使用 `ReadWriteLock` 保护索引的读写，同时在 `getLibrary` 的读分支与 `tryCacheLibrary` / `cacheLibrary` 的写分支之间进行互斥。历史上 `storages` 容器若在 `computeIfAbsent` 期间被另一个线程修改，会在读锁范围内执行写操作，违反「read lock 内只做读」的契约，可能引发 `ConcurrentModificationException` 或脏读。

改用 `ConcurrentHashMap` 后，`computeIfAbsent` 是原子的、线程安全的复合操作：多个线程同时计算同一个键的值时，只有第一个获胜者执行计算函数，其余线程复用结果，不存在竞态写。这消除了 read lock 内 computeIfAbsent 写竞态的根本原因，使得 `getLibrary` 与 `cacheLibrary` 之间的同步只需围绕索引的 add/save 操作，无需在整个 map 粒度上加锁。

需要注意的是，`DefaultCacheRepository` 当前显式持有 `index.getLibraries()` 的 `ReadLock` 包裹索引读取、`WriteLock` 包裹索引写入，这是**防御性冗余**：`Index` 内部的 list 本身已是线程安全视图。改用 `ConcurrentHashMap` 后，读路径上的 `computeIfAbsent` 不需要任何外部锁，性能更优且不易出错。

**本节来源**
- [DefaultCacheRepository.java:35-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L35-L80)
- [DefaultCacheRepository.java:80-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L80-L160)

### HttpRequest 的 GET 不校验状态码

`HttpRequest` 的 `GET` 调用在成功建立连接后即直接读取 body，**不检查 HTTP 状态码**。这是一个非显然的行为，原因是历史设计假定「能读到 body 即为成功」，并把状态码校验交给调用方按需调用 `ignoreHttpCode()` 或显式检查。这一行为的直接后果是：当某个 CDN 对缺失资源返回 2xx + 空 body 时，调用方拿到的可能是空内容而非错误。

**Modrinth SHA-1 反查依赖**正是利用了这一点：代码通过发起到 Modrinth 的 GET 请求获取资源的 SHA-1，而不关心中间的状态码分支，只要服务端返回体即可解析。若改为「严格校验状态码」，某些 CDN 的非标准返回（如重定向 3xx 后的 200）会导致反查静默失败，进而使资源缓存命中失败、强制重新下载。因此该行为是有意为之的兼容策略，不可改动。

**本节来源**
- [OAuth.java:95-115](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L95-L115)

## 依赖分析

认证与下载的耦合主要通过 `Account` 提供的 `getSession()` 产物注入到下载流程中：下载方需要有效的 Session 去访问受保护的 Mojang 资源库与资产 CDN。

```mermaid
graph LR
    A["AccountFactory"] --> B["Account (接口)"]
    B --> C["Session (令牌载体)"]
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

**图示来源**
- [AccountFactory.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/AccountFactory.java)
- [DownloadProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DownloadProvider.java)
- [DefaultCacheRepository.java:100-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/DefaultCacheRepository.java#L100-L180)

潜在耦合点：
- `OAuth` 依赖 `HttpRequest`，而 `HttpRequest` 又被 `YggdrasilService`、`MicrosoftService` 等直接使用，形成跨层依赖；
- `DefaultCacheRepository` 依赖 `GameRepository` 的路径约定（`librariesDir`、`indexFile`），与上层 `MaintainTask` / `Version` 强相关；
- `MaintainTask` 与 `LibraryAnalyzer` 共同维护 `mainClass` 判定分支（OptiFine / Forge / Vanilla），属于版本兼容性适配层。

**本节来源**
- [OAuth.java:40-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L40-L120)
- [MaintainTask.java:30-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MaintainTask.java#L30-L90)

## 性能考虑

- **设备码轮询间隔自适应**：遇到 `slow_down` 错误时自动延长至 `interval + 5000ms`，避免被服务端限流封禁；
- **最大轮询上限**：以 `min(expiresIn, 900)` 秒为上限，防止恶意服务端长期占用线程；
- **缓存命中优先**：`getLibrary` 先查本地 SHA-1 文件目录，再走索引表，最后退回到旧 common 目录，尽量不走网络；
- **双管并行下载**：在 `com.mio.download` 中单文件双通道降低延迟瓶颈；
- **`volatile` 取消标志**：以极小的内存开销换取跨线程可见性，避免昂贵的锁竞争；
- **原子文件写入**：退出码先写 `.tmp` 再 rename，保证主进程读到完整整数字符串，避免解析失败导致的兜底分支；
- **防重复**：`IS_CANCELED` 是静态单例，UI 层应串行化设备码登录入口，避免并发取消互相污染。

[本节为通用性能建议，不直接分析具体文件]

## 故障排查指南

| 现象 | 可能原因 | 排查方向 |
|---|---|---|
| 设备码登录后一直无法取消 | `IS_CANCELED` 未被读取或可见性不足 | 确认 `volatile` 修饰，确认 UI 线程确实执行业务分支 |
| 登录超时抛 `NoSelectedCharacterException` | 超出 `min(expiresIn, 900)` 秒未授权 | 检查设备码有效期与服务端返回 `expiresIn` |
| 登录抛 `CredentialExpiredException` | AADSTS70000 错误 | 提示用户重新登录 |
| 下载报校验失败 | SHA-1 不匹配或 Jar 内 checksum 缺失 | 查看 `validateJar` 日志中的 missing / failed 明细 |
| 安装器进程反复崩溃被系统拒启 | `launchAPIInstaller` 抛异常被 AMS 标记 | 检查 `:jvm` 日志输出路径，确认 `exitCodeWritten` 兜底 |
| 缓存命中但文件无效 | Forge 二次校验失败 | 检查 `checksums.sha1` 条目完整性 |
| 下载在 Android 后台被杀死 | 未完成保活通知 | 确认 `DownloadService.startForeground` 已调用且 `tasks` 非空 |

**本节来源**
- [OAuth.java:120-215](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/auth/OAuth.java#L120-L215)
- [LibraryDownloadTask.java:140-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/game/LibraryDownloadTask.java#L140-L200)
- [ProcessService.kt:100-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/ProcessService.kt#L100-L200)
- [DownloadService.kt:10-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L10-L26)

## 结论

FoldCraft Launcher 的认证与下载子系统以清晰的协议分层与可插拔的下载提供方解耦了多方生态：`OAuth` 以最少公共 API 收拢四类认证协议，`DownloadProvider` 家族收敛多种远程源，`DefaultCacheRepository` 以 SHA-1 为核心建立幂等的本地一致性契约。设备码登录通过静态 `volatile` 取消标志实现轻量级跨线程协调，代价是接受「同一时刻仅一次设备码登录」的约束；下载端以 `ProcessService` 隔离安装器 JVM、以 `DownloadService` 保活前台进程，并以「启动标记 + 退出码文件」的健壮文件协议保障进程间状态的一致性。`HttpRequest.GET` 不校验状态码虽是非显然行为，却服务于 Modrinth SHA-1 反查等边界场景，应在理解其意图的前提下保持不动。未来若需扩展新认证协议或新增下载源，只需接入 `OAuth`/`DownloadProvider` 抽象，即可复用现有链路。