---
title: "Activity/Fragment 层与 Settings"
sidebar_label: "Activity/Fragment 层与 Settings"
---

# Activity/Fragment 层与 Settings

<cite>

**本文引用的文件**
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

## 目录

1. [引言](#引言)
2. [项目结构定位](#项目结构定位)
3. [Activity 与 Fragment 职责边界](#activity-与-fragment-职责边界)
4. [设置模型与 Settings 单例](#设置模型与-settings-单例)
5. [版本升级逻辑与 version_map.json](#版本升级逻辑与-version_mapjson)
6. [局域网联机 Terracotta 集成点](#局域网联机-terracotta-集成点)
7. [scoped 与 util 的职责归属](#scoped-与-util-的职责归属)
8. [DataStore 偏好配置读写与迁移](#datastore-偏好配置读写与迁移)
9. [AndroidManifest 注册与 Intent 过滤](#androidmanifest-注册与-intent-过滤)
10. [常见问题排查](#常见问题排查)
11. [结论](#结论)

## 引言

本文聚焦 FoldCraft Launcher 中「界面活动层」和「用户设置」相关代码，包括 activity、game、setting、fragment、upgrade、terracotta、scoped 以及 com.mio.datastore 的数据持久化封装。阅读目标不是理解完整的启动链，而是明确：

- 哪些类负责页面展示、初始化与生命周期；
- 设置数据如何以 DataStore 和传统 JSON 并存；
- 新版本升级的入口、检查流程与本地版本映射文件的关系；
- 局域网联机如何申请 VPN 服务并把状态暴露给 UI；
- 各 Activity 在 AndroidManifest 中的注册方式、exported 策略与权限声明；
- 升级卡住、权限被拒、设置不保存等典型问题的定位方向。

## 项目结构定位

从源码阅读文档可知，`com.tungsten.fcl` 根目录下按主题划分了 activity（约 7 个）、game（约 23 个）、setting（约 15 个）、fragment（2 个）、upgrade（4 个）、terracotta（6 个）、scoped（1 个）、util（9 个）等包，共约 13.3K 行。`com.mio` 包则承担工具、下载、皮肤、插件、DataStore 等横向支撑能力。

```mermaid
graph TB
    subgraph "应用与入口"
        App["FCLApp<br/>Application"]
        Splash["SplashActivity<br/>引导 + 运行库就绪检查"]
        Main["MainActivity<br/>主菜单 + 页面装配"]
    end

    subgraph "界面层"
        Runtime["RuntimeFragment<br/>运行库安装进度"]
        Eula["EulaFragment<br/>用户协议"]
        JVM["JVMActivity<br/>游戏与 Jar 执行容器"]
        Crash["JVMCrashActivity<br/>崩溃日志页"]
    end

    subgraph "启动编排"
        Helper["LauncherHelper<br/>版本 → 模组 → Java → 依赖 → 登录 → 确认"]
        Repo["FCLGameRepository<br/>版本仓库与 LaunchOptions 组装"]
    end

    subgraph "设置域"
        SettingsCore["Settings<br/>一次性总初始化"]
        ConfigHolder["ConfigHolder<br/>config.json 加载"]
        Store["AppSettingsPreference<br/>DataStore 合并文件"]
    end

    subgraph "功能扩展"
        Upgrade["upgrade<br/>远程版本 + 更新弹窗"]
        Terra["terracotta<br/>局域网联机 VPN"]
        Scoped["scoped<br/>存储访问框架"]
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

**图示来源**
- [SplashActivity.kt:60-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L180)
- [Settings.java:26-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java#L26-L53)
- [LauncherHelper.kt:80-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L80-L200)
- [FolderProvider.java:33-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/scoped/FolderProvider.java#L33-L110)
- [Terracotta.java:46-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L46-L140)

**本节来源**
- [08-fcl-activity-game-setting.md:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L1-L45)
- [AndroidManifest.xml:1-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L80)

## Activity 与 Fragment 职责边界

### SplashActivity：入口引导与运行库检查

`SplashActivity` 是清单中标记为 `LAUNCHER` 的活动，同时通过 `ImportActivity` 别名接收 ZIP、MRPACK、7Z 等整合包 `ACTION_VIEW`。其职责依次为：

1. 先检查用户协议与隐私政策，未同意时替换为 `EulaFragment`，同意前不申请权限、不联网。
2. 显示不可取消的存储说明弹窗，并写入 `launcher` SharedPreferences 中的同意标记。
3. 按 Android 版本区分：具有存储管理权限时直接进入初始化，否则请求运行时权限。
4. 在 IO 协程中加载路径表、启动日志，再逐项检测 LWJGL、Cacio、多个 JRE、JNA 是否就绪。
5. 全部就绪后调用 `enterLauncher()`；否则用 `RuntimeFragment` 提示安装缺失运行库。

关键行为还包含：每三天清理一次缓存父目录、将外部打开的整合包复制到 cache 并以 `modpack_cache_path` extra 跳转 `MainActivity`，并使用无动画过渡以减少视觉抖动。

**本节来源**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)

### MainActivity：UI 装配与启动入口

`MainActivity` 是最重的页面。它装配垂直 ViewPager2 承载主页、版本管理、下载、控件、联机、设置、账户、版本列表等页面，并处理返回键回桌、首页杀进程、右栏收起展开、长按版本卡切换、长按启动键弹出渲染器选择对话框等行为。点击启动时，先校验控制器与启动项是否已初始化，再由 `LauncherHelper` 完成完整启动链。

**本节来源**
- [08-fcl-activity-game-setting.md:46-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L46-L90)

### RuntimeFragment 与 EulaFragment

`EulaFragment` 只承担协议文本与同意回调；`RuntimeFragment` 只在 `SplashActivity` 进入安装流程时使用，逐项展示运行库状态，并在安装完成后自动返回主界面。

**本节来源**
- [SplashActivity.kt:90-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L90-L160)

### JVMActivity 与 JVMCrashActivity

`JVMActivity` 持有 SDL Surface、桥接 JNI JVM、处理窗口大小与软键盘遮挡，并把原生输出回传给菜单层。崩溃不在 Activity 内处理：当退出码非零时由业务侧拉起 `JVMCrashActivity`，后者运行于独立 `:crash` 进程，避免崩溃日志展示也被影响。

**本节来源**
- [AndroidManifest.xml:120-175](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L120-L175)
- [08-fcl-activity-game-setting.md:90-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L90-L140)

```mermaid
sequenceDiagram
    participant System as "系统入口"
    participant Splash as "SplashActivity"
    participant Eula as "EulaFragment"
    participant Runtime as "RuntimeFragment"
    participant Main as "MainActivity"
    participant Helper as "LauncherHelper"
    participant Game as "JVMActivity"

    System->>Splash: MAIN / LAUNCHER
    Splash->>Eula: 显示协议（未同意时）
    Eula-->>Splash: onLegalAgreementAccepted()
    Splash->>Splash: 读取存储说明与权限
    Splash->>Splash: init 检查 LWJGL / JRE / JNA
    alt 运行库未就绪
        Splash->>Runtime: replace RuntimeFragment
        Runtime-->>Splash: 安装完成回调
    end
    Splash->>Main: startActivity(MainActivity, noAnim)
    Main->>Helper: launch(profile, account, version)
    Helper->>Game: setFCLBridge 并 startActivity
    Game-->>System: 启动原生 JVM
```

**图示来源**
- [SplashActivity.kt:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L200)
- [LauncherHelper.kt:80-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L80-L200)

## 设置模型与 Settings 单例

### Settings 单例的边界

`Settings` 是一个 final 类，只提供静态实例访问器与包级 `init()`。如果直接访问尚未初始化的实例，会抛出 `IllegalStateException`，而不是懒创建，这相当于要求其他模块显式等待初始化。

`Settings.init()` 负责一次性初始化四件事：

| 初始项 | 职责 |
|---|---|
| `DownloadProviders.init()` | 下载源与下载通道 |
| `Accounts.init()` | 账号与认证服务器信息 |
| `Profiles.init()` | 玩家资料列表 |
| `Controllers.init()` | 控件配置，放在后台线程 |
| `AuthlibInjectorServers.init()` | 第三方认证注入服务 |

之后把全局 CacheRepository 指向 FCL 实现，并设置缓存目录。这一顺序很重要：许多页面在启动时会读 Profiles、Controller、Account，因此应在 Activity 进入前完成。

**本节来源**
- [Settings.java:26-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java#L26-L53)

### ConfigHolder 与 config.json

`ConfigHolder` 负责加载 `config.json`，提供全局配置的单例访问。它同时承担旧版字段迁移：原下载的 `downloadType/autoChooseDownloadType/versionListSource` 需要映射到新的 `fileDownloadSource/versionListSource`。保存走防抖的原子写，并通过 fakefx 失效机制让订阅者重新读取。

**本节来源**
- [08-fcl-activity-game-setting.md:140-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L140-L180)

### LaunchOptions 与页面设置的对应关系

启动参数主要由 `FCLGameRepository.getLaunchOptions(...)` 组装，最终交给 `FCLGameLauncher`。界面侧与启动参数的主要映射可归纳如下：

| 设置来源 | 类型 | 落入 LaunchOptions 的方式 |
|---|---|---|
| Profile 的全局设置 | 每个资料的 Profile | 作为默认值基线 |
| VersionSetting.isIsolateGameDir | Profile × 版本 | 决定是否版本隔离目录 |
| 内存选择 | 自动或手动 | 自动时预留基础内存并按设备内存比例计算 |
| 分辨率 | 窗口缩放、强制分辨率 | 若启用强制分辨率则同时写启动参数和 native 宽度高度 |
| 直连服务器 | 多玩选项 | 传入服务器地址 |
| 渲染器 | RendererPlugin 或渲染器插件 | 决定驱动插件、兼容性修正与开关 |
| 调试日志 | 启动开关 | 控制 log4j 级别及启动前 `options.txt` 生成 |

其中自动内存算法会预留固定值，并对低内存和高内存做不同比例，上限受配置文件约束。这些数值不应仅凭直觉改小，否则会导致大世界卡顿或 OOM。

**本节来源**
- [LauncherHelper.kt:80-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L80-L200)
- [08-fcl-activity-game-setting.md:180-240](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md#L180-L240)

## 版本升级逻辑与 version_map.json

### version_map.json 的定位

仓库根目录的 `version_map.json` 是一段以数组形式组织的本地已知版本清单，当前条目记录最新版本号、版本号字符串、发布日期、多语言描述、直链下载地址与网盘地址。该文件是离线或受限网络下辅助展示“最新发布”的基础数据。

需要注意的是，这个 JSON 位于仓库顶层，而应用内的远端元数据通常由更新检查模块在运行时拉取；两者用途相近但范围不同：

| 维度 | 仓库 version_map.json | 运行时 UpdateChecker |
|---|---|---|
| 位置 | 源码仓库根目录 | 应用更新检查模块 |
| 更新方式 | 随代码发布 | 可能通过网络获取 |
| 主要内容 | 版本号、发布日期、描述、下载地址 | 当前/最新版本、描述、比较结果 |
| 使用方 | 开发期参考、冷备元数据 | 更新弹窗与公告展示 |

**本节来源**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [UpdateChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateChecker.kt)
- [RemoteVersion.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/RemoteVersion.kt)

### 升级检查与弹窗交互

升级入口通常出现在主界面或设置页：先拉取/判断是否存在新版本，再把版本名、发布日期与多语言说明交给 `UpdateDialog`。`ChangelogDialog` 负责单独展示变更内容。流程图可理解为“发现新版本 → 解析描述 → 用户确认后触发下载”。

```mermaid
flowchart TD
    Start["进入主页或设置"] --> Check["发起版本检查"]
    Check --> Remote{"是否存在更新"}
    Remote -->|否| KeepCurrent["保持当前版本"]
    Remote -->|是| ShowDialog["显示 UpdateDialog 与说明"]
    ShowDialog --> UserChoice{"用户操作"}
    UserChoice -->|取消| KeepCurrent
    UserChoice -->|查看说明| Changelog["ChangelogDialog"]
    UserChoice -->|开始下载| Download["调用下载流程"]
    Download --> Installed{"安装成功"}
    Installed -->|是| Restart["重启应用"]
    Installed -->|否| Retry["失败后可重试"]
```

**图示来源**
- [UpdateDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateDialog.kt)
- [ChangelogDialog.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/ChangelogDialog.kt)
- [RemoteVersion.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/RemoteVersion.kt)

### 升级流程卡住的常见原因

升级卡住一般不在 `UpdateDialog` 本身，而在更上游的网络与下载链路：

- 清单无法解析或网络超时，导致始终没有新版本消息。
- 下载地址不可访问，但错误被吞掉或未展示。
- `updateChecker` 任务被覆盖或取消，表现为弹窗出现后长时间没有响应。
- 本地缓存 APK 写入被权限阻断，尤其是新系统分区存储或企业策略限制。
- 客户端与服务端版本号不一致时，比对逻辑认为已是最新。

排查时应先确认远端可达、APK 可直接访问、下载服务处于前台并具备 `POST_NOTIFICATIONS` 等权限。

**本节来源**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [UpdateChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateChecker.kt)

## 局域网联机 Terracotta 集成点

### 模式与状态

`Terracotta` 以 Java 静态门面对外暴露模式、状态属性、扫描主机与加入来宾等操作，内部把变化推送到 `TerracottaState.Ready`。可用的公开模式包括主机 `HOST` 和来宾 `GUEST`。所有状态变更都经 `InvocationDispatcher` 切回 Android 主线程，以便 UI 观察属性变化。

| API | 作用 | 前置条件 |
|---|---|---|
| `initialize(context)` | 初始化 SDK、开启状态轮询与通知 | 只需调用一次 |
| `setWaiting(context, manual)` | 停止监听或按需关闭 VPN，重置到等待态 | 已初始化 |
| `setScanning(room, player, extraNodes)` | 作为主机开始查找房间 | 状态必须是 Waiting |
| `setGuesting(room, player, extraNodes)` | 作为来宾加入房间 | 状态必须是 Waiting |
| `collectLogs()` | 收集 VPN 相关日志 | 已初始化 |
| `parseException / parseProfileKind / parseDifficulty` | 把底层枚举转为本地文案 | 已初始化 |

**本节来源**
- [Terracotta.java:46-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L46-L180)

### VPN 服务申请与 UI 回调

`initialize` 内部会异步查询 VpnService 授权，若有待办 Intent 则通过 `startActivityForResult` 引导用户授权。成功后再启动状态通知监听；每次状态变为非等待态时，把本地文案同步到通知条。

```mermaid
stateDiagram-v2
    [*] --> 等待 : "initialize"
    等待 --> 扫描中 : "setScanning"
    等待 --> 加入中 : "setGuesting"
    扫描中 --> 等待 : "setWaiting"
    加入中 --> 等待 : "setWaiting"
    等待 --> [*] : "进入游戏后释放"
```

**图示来源**
- [Terracotta.java:46-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L46-L200)

### 与 Activity 层的集成注意事项

Terracotta 并不直接继承某个具体 Activity，而是由上层 UI 调用静态方法。需要注意：

1. 必须在首次使用前调用 `initialize`，否则会抛出初始化异常。
2. `setScanning` 和 `setGuesting` 都要求当前状态为 Waiting，连续快速切换会失败。
3. 进入游戏后应调用 `setWaiting`，避免 VPN 残留占用连接。
4. 用户拒绝 VPN 授权后不会自动回到可用状态，应显式降级或提示重新授权。
5. 崩溃或退出前，应由 JVM 侧或 UI 侧清理等待标志，否则下次入房可能卡在等待。

**本节来源**
- [Terracotta.java:140-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L140-L200)

## scoped 与 util 的职责归属

### scoped.FolderProvider：存储访问框架

`FolderProvider` 继承 `DocumentsProvider`，通过 Storage Access Framework 向系统文件选择器暴露应用私有数据目录和 Android 数据目录。它支持 root、子文档查询、打开文件句柄，并维护自定义扩展列，如最后修改时间、路径透传、权限设置和符号链接创建方法名。

关键设计点：

- 根 ID 使用包名，便于同一份提供者同时暴露多个目录树。
- `getFileForDocId` 根据 docId 中的 `data` 或 `android_data` 类型解析出真实 File，空 docId 表示根目录。
- 查文件时用 `Os.lstat` 而非 `File.exists`，避免因符号链接目标不可访问误判。
- `queryChildDocuments` 对根节点主动补充 data 和 android_data 两个虚拟节点，而不是让用户直接看到绝对路径。
- 文件打开模式支持只读、截断写和追加写，并与 ParcelFileDescriptor 的文件标志对应。

**本节来源**
- [FolderProvider.java:33-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/scoped/FolderProvider.java#L33-L200)

### util 包：横切工具类

`com.mio.util` 下的类属于通用工具，不参与 UI 流程控制：

| 文件 | 职责边界 |
|---|---|
| `AndroidUtil.kt` | Android 上下文相关的轻量工具 |
| `DialogUtil.kt` | 通用对话框构造辅助 |
| `DisplayUtil.kt` | 屏幕密度与尺寸换算 |
| `ImageUtil.kt` | 图片加载与资源提取 |
| `LayoutConverter.kt` | 布局或配置的格式转换 |
| `GuideUtil.kt` | 新手引导状态读取与提示 |
| `PerfUtil.kt` | 性能计时或测量辅助 |
| `SystemDns.kt` | DNS 服务地址与 resolv.conf 相关逻辑 |

需要特别注意的是，`SplashActivity` 中用于生成 `resolv.conf` 的 DNS 逻辑依赖 `getSystemDnsServerAddresses` 这类 util，因为它要为 Minecraft 运行环境屏蔽无效 IPv6，并按地区追加稳定 DNS；如果解析逻辑返回空或异常，会影响需要 DNS 解析的功能。

**本节来源**
- [SplashActivity.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L60-L160)

## DataStore 偏好配置读写与迁移

### AppSettingsPreference 的整体结构

`AppSettingsPreference` 是把各领域设置合并成单一 DataStore 文件的总模型。新增设置不要直接改这个类的定义，而应先确认所属领域；如果确实是跨领域的应用级偏好，才应该考虑加入顶层对象。

| 领域字段 | 数据类型 | 默认含义 |
|---|---|---|
| `gameItemBar` | `GameItemBarSetting` | 滑动选择与双击换手等游戏卡片交互 |
| `guide` | `GuidePreference` | 已展示过的新手引导标签 |
| `launchCount` | `LaunchCountSetting` | 启动计数与弹框退避计数器 |
| `modSort` | `ModSortPreference` | 模组排序字段与正倒序 |
| `plugin` | `PluginPreference` | 禁用插件、渲染环境变量与 MioLibPatcher 开关 |
| `skinAnimation` | `SkinAnimationSetting` | 皮肤动画、实体层、点击音效 |
| `vulkanCheck` | `VulkanCheckPreference` | 最近一次 Vulkan 检测结果 |
| `versionPin` | `VersionPinPreference` | 各 Profile 置顶的版本 id 列表 |

**本节来源**
- [AppSettings.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L120)

### 序列化与容错

`AppSettingsSerializer` 使用 kotlinx.serialization 进行 JSON 读写，并把写入切换到 IO 调度器。解码失败时返回默认值，而不是把整个用户设置清空。同时忽略未知 key，使新增或重命名字段能够平滑向前兼容。

这意味着：**删除 DataStore 文件中某个已废弃字段后，不会因为旧 JSON 中有额外 key 而整体重置**。但如果用户磁盘上已有严重损坏的 JSON 文件，仍然会回退到默认值。此时可以安全地删除 DataStore 文件重建，不过会丢失全部用户偏好。

**本节来源**
- [AppSettings.kt:120-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L170)

### 分文件迁移策略

旧版采用一个领域一个 JSON 文件的约定，文件名包括 `game_item_bar_settings.json`、`guide_settings.json`、`launch_count_settings.json`、`mod_sort_settings.json`、`plugin_settings.json`、`skin_animation_settings.json`、`vulkan_check.json`。

迁移类 `LegacySettingsMigration` 的行为是：

1. 读取当前合并后的设置。
2. 扫描 `datastore` 目录下旧文件名。
3. 只要仍有旧文件存在，就判定需要迁移。
4. 逐个领域尝试解析旧文件，保留各自原有值，不覆盖当前已存在的合理默认值。
5. `cleanUp` 阶段删除所有匹配的旧文件及其临时文件。

这个迁移是一次性的，迁移完成后应不再反复执行。

**本节来源**
- [AppSettings.kt:170-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L170-L193)

### 读写建议

- 只读场景优先读取 `appSettingsDataStore` 提供的 DataStore。
- 写场景应避免在主线程阻塞，必要时复用 IO 调度。
- 频繁更新的字段不适合直接放进 DataStore 大对象；可改用事件、SharedPreferences 或专用轻对象。
- 领域数据迁移应按字段粒度新增迁移规则，不要只做整体重建。
- 如果新增字段有敏感值，不要在历史迁移中反向把默认值写进旧文件。

```mermaid
flowchart TD
    Read["读取 appSettingsDataStore"] --> HasOld{"datastore 下仍存在旧领域文件？"}
    HasOld -->|否| UseMerged["直接使用 AppSettingsPreference"]
    HasOld -->|是| ReadLegacy["逐领域解析旧 JSON"]
    ReadLegacy --> Merge{"领域值有效？"}
    Merge -->|是| Overlay["叠加到合并对象"]
    Merge -->|否| KeepDefault["保留当前默认值"]
    Overlay --> Clean["cleanUp 删除旧文件"]
    KeepDefault --> Clean
    Clean --> UseMerged
```

**图示来源**
- [AppSettings.kt:120-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L193)

## AndroidManifest 注册与 Intent 过滤

### 入口与导入分流

`SplashActivity` 声明 `MAIN` 与 `LAUNCHER`，并锁定横屏。`ImportActivity` 则是 alias，实际目标是 `SplashActivity`，但它的 intent-filter 能接受 `file`、`content` scheme 下的 zip、mrpack、7z、octet-stream 等资源，从而让系统文件选择器能把压缩包交进来。

这一点很重要：如果将来新增一种安装包扩展名，应同步更新 alias 的 intent-filter，而不是只在业务代码里加判断。

**本节来源**
- [AndroidManifest.xml:60-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L60-L110)

### 常规 Activity 的通用策略

常用 Activity，包括主界面、WebView、手柄设置、命令行 Shell、JVM 游戏、崩溃页等，大多声明了 `keyboardHidden|orientation|screenSize|smallestScreenSize|screenLayout|keyboard|navigation|uiMode`，以降低旋转或键盘切换带来的重建成本。崩溃页还使用独立进程，避免主应用崩溃波及日志页。

| Activity | exported | 关键 intent 或特征 | 备注 |
|---|---|---|---|
| `SplashActivity` | true | `MAIN` + `LAUNCHER` | 真正入口 |
| `ImportActivity` | true | VIEW file/content zip、mrpack、7z | 别名转 `SplashActivity` |
| `MainActivity` | 未标注 | 由内部 startActivity 触发 | 默认不可导出 |
| `WebActivity` | 未标注 | 内部网页展示 | 默认不可导出 |
| `ControllerActivity` | 未标注 | 控制器编辑 | 默认不可导出 |
| `ShellActivity` | 未标注 | 终端交互 | 竖屏且可调整软键盘 |
| `JVMActivity` | 未标注 | 游戏启动 | 保留任务状态 |
| `JVMCrashActivity` | 未标注 | 崩溃页 | 独立 crash 进程 |

### Provider 与 VPN Service

清单中还声明了两类外部调用者较多的组件：

| 组件 | exported | 作用 | 注意 |
|---|---|---|---|
| `scoped.FolderProvider` | true | DocumentsProvider 暴露目录 | 需授予 `MANAGE_DOCUMENTS` |
| `androidx.core.content.FileProvider` | false | 共享临时文件 URI | 由应用自身消费 |
| CrashReporterInitProvider | false | 崩溃上报初始化 | 指定 initOrder |
| `TerracottaVPNService` | true | VpnService 局域网联机 | 必须 BIND_VPN_SERVICE |

`TerracottaVPNService` 的 action 是标准的 `android.net.VpnService`。由于 `exported="true"`，系统会通过该 action 找到并调用它，因此不能随意删掉。不过它也带上了必要的 service permission，属于系统预置权限。

**本节来源**
- [AndroidManifest.xml:110-207](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L110-L207)

## 常见问题排查

### 权限请求失败

症状：授权弹窗不出现，或直接跳转到详情页；存储说明弹窗重复出现；整合包导入失败。

排查方向：

1. 先区分“权限说明弹窗”和“系统运行时权限”。说明弹窗写在 `showStorageNotice`，只写 SharedPreferences 标志，不做真实授权。
2. Android R 及以上可能缺少 `MANAGE_EXTERNAL_STORAGE`，此时走运行时权限分支；被永久拒绝时应跳到应用详情。
3. 如果 Activity 被系统回收或 `onCreate` 被多次重建，要注意 `isAgree` 标志仍应以持久化为准。
4. 若通过系统文件选择器导入，需要 `content` scheme、mime 或 pathPattern 匹配；清单中没有正确声明时，包会安静地不被识别。
5. 下载和安装需要 `REQUEST_INSTALL_PACKAGES`，升级后静默重启又可能被安全策略拦截，应检查前台服务和通知权限。

**本节来源**
- [SplashActivity.kt:90-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/SplashActivity.kt#L90-L160)
- [AndroidManifest.xml:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L110)

### 设置未持久化

症状：重启后主题、排序、插件开关、Vulkan 检测或置顶版本恢复默认。

排查方向：

1. 如果用的是 `AppSettingsPreference`，确认是通过 `appSettingsDataStore` 读写，而不是自己拼了一个同名 JSON 文件。
2. 若 `readFrom` 捕获到反序列化异常，整份设置会被替换成默认值。这是有意设计，用于避免脏数据污染用户偏好。
3. 若迁移期间 `shouldMigrate` 返回 false，旧领域文件不会被读入；此时要检查文件命名是否符合 LEGACY_FILE_NAMES。
4. 如果修改了 DataStore 文件结构却遗漏 `ignoreUnknownKeys = true`，字段改名或删除可能引发整体回退。
5. 对于仍在使用的传统配置，优先检查 `ConfigHolder` 是否调用过 `init()`，以及保存任务是否完成。

**本节来源**
- [AppSettings.kt:120-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L193)
- [Settings.java:26-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java#L26-L53)

### 启动流程卡住

症状：停在运行库检查、任务对话框打勾不动、登录弹窗不响应、Java 检查报“未完成”。

排查方向：

1. 确认 `Settings` 已被 `ConfigHolder` 或初始化链路调用，否则 `Settings.instance()` 会抛异常。
2. `LauncherHelper` 内部维护 `launchJob`，重复触发会短路返回，不会重新启动已存在的协程。此时应先完成上次启动，再重试。
3. 阶段推进依赖 `enterStage`，如果某阶段抛出未被 catch 的异常，弹窗会进入 fail 分支并显示错误。
4. Java 检查、完整性校验、依赖补全、登录都是独立阶段，任一阶段取消都会幂等关闭对话框。
5. `FCLGameRepository` 会把部分状态落盘为 `.abnormal` 哨兵，异常退出后再次启动可通过该标记辅助判断。

**本节来源**
- [LauncherHelper.kt:80-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/LauncherHelper.kt#L80-L200)
- [Settings.java:26-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/setting/Settings.java#L26-L53)

### 升级流程卡住

症状：弹窗一直显示“检查更新中”，或显示新版本但点击下载无反应。

排查方向：

1. 先确认网络可达：`UPDATE_CHECKER_URL` 或远端清单是否能正常解析。
2. 检查 `RemoteVersion` 能否把远端 JSON 解析为预期结构；字段缺失会导致解析失败而不是给出友好提示。
3. 若本地 `version_map.json` 是离线参考，它只能作为补充，不能替代运行时检查。
4. 下载结束后安装失败时，确认包管理器是否有安装权限，以及 `POST_NOTIFICATIONS` 是否允许。
5. 长时间无响应时，优先检查下载服务是否在前台，日志中是否有超时或 SSL 错误。

**本节来源**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [UpdateChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/UpdateChecker.kt)
- [RemoteVersion.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/upgrade/RemoteVersion.kt)

### Terracotta 联机会话异常

症状：房间找不到、加入失败、VPN 通知不更新、游戏退出后仍处于扫描状态。

排查方向：

1. 必须先调用 `initialize`，否则后续任何状态设置都会抛出初始化异常。
2. 连续调用 `setScanning` 或 `setGuesting` 时状态必须是 Waiting；快速重试需要先调用 `setWaiting`。
3. 用户拒绝 VPN 授权后，不会自动恢复，应提示重新发起 `VpnService.prepare`。
4. 游戏退出时要清理等待标志，否则下一次开房间可能停留在等待态。
5. 无法定位问题时，先调 `collectLogs` 拿 VPN 原生日志，再看状态流是否被 UI 观察者正确消费。

**本节来源**
- [Terracotta.java:46-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/terracotta/Terracotta.java#L46-L200)
- [AndroidManifest.xml:150-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L150-L170)

### FolderProvider 不可访问

症状：系统文件选择器找不到应用数据，或打开文档时报未找到。

排查方向：

1. docId 必须以包名为前缀，否则解析后会抛未找到异常。
2. 根节点不需要带前缀；`queryRoots` 返回的根 document_id 就是包名。
3. 符号链接的目标不可访问时，不要用 `File.exists` 判断，应像现有实现一样用 `Os.lstat`。
4. `openDocument` 的模式字符串只认 `r`、`w`、`wt`、`wa`，其他字符串不会进入合法分支。
5. 新增目录需要在 `queryChildDocuments` 的根分支中显式补充，否则系统选择器不会列出。

**本节来源**
- [FolderProvider.java:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/scoped/FolderProvider.java#L60-L200)

## 结论

Activity 与 Fragment 层的核心责任是“入口、引导、初始化与生命周期协调”，真正的业务编排下沉到 `LauncherHelper`、`FCLGameRepository` 和 `FCLGameLauncher`。设置体系则呈现双层特征：`Config`/`Settings`/`ConfigHolder` 维持向后兼容的传统配置，而 `AppSettingsPreference` 提供类型化的 DataStore 总集合并处理旧文件迁移。

升级、Terracotta、scoped 等能力分别通过清单、静态 API 和 Provider 对外暴露，它们共同的特点是不能只看 UI 弹窗——权限、进程、服务、DataStore 和网络缺一不可。排查时建议按以下顺序定位：先看 Manifest 是否注册、再确认初始化顺序、然后检查设置数据来源，最后再看网络和文件系统权限。这样可以在最短时间内缩小到具体的 activity、fragment、settings 或 datastore 文件。