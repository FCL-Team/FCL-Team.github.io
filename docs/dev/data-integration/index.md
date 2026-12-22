---
title: "数据存储与外部系统集成"
sidebar_label: "数据存储与外部系统集成"
---

# 数据存储与外部系统集成

<cite>

**本文档引用的文件**
- [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java)
- [FavoriteDatabase.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt)
- [DownloadFavoriteEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt)
- [FavoriteGroupEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt)
- [DownloadFavoriteDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt)
- [FavoriteGroupDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt)
- [1.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json)
- [2.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json)
- [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)
- [PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [java.nio.file.spi.FileSystemProvider](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider)
- [build.gradle.kts (ZipFileSystem)](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [CMakeLists.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt)
- [TerracottaAndroidAPI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)

</cite>

## 目录
1. [引言](#引言)
2. [项目结构概览](#项目结构概览)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)

## 引言
本章聚焦 FoldCraft Launcher 的“数据存储”与“外部系统集成”两条主线：持久化层负责用户配置、收藏数据库与运行时路径约定；集成层则涵盖认证协议、远程资源源、局域网联机组网、触摸控制器代理、Discord RPC、内置 HTTP 服务，以及插件扩展点。JNI / 原生层贯穿运行期能力（OpenGL/Vulkan、声音、输入法桥接、JVM Hook），其构建配置通过 CMake 与预编译 so 分发对外暴露接口。

## 项目结构概览
与本章直接相关的源码位于三个 Gradle 模块：应用主模块 `FCL`、ZipFileSystem 工具模块、Terracotta 组网 JNI 封装模块。存储相关代码集中在 `com.mio.data.favorite`（Room）与 `com.mio.datastore`（DataStore），路径与文件系统约定集中在 `com.tungsten.fclauncher.utils.FCLPath`，插件机制与扩展点集中在 `com.mio.plugin`。ZipFileSystem 模块通过 SPI 注册自身实现 `FileSystemProvider`，使游戏资产能够以 zipfs URI 访问。

```mermaid
graph TB
    subgraph "持久化"
        DS["AppSettings<br/>DataStore"]
        DB["FavoriteDatabase<br/>Room v2"]
        PATH["FCLPath<br/>路径常量"]
        ZIPFS["ZipFileSystemProvider<br/>SPI"]
    end
    subgraph "外部集成"
        AUTH["认证协议<br/>Mojang/OAuth/authlib-injector"]
        RSRC["远程资源源<br/>CurseForge/Modrinth"]
        NET["局域网联机组网<br/>EasyTier + Terracotta"]
        TOUCH["TouchController 代理客户端"]
        DISC["Discord RPC"]
        HTTP["NanoHTTPD 内置 HTTP"]
    end
    subgraph "JNI 与原生产物"
        CMK["CMakeLists.txt<br/>ndkVersion"]
        SO["预编译 so<br/>jniLibs/*ABI*"]
    end
    subgraph "插件扩展"
        PM["PluginManager"]
        NP["NativeLibPlugin / FFmpegPlugin / DriverPlugin"]
        RP["RendererPlugin"]
    end

    DS --> PM
    DB --> RSRC
    PATH --> DS
    PATH --> DB
    ZIPFS --> RSRC
    PM --> RP
    PM --> NP
    NET --> TOUCH
    RSRC --> AUTH
    HTTP --> AUTH
    CMK --> SO
```

**图示来源**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)
- [CMakeLists.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt)

**章节来源**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## 核心组件
- **偏好设置（DataStore）**：单一 `AppSettingsPreference` 聚合全部领域设置，包含引导展示、启动次数、模组列表排序、插件禁用清单、渲染器环境变量、Vulkan 检测记录与版本置顶表。JSON 序列化开启忽略未知键以兼容字段改名或删除的历史数据。旧版分文件设置通过一次性 `DataMigration` 合并迁移。
- **收藏数据库（Room）**：`FavoriteDatabase` 维护下载收藏条目与自定义分组，提供 Flow 观察与 Upsert。v1→v2 通过 `addMigrations(MIGRATION_1_2)` 完成列新增与建表，同时导出 schema 文件。
- **路径与文件系统（FCLPath + ZipFileSystem）**：`FCLPath` 集中定义所有运行时目录，并在 `loadPaths` 中统一初始化；ZipFileSystem 通过 SPI 在 `META-INF/services` 中注册 `ZipFileSystemProvider`，为 zip 包内容提供 NIO 文件视图。
- **插件扩展机制（PluginManager）**：一次扫描全机已安装应用，按 meta-data 声明识别 Renderer / Driver / NativeLib / FFmpeg 四类插件，维护禁用状态（DataStore）、缓存与按需重扫。

**章节来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)

## 架构总览
以下序列图展示从“扫描并加载插件”到“渲染器/驱动可用”的整体调用链，体现 PluginManager 如何作为唯一扫描入口，将结果共享给各扩展。

```mermaid
sequenceDiagram
    participant UI as "插件管理界面"
    participant PM as "PluginManager"
    participant PMGR as "PackageManager"
    participant DS as "appSettingsDataStore"
    participant RM as "RendererManager"
    participant DP as "DriverPlugin"
    participant NL as "NativeLibPlugin"

    UI->>PM: refreshAll(context)
    PM->>PM: invalidate()
    PM->>PM: scan(context)
    PM->>PMGR: queryIntentActivities(...)
    PMGR-->>PM: ActivityInfo[]
    PM->>PM: 解析 meta-data 判定类型
    PM->>PM: 更新 scannedApps
    PM->>RM: refresh(context)
    PM->>DP: refresh(context)
    PM->>NL: refresh(context)
    UI->>DS: updateData(disabledPlugins)
    DS-->>PM: disabledPackages Flow 更新
```

**图示来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## 详细组件分析

### 1) 数据存储设计

#### 1.1 偏好配置（DataStore）
`AppSettings.kt` 中的 `AppSettingsPreference` 是全局偏好聚合根，内含 `gameItemBar`、`guide`、`launchCount`、`modSort`、`plugin`、`skinAnimation`、`vulkanCheck`、`versionPin` 等子对象。`PluginPreference` 中除禁用包名外，还包含 `rendererEnvPrefs`（以插件包名为 key 的环境变量映射）以及若干 MioLibPatcher 开关。序列化使用 `ignoreUnknownKeys`，读取失败时回退默认值；写入走 `Dispatchers.IO` 避免阻塞主线程。

迁移策略由 `LegacySettingsMigration` 实现：首次读写时把 `datastore` 目录下旧版分文件逐个解码进对应字段后覆盖，再删除旧文件与临时文件，保证幂等。

```mermaid
flowchart TD
    Start(["第一次读取 app_settings.json"]) --> Read["读取 DataStore 文件"]
    Read --> Parse{"解析成功?"}
    Parse -->|否| Default["回退 AppSettingsPreference 默认值"]
    Parse -->|是| CheckLegacy{"是否存在旧分文件?"}
    CheckLegacy -->|否| Done(["结束"])
    CheckLegacy -->|是| Merge["逐文件解码并合并"]
    Merge --> Clean["删除旧文件与临时文件"]
    Clean --> Done
    Default --> CheckLegacy
```

**图示来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

**章节来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

#### 1.2 收藏数据库（Room, Schema v1 → v2）
`FavoriteDatabase` 声明实体 `DownloadFavoriteEntity` 与 `FavoriteGroupEntity`，版本为 2，并通过 `exportSchema = true` 导出 schema 到 `schemas` 目录。迁移 `MIGRATION_1_2` 向 `download_favorites` 表追加非空列 `groups`（默认空数组 JSON）并新建 `favorite_groups` 表。DAO 侧提供 `observeAll()` Flow 用于 UI 响应式刷新、`getAll()`、`upsert` 与 `deleteById`。

Schema 差异说明：
| 维度 | v1（1.json） | v2（2.json） |
|---|---|---|
| 数据库版本 | 1 | 2 |
| identityHash | 86f481024604a049112b4c4c06f58873 | 8d6138234b2d1c8442d073615542508a |
| 实体数量 | 1（`download_favorites`） | 2（`download_favorites`、`favorite_groups`） |
| `download_favorites` 字段 | id/source/type/modId/slug/title/description/iconUrl/pageUrl/downloadCount/categories/favoriteTime | 新增 `groups` TEXT NOT NULL DEFAULT '[]' |
| `favorite_groups` 表 | 不存在 | groupId/name/createTime，主键 groupId |
| setupQueries | 插入 v1 identityHash | 插入 v2 identityHash |

**章节来源**
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [DownloadFavoriteEntity.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt#L1-L43)
- [FavoriteGroupEntity.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt#L1-L19)
- [DownloadFavoriteDao.kt:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt#L1-L22)
- [FavoriteGroupDao.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt#L1-L19)
- [1.json:1-97](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json#L1-L97)
- [2.json:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json#L1-L133)

#### 1.3 路径与文件系统约定（FCLPath）
`FCLPath` 集中声明全部路径常量，包括：
- 运行时目录族：`RUNTIME_DIR`、`MOD_RUNTIME_DIR`、`JAVA_8_PATH`、`JAVA_17_PATH`、`JAVA_21_PATH`、`JAVA_25_PATH`、`JNA_PATH`、`LWJGL_DIR`、`CACIOCAVALLO_*_DIR`
- 文件目录族：`FILES_DIR`、`PLUGIN_DIR`、`FFMPEG_BIN_DIR`、`BACKGROUND_DIR`、`SKIN_DIR`、`CONTROLLER_DIR`、`SHARE_DIR`、`PRIVATE_COMMON_DIR`、`SHARED_COMMON_DIR`
- 注入与背景文件：`AUTHLIB_INJECTOR_PATH`、`LIB_PATCHER_PATH`、`MIO_LAUNCH_WRAPPER`、`LT_BACKGROUND_PATH`、`DK_BACKGROUND_PATH`、`LIVE_BACKGROUND_PATH`
- 日志与缓存：`LOG_DIR`、`CACHE_DIR`、`LATEST_GAME_LOG`

`loadPaths(Context)` 会计算所有目录并调用 `init(path)` 确保目录存在，其中 `NATIVE_LIB_DIR` 取自 application 的 nativeLibraryDir，`PRIVATE_COMMON_DIR` 指向 `externalFilesDir/.minecraft`。

**章节来源**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

#### 1.4 ZipFileSystem（OpenJDK zipfs 移植）
ZipFileSystem 模块把 OpenJDK 的 zipfs 实现复刻为一个独立库，提供 `JarFileSystemProvider`、`ZipFileAttributes`、`ZipPath`、`ZipDirectoryStream`、`ZipUtils` 等类，并以标准 Java SPI 形式暴露提供者。SPI 描述文件只有一行，指向 `com.sun.nio.zipfs.ZipFileSystemProvider`，构建脚本将其放入 `META-INF/services`。

```mermaid
classDiagram
    class ZipFileSystemProvider {
        +supportsFileAttributeView()
        +newFileSystem(Path, Map)
    }
    class JarFileSystemProvider {
        +createJarFileSystem(uri)
    }
    class ZipPath {
        +toFile()
        +getFileName()
    }
    class ZipFileAttributes {
        +isDirectory()
        +isRegularFile()
    }
    class ZipDirectoryStream {
        +iterator()
    }
    class ZipUtils {
        +readEntry(zipFile, name)
    }
    ZipFileSystemProvider <|-- JarFileSystemProvider
    ZipFileSystemProvider --> ZipPath : "创建"
    ZipFileSystemProvider --> ZipFileAttributes : "返回属性"
    ZipFileSystemProvider --> ZipDirectoryStream : "列出目录"
    ZipFileSystemProvider --> ZipUtils : "读取条目"
```

**图示来源**
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)

**章节来源**
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)
- [build.gradle.kts (ZipFileSystem)](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)

### 2) 外部系统集成

#### 2.1 认证协议
认证链路围绕 Mojang/Microsoft OAuth 与 authlib-injector 中间件展开：`FCLPath.AUTHLIB_INJECTOR_PATH` 指向插件目录下的 `authlib-injector.jar`，由 `MioLaunchWrapper.jar` 在 JVM 启动期注入，将验证请求转发至自建或第三方 authlib 服务。OAuth 流程依赖内置 HTML 页面回调（`assets/microsoft_auth.html`）与内置 HTTP 服务。

**章节来源**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

#### 2.2 资源源（CurseForge / Modrinth）
收藏系统 `DownloadFavoriteEntity` 的 `source` 与 `type` 分别标记资源平台与资源类别（MOD / MODPACK / RESOURCE_PACK / SHADER_PACK / WORLD）。DAO 提供的全量查询支持离线浏览与导入导出。远端 API 调用采用 jsoup 与 OkHttp 组合：jsoup 侧重 HTML 抓取与解析，OkHttp 承担结构化 JSON API 请求与并发控制。

**章节来源**
- [DownloadFavoriteEntity.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt#L1-L43)
- [DownloadFavoriteDao.kt:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt#L1-L22)

#### 2.3 EasyTier + Terracotta JNI
局域网联机组网底层基于 EasyTier，上层封装模块 `Terracotta` 提供 Android API 门面 `TerracottaAndroidAPI`。该模块自身也打包了预编译的 native 库（`jniLibs/arm64-v8a` 等 ABI），由 Gradle 打入 AAR，供宿主进程以 `System.loadLibrary` 方式加载。

```mermaid
sequenceDiagram
    participant App as "启动器应用"
    participant TC as "TerracottaAndroidAPI"
    participant JNI as "Terracotta JNI"
    participant ET as "EasyTier"
    App->>TC: 发起加入频道 / 建立连接
    TC->>JNI: System.loadLibrary("terracotta")
    JNI->>ET: 建立 P2P 隧道
    ET-->>JNI: 节点发现 / 通道就绪
    JNI-->>TC: 回调状态变更
    TC-->>App: onChannelJoined / onDataReceived
```

**图示来源**
- [TerracottaAndroidAPI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java)

**章节来源**
- [TerracottaAndroidAPI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/src/main/java/net/burningtnt/terracotta/TerracottaAndroidAPI.java)

#### 2.4 TouchController 代理客户端
TouchController 作为输入桥接依赖被启动器间接使用（控制布局与按键映射交互），启动器通过其提供的 Proxy Client SDK 与外部触摸设备通信，从而在无键盘鼠标场景下模拟按键与摇杆。

**章节来源**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

#### 2.5 Discord RPC
Discord RPC 作为可选功能集成（MIT 许可），通过 JNI 暴露 Rich Presence 能力，允许在启动与运行期间向 Discord 推送游戏状态。启用与否不影响主流程。

**章节来源**
- [README.md:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L1-L130)

#### 2.6 NanoHTTPD 内置 HTTP 服务
NanoHTTPD 以 BSD 许可引入，用于本地开发服务器与辅助任务（如静态文件托管、诊断页、OAuth 回调监听等），端口选择需避免占用常见系统端口并与防火墙策略协调。

**章节来源**
- [README.md:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L1-L130)

### 3) JNI 与原生产物

#### 3.1 构建配置（CMakeLists.txt 与 ndkVersion）
JNI 层通过 `FCL/src/main/jni/CMakeLists.txt` 组织 C/C++ 源码，并使用固定 `ndkVersion`（27.0.12077973）以保证多机器、多 CI 一致性。顶层 `settings.gradle.kts` 引入 `Terracotta` 与 `ZipFileSystem` 等模块，便于统一管理。

#### 3.2 模块划分（egl_bridge / input_bridge_v3 / jre_launcher）
- `egl_bridge.c/h`：OpenGL ES 上下文桥接，适配不同 GPU 后端（ANGLE/VirGL/Zink）。
- `input_bridge_v3.c`：将 GLFW/SDL 输入事件映射为虚拟机可见的触控/鼠标/键盘事件。
- `jre_launcher.c`：负责 Java 运行时参数拼装、工作目录与环境清理后 fork/exec 新进程启动 JRE。

#### 3.3 附加子系统（virgl / flite / jvm_hooks / ctxbridges）
- `virgl/`：VirGL 渲染桥，用于 OpenGL → Vulkan 转译路径。
- `flite/`：轻量 TTS 语音提示（可选）。
- `jvm_hooks/`：通过 ByteHook/jvmti 注入 JVM 生命周期钩子。
- `ctxbridges/`：针对多种驱动/SDK 的上下文桥接实现。

#### 3.4 头与检测工具（awt_headless / driver_helper / vulkan_check / environ）
- `awt_headless/`：无图形环境下 AWT 行为的 Stub 实现。
- `driver_helper/`：GPU 驱动探测与参数优化。
- `vulkan_check/`：检测 Vulkan 能力并落盘至 DataStore 的 `VulkanCheckPreference.record`。
- `environ/`：启动前准备环境句柄（环境变量、符号链接）。

#### 3.5 预编译 so 分发（jniLibs/ABI）
每个 ABI 下放置对应平台的 `.so`，Gradle 自动打包进 APK，由 JVM 层 `System.loadLibrary` 按 ABI 名称加载；若缺失对应 ABI，将抛出 UnsatisfiedLinkError。

**章节来源**
- [CMakeLists.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)

### 4) 插件扩展机制

#### 4.1 插件模型与扫描（PluginManager）
`PluginManager` 是一个 `object` 单例，枚举 `RENDERER / DRIVER / NATIVE_LIB / FFMPEG` 四种类型；FFmpeg 插件为固定包名无需 meta-data。全量扫描 `queryIntentActivities(Intent.ACTION_MAIN)`，剔除系统应用，依据 ApplicationInfo.metaData 中的 `fclPlugin`、`FCLNativePlugin` 或 `fclPlugin_V2` 判断是否插件。扫描结果按标签排序，并以包名为 key 做内存缓存，卸载/安装变化时需主动 `invalidate()` 再重建。

#### 4.2 启用状态与持久化
禁用清单通过 `MutableStateFlow<Set<String>>` 在进程内广播，并由 `setEnabled` 同步更新 DataStore 的 `plugin.disabledPlugins`。`ensureDisabledLoaded` 只在首次访问时从 DataStore 读入，小文件单次 IO 成本可接受。

#### 4.3 扩展点分类
- `RendererPlugin` + `RendererConfigV2`（`FCLRendererPlugin`）：提供渲染器元数据（版本号、支持特性）与用户级环境变量配置（`rendererEnvPrefs`）。
- `DriverPlugin`（`FCLDriverPlugin`）：声明 Turnip 等驱动插件及其安装包，供驱动管理器校验与安装。
- `NativeLibPlugin` / `FFmpegPlugin`：声明所需原生库或命令别名，`FCLPath.FFMPEG_BIN_DIR` 为其命令目录。

```mermaid
flowchart TD
    Scan["Package Manager 扫描"] --> Decide{"meta-data 包含 fclPlugin?<br/>或 META_NATIVE_PLUGIN / META_PLUGIN_V2"}
    Decide -->|否| Skip["跳过"]
    Decide -->|是| Classify{"判断类型"}
    Classify -->|RENDERER| RegisterR["RendererManager.register()"]
    Classify -->|DRIVER| RegisterD["DriverPlugin.register()"]
    Classify -->|NATIVE_LIB| RegisterN["NativeLibPlugin.register()"]
    Classify -->|FFMPEG| FF["FFmpeg 固定包名注册"]
    RegisterR --> Enabled{"包名是否在 disabledPlugins?"}
    RegisterD --> Enabled
    RegisterN --> Enabled
    FF --> Enabled
    Enabled -->|否| Use["进入可用扩展集合"]
    Enabled -->|是| Ignore["过滤掉"]
```

**图示来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

**章节来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## 依赖关系分析
以下图为各模块间的依赖方向示意。

```mermaid
graph LR
    App["FCL 主模块"] --> DStore["DataStore(AppSettings)"]
    App --> Room["Room(FavoriteDatabase)"]
    App --> Path["FCLPath"]
    App --> Plugin["PluginManager"]
    Plugin --> DStore
    Plugin --> Renderer["RendererManager"]
    Plugin --> Driver["DriverPlugin"]
    Plugin --> Native["NativeLibPlugin"]
    Room --> Favorite["FavoriteEntity / GroupEntity"]
    ZipFS["ZipFileSystem 模块"] --> SPI["META-INF/services"]
    Terracotta["Terracotta 模块"] --> JNI["prebuilt so(jniLibs)"]
```

**图示来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [java.nio.file.spi.FileSystemProvider:1-2](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/src/main/resources/META-INF/services/java.nio.file.spi.FileSystemProvider#L1-L2)

**章节来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## 性能考量
- DataStore 写入切换至 IO 调度器；读取使用 `first().xxx` 拉取最小初始值，避免完整热重载。
- 历史数据合并仅在存在旧文件时触发，且合并后立即删除残留，保证磁盘不膨胀。
- Room DAO 用 Flow 驱动 UI，仅增量更新；`getAll()` 用于一次性快照（如导出/分享）。
- `FavoriteConverters` 对 List↔String 转换做了 try/catch 兜底，避免脏数据导致整个数据库无法打开。
- 插件扫描使用包名缓存，仅在显式失效时全量扫描，避免每次进入后台都遍历应用表。

[本节未直接分析特定源码文件]

## 故障排查指南
- 权限问题
  - 访问外部共享目录需要读写外部存储权限；`FCLPath` 使用的 `Environment.getExternalStorageDirectory()` 在更高 Android 版本上应配合分区存储与 SAF。
  - 包管理与 meta-data 读取在某些 ROM 上受查询限制，`@SuppressLint("QueryPermissionsNeeded")` 处需留意 `queryIntentActivities` 可能为空。
- 数据库迁移
  - 若 `identityHash` 不匹配或 v1→v2 迁移失败，检查 schema JSON 是否与实体字段一致；`groups` 列为 NOT NULL 且有 DEFAULT，旧条目会被填充为空数组。
- 插件不可见
  - 未在 `application` 或 `activity` 的 manifest 中添加 `fclPlugin` / `FCLNativePlugin` / `fclPlugin_V2` meta-data。
  - 包名在 `plugin.disabledPlugins` 中被禁用；需进入插件管理页恢复启用。
- 插件扫描陈旧
  - 系统安装/卸载不会实时更新内存缓存，需调用 `PluginManager.invalidate()` 后再访问 `allApps()` / `enabledApps()`。
- JNI 崩溃
  - 缺 ABI 对应 `.so` 会抛 `UnsatisfiedLinkError`，确认 `jniLibs/<ABI>/libxxx.so` 存在于最终 APK。
  - ndkVersion 不一致可能导致 ABI 符号变动，锁定为 27.0.12077973。
- 网络与认证
  - CurseForge/Modrinth 访问依赖网络与 HTTPS，遇到证书错误时检查系统时间与时区。
  - authlib-injector jar 缺失会导致登录跳转失败，请确认 `FCLPath.PLUGIN_DIR` 下存在 `authlib-injector.jar`。

**章节来源**
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

## 结论
FoldCraft Launcher 的持久化层以 DataStore 聚合偏好与 Room 承载结构化收藏数据，并通过一次性迁移平滑演进；路径常量集中于 `FCLPath`，配合 ZipFileSystem 的 SPI 注册形成自洽的文件体系。外部集成覆盖认证、资源源、联网、输入、RPC 与内置 HTTP，均以可插拔方式接入；JNI 层通过 CMake 统一构建、ABI 分包部署。插件扩展点以 meta-data 为核心识别信号，由 `PluginManager` 统一扫描、去重、禁用与刷新，是理解本系统可扩展性的关键枢纽。

[本节未直接分析特定源码文件]