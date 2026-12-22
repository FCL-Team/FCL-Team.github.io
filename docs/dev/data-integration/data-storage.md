---
title: "数据存储设计"
sidebar_label: "数据存储设计"
---

# 数据存储设计

<cite>

**本文引用的文件**
- [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)
- [ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt)
- [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt)
- [FavoriteDatabase.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt)
- [FavoriteGroupEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt)
- [DownloadFavoriteEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt)
- [FavoriteGroupDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt)
- [DownloadFavoriteDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt)
- [FavoriteManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt)
- [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java)
- [1.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json)
- [2.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json)

</cite>

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)

## 引言
本章节围绕 FoldCraftLauncher 的持久化层展开，目标是帮助开发者快速理解三类数据存储的职责边界与协作方式：

1. **DataStore 偏好配置体系**：以 `AppSettingsPreference` 合并式数据模型为中心，说明各领域配置的结构、默认值、迁移策略以及插件渲染环境变量的特殊约定。
2. **收藏数据库（Room）**：说明版本 `v1 → v2` 的 schema 差异、实体职责、DAO 查询语义以及 FavoriteManager 通过内存镜像与 `StateFlow` 驱动 UI 的设计动机。
3. **路径与文件系统约定**：逐项汇总 `FCLPath` 中的路径常量及其来源，并解释启动链中三级运行时目录的分工。

最后给出配置项汇总表和数据流向图，便于从“UI 设置 → 磁盘持久化”双向追溯。

## 项目结构
本次分析涉及的持久化代码主要集中在以下模块位置：

| 关注点 | 主要文件 |
|---|---|
| DataStore 设置模型与迁移 | [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)、[ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt) |
| 渲染器插件环境变量读写 | [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt) |
| Room 数据库定义与迁移 | [FavoriteDatabase.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt) |
| 收藏实体 | [DownloadFavoriteEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt)、[FavoriteGroupEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt) |
| DAO | [DownloadFavoriteDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt)、[FavoriteGroupDao.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt) |
| 收藏业务门面 | [FavoriteManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt) |
| 运行时与用户文件路径 | [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java) |
| Room schema 快照 | [1.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json)、[2.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json) |

```mermaid
graph TB
    UI["UI 页面<br/>模组排序、插件环境、收藏页"] --> Store["DataStore<br/>app_settings.json"]
    UI --> Room["Room 数据库<br/>download_favorites.db"]
    Store --> AppSettingsModel["AppSettingsPreference<br/>多领域 data class"]
    Room --> Entities["DownloadFavoriteEntity<br/>FavoriteGroupEntity"]
    UI --> Paths["FCLPath<br/>运行期路径常量"]
    Store -. "PluginPreference.rendererEnvPrefs" .-> Plugin["RendererPlugin<br/>onInit / buildV2Renderer"]
    Room --> Manager["FavoriteManager<br/>内存镜像 + StateFlow"]
    Manager --> DAOs["DownloadFavoriteDao<br/>FavoriteGroupDao"]
```

**图表数据来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [RendererPlugin.kt:100-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L100-L230)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [FavoriteManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L1-L190)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

**小节来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [FavoriteManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L1-L190)
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

## 核心组件
当前持久化层由三个互相独立但共同服务于启动与 UI 的组件构成：

| 组件 | 承担职责 | 关键实现位置 |
|---|---|---|
| DataStore 偏好系统 | 聚合应用配置字段；处理旧版分文件迁移；提供序列化器 | [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)、[ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt) |
| Room 收藏数据库 | 下载资源收藏条目与自定义分组的多进程外持久化 | [FavoriteDatabase.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt)、[DownloadFavoriteEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt)、[FavoriteGroupEntity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt) |
| 路径常量与目录初始化 | 计算 JRE、JNA、LWJGL、插件、皮肤、背景等路径并自动创建目录 | [FCLPath.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java) |
| 渲染器插件环境变量 | 从 DataStore 读入插件级环境变量，并在渲染器构建阶段参与 JVM 参数拼装 | [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt) |
| 收藏业务门面 | 以内存集合避免 Flow 回调延迟导致的快速连点状态不一致 | [FavoriteManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt) |

### DataStore 偏好体系要点
- 所有应用级配置被合并进单一 `AppSettingsPreference` 对象，每个领域是一个带默认值的 `@Serializable data class`。
- 序列化器启用 `ignoreUnknownKeys = true`，新增或重命名字段不会导致整份配置回退为默认值。
- 旧版按领域拆成多个 JSON 文件的一次性迁移由 `LegacySettingsMigration` 完成，完成后删除残留文件。
- 全局生效的模组排序偏好单独暴露 `ModSortManager`，封装 `runBlocking { data.first() }` 的首次加载逻辑。
- 插件环境变量位于 `PluginPreference.rendererEnvPrefs`，结构为“包名 → Map\<变量键, 字符串值>”。

**小节来源**
- [AppSettings.kt:20-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L20-L120)
- [AppSettings.kt:120-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L193)
- [ModSortSetting.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L1-L43)

### 收藏数据库要点
- `FavoriteDatabase` 使用 `exportSchema = true`，在编译期导出 schema；运行时声明版本 2 并注册 `MIGRATION_1_2`。
- `FavoriteConverters` 用 `kotlinx.serialization.json.Json` 把 `List<String>` 序列化为 `categories` 和 `groups` 列的 `TEXT`。
- v2 迁移向 `download_favorites` 新增 `groups` 列，并首次创建 `favorite_groups` 表。
- FavoriteManager 维护内存 ID 集合和两个 `StateFlow`：收藏夹倒序列表、分组正序列表。

**小节来源**
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [DownloadFavoriteEntity.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt#L1-L43)
- [FavoriteGroupEntity.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt#L1-L19)
- [DownloadFavoriteDao.kt:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt#L1-L22)
- [FavoriteGroupDao.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt#L1-L19)

### 路径体系要点
- `FCLPath.loadPaths(context)` 一次计算运行库路径、用户文件路径及共享路径，然后对全部目录执行 `init(path)` 建目录。
- `RUNTIME_DIR` 是内建 JRE 所在空间，模组运行时独立放在 `MOD_RUNTIME_DIR`，用户文件统一落在 `FILES_DIR` 之下。
- Java 8 / 17 / 21 / 25、JNA、LWJGL、CacioCavallo、FFmpeg、插件、背景图片、皮肤、控制器配置与共享目录均由该类统一定义。

**小节来源**
- [FCLPath.java:1-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L1-L121)

## 架构总览
下面的架构图展示 UI 层如何同时消费 DataStore、Room 与路径常量：

```mermaid
sequenceDiagram
    participant User as "用户界面"
    participant ModSort as "ModSortManager"
    participant DS as "appSettingsDataStore"
    participant RP as "RendererPlugin"
    participant FM as "FavoriteManager"
    participant DB as "FavoriteDatabase"
    participant Path as "FCLPath"

    User->>ModSort: "选择排序字段与升降序"
    ModSort->>DS: "updateData { modSort = ... }"
    DS-->>ModSort: "下次读取时写入 app_settings.json"

    RP->>DS: "onInit 中读取 plugin.rendererEnvPrefs"
    DS-->>RP: "返回包名 → 环境变量映射"
    RP->>RP: "buildV2Renderer 拼装 Pojav 环境变量"

    User->>FM: "toggle / setGroups"
    FM->>DB: "upsert / deleteById"
    DB-->>FM: "Flow 回调触发 StateFlow 更新"
    FM-->>User: "favorites 与 groups 直接刷新"

    User->>Path: "读取 RUNTIME_DIR / MOD_RUNTIME_DIR / FILES_DIR"
```

**图表数据来源**
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)
- [AppSettings.kt:160-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L160-L193)
- [RendererPlugin.kt:170-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L170-L230)
- [FavoriteManager.kt:50-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L50-L120)
- [FCLPath.java:60-115](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L115)

## 详细组件分析

### DataStore 偏好配置体系

#### 数据模型分层
应用设置采用“一个主数据类 + 多个领域 data class”的聚合结构。`AppSettingsPreference` 把游戏操作栏、引导、启动计数、模组排序、插件、皮肤动画、Vulkan 检测与版本置顶八类设置聚合到单个 DataStore 文件中。

每个领域的字段都带有出厂默认值：
- 未迁移过旧数据的空设备会获得完整默认值。
- 已有数据只缺少新字段时，未知 key 被忽略且缺失字段取默认值，因此字段演进是安全的。

| 领域 data class | 主要字段 | 用途 |
|---|---|---|
| `GameItemBarSetting` | `slideSelection`、`doubleTapSwapHands` | 游戏主页工具栏滑动选择与双击换手行为 |
| `GuidePreference` | `shownTags` | 已展示功能引导标签，避免重复弹窗 |
| `LaunchCountSetting` | `totalLaunchCount`、`pityCounter`、`pendingPopup` | 启动次数统计与提示计数器 |
| `ModSortPreference` | `field`、`ascending` | 模组列表排序维度与升降序 |
| `PluginPreference` | `disabledPlugins`、`rendererEnvPrefs`、`miolibpatcher*` 系列 | 插件禁用、渲染器环境变量、MioLibPatcher 注入开关及补丁项 |
| `SkinAnimationSetting` | `animationId`、`solidLayerEnabled`、`upperBodySeparated`、`tapSoundEnabled` | 玩家皮肤动画与声音开关 |
| `VulkanCheckPreference` | `record` | 最近一次 Vulkan 能力检测结果 |
| `VersionPinPreference` | `pinned` | Profile 名称 → 置顶版本 id 列表 |

**小节来源**
- [AppSettings.kt:20-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L20-L120)

#### `PluginPreference.rendererEnvPrefs` 结构与 UI 取值语义
插件环境变量的数据结构是“包名 → Map\<变量键, 字符串>”，具体取值语义由插件配置中的 `EnvType` 决定：

| 环境变量类型 | UI 控件 | 存储键与取值语义 |
|---|---|---|
| `SELECTABLE` | 下拉框；可附加启用开关 | `key` 存选中值；若存在 `checkable`，则额外保存 `key@enabled` 表示是否启用，取值为 `"true"` 或 `"false"` |
| `CUSTOMIZABLE` | 文本输入框 | `key` 存用户输入的任意字符串 |
| `TOGGLEABLE` | 开关 | `key` 不存有效值，实际启用状态保存在 `key@enabled` 中 |
| `ORDERED` | 方案偏好序 | 作为候选项集合与默认序的元数据由 v2 配置描述，其最终值仍按 `EnvValue.value` 流写 |

在 UI 构建阶段：
- 下拉选项先插入默认值，再合并插件配置的候选值，再去重。
- 可启用型 `selectable` 的当前启用状态优先取自 `@enabled`，否则回退到插件配置中的默认布尔。
- `customizable` 的当前值为用户输入文本，无 `default` 时回退为空字符串。
- `toggleable` 的当前启用状态取自 `@enabled`，未设置时回退到插件配置的默认开启状态。

`RendererPlugin.onInit()` 会在插件扫描开始时一次性读取 `appSettingsDataStore.data.first().plugin.rendererEnvPrefs`，并把结果放入内存中的 `envPrefs`；随后 `getConfigurableEnvs(packageName)` 按包名取出扁平键值，再把 `EnvSpec` 传给渲染器环境变量对话框。确认后通过 `updateEnvConfigs()` 同时更新内存、调用 `storeEnvPrefs()` 异步落盘，并重新构造该插件的 `Renderer`。

**小节来源**
- [RendererPlugin.kt:100-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L100-L230)
- [RendererPlugin.kt:230-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L230-L320)

#### 模组排序枚举与 `ModSortField`
`ModSortField` 定义了模组列表的排序维度：

| 枚举值 | 排序语义 |
|---|---|
| `DEFAULT` | 按扫描加载顺序增量显示，不进行全量重排 |
| `NAME` | 按模组显示名称排序 |
| `FILE_NAME` | 按模组文件名排序 |
| `SIZE` | 按模组文件大小排序 |
| `DATE` | 按模组时间信息排序 |

排序偏好同时保存 `ascending` 控制升序或降序。`ModSortManager.set()` 先用 `current()` 确保首次读取完成，再立即覆盖内存 `MutableStateFlow` 的值，并在 IO 作用域中调用 `updateData` 写入 DataStore。由于 `ModSortPreference.field` 没有对应独立的 `VersionPinSetting`，版本固定由 `VersionPinPreference.pinned` 完成：它以 Profile 名称为外层 key，value 为该 profile 的置顶版本 id 列表，列表顺序即界面置顶顺序。

```mermaid
flowchart TD
    Start(["设置模组排序"]) --> LoadCurrent["current() 首次读取 DataStore"]
    LoadCurrent --> SetMemory["设置 MutableStateFlow 内存值"]
    SetMemory --> LaunchPersist["IO 协程调用 updateData"]
    LaunchPersist --> CopyPref{"Copy 后 modSort 是否变更"}
    CopyPref -->|"是"| WriteFile["写入 app_settings.json"]
    CopyPref -->|"否"| End(["结束"])
    WriteFile --> End
```

**图表数据来源**
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)

**小节来源**
- [ModSortSetting.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L1-L43)
- [AppSettings.kt:40-65](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L40-L65)
- [AppSettings.kt:100-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L100-L118)

### Favorites Database 与 Schema 迁移

#### Room 单例与 DAO 职责
`FavoriteDatabase` 通过伴生对象的同步双重检查懒创建实例，避免并发重复构建 Room 数据库，并使用固定的文件名 `download_favorites.db`。它对外暴露两个 DAO：
- `DownloadFavoriteDao`：收藏条目的 Flow 观察、全量读取、插入更新与删除。
- `FavoriteGroupDao`：分组表的 ASC 排列 Flow、插入更新与删除。

`FavoriteConverters` 负责把 `List<String>` 转成 JSON 字符串并落到 `TEXT` 列，解码失败时回退为空列表，用于 `categories` 与 `groups` 两个字段。

**小节来源**
- [FavoriteDatabase.kt:1-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L1-L64)
- [DownloadFavoriteDao.kt:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteDao.kt#L1-L22)
- [FavoriteGroupDao.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupDao.kt#L1-L19)

#### 实体职责
`DownloadFavoriteEntity` 表示 CurseForge 或 Modrinth 下载资源的收藏条目。主键是平台前缀加平台项目 id，例如“CURSEFORGE:12345”，`source` 与 `type` 分别保留平台和资源类别名，`favoriteTime` 记录收藏时间，`categories` 存储类别字符串数组，而新版字段 `groups` 存放所属自定义分组 id 列表。

`FavoriteGroupEntity` 表示用户自定义分组，包含分组 id、名称与创建时间。收藏条目通过 `groups` 引用 `favorite_groups.groupId`，形成“一个条目可以属于多个分组”的关系。

| 字段 | 类型 | 含义 |
|---|---|---|
| `id` | TEXT 主键 | 收藏条目 id |
| `source` | TEXT | 平台标记 |
| `type` | TEXT | 资源类别 |
| `modId` | TEXT | 平台侧项目 id |
| `slug` | TEXT | 平台 slug |
| `title` | TEXT | 标题 |
| `description` | TEXT | 描述 |
| `iconUrl` | TEXT | 图标地址 |
| `pageUrl` | TEXT | 详情页地址 |
| `downloadCount` | INTEGER | 下载量 |
| `categories` | TEXT | 类别 JSON 数组 |
| `favoriteTime` | INTEGER | 收藏时间戳 |
| `groups` | TEXT | 分组 id 列表 JSON 数组 |

**小节来源**
- [DownloadFavoriteEntity.kt:1-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/DownloadFavoriteEntity.kt#L1-L43)
- [FavoriteGroupEntity.kt:1-19](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteGroupEntity.kt#L1-L19)

#### v1 到 v2 的 schema 差异
v1 只有收藏表，且不含分组字段；v2 新增了分组列与分组表。

| 对比维度 | Schema v1 | Schema v2 | 影响 |
|---|---|---|---|
| 收藏表 | `download_favorites` | `download_favorites` | 表名不变 |
| 收藏表主键 | `id` | `id` | 无变化 |
| 类别字段 | `categories`，TEXT | `categories`，TEXT | 无变化 |
| 收藏时间 | `favoriteTime`，INTEGER | `favoriteTime`，INTEGER | 无变化 |
| 分组列 | 无 | `groups`，TEXT，非空，默认 `'[]'` | 存量条目自动补齐为空分组 |
| 分组表 | 无 | `favorite_groups`，含 `groupId`、`name`、`createTime` | 新增自定义分组主表 |
| 数据库 identityHash | `86f481024604a049112b4c4c06f58873` | `8d6138234b2d1c8442d073615542508a` | 需要显式 `Migration` |
| 迁移脚本 | 无 | `ALTER TABLE` 加列 + `CREATE TABLE favorite_groups` | 由 `MIGRATION_1_2` 执行 |

```mermaid
erDiagram
  DOWNLOAD_FAVORITES {
    TEXT id PK
    TEXT source
    TEXT type
    TEXT modId
    TEXT slug
    TEXT title
    TEXT description
    TEXT iconUrl
    TEXT pageUrl
    INTEGER downloadCount
    TEXT categories
    INTEGER favoriteTime
    TEXT groups
  }

  FAVORITE_GROUPS {
    TEXT groupId PK
    TEXT name
    INTEGER createTime
  }

  DOWNLOAD_FAVORITES ||--o{ FAVORITE_GROUPS : "groups 列表引用 groupId"
```

**图表数据来源**
- [1.json:1-97](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/1.json#L1-L97)
- [2.json:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/schemas/com.mio.data.favorite.FavoriteDatabase/2.json#L1-L133)

#### FavoriteManager 的内存镜像与并发互斥
FavoriteManager 的设计动机有三点：

1. **避免快速连点读到过期状态**。切换收藏时会立即更新内存集合和 `StateFlow`，而不等待 Room Flow 回调。这样滑动菜单能立刻反映“已收藏”判定。
2. **UI 与数据库双通道更新**。`applyList` 先更新 `favoriteIds` 索引集，再写入 `List`，使 `isFavorited(id)` 查询变为 O(1) 集合判断。
3. **防止重复创建分组**。新建和重命名分组都通过 `groupMutex.withLock` 串行化，在查重前先加锁，再复用同名分组或返回失败；删除分组时还会把受影响条目的 `groups` 去重，并批量回写 `favoriteTime` 已存在的收藏集合。

```mermaid
flowchart TD
    Click(["用户点击收藏"]) --> Check{"内存 idSet 是否已存在"}
    Check -->|已收藏| Remove["deleteById 删除条目"]
    Check -->|未收藏| Add["设置 favoriteTime 与分组列表"]
    Remove --> UpdateMemory["移除 id 并刷新 StateFlow"]
    Add --> Upsert["upsert 收藏条目"]
    Upsert --> UpdateMemory
    UpdateMemory --> Done(["UI 立即刷新"])
```

**图表数据来源**
- [FavoriteManager.kt:60-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L60-L140)

**小节来源**
- [FavoriteManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L1-L190)
- [FavoriteDatabase.kt:30-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L30-L64)

### 路径与文件系统约定

#### `FCLPath` 路径常量与实际取值来源
`FCLPath.loadPaths(context)` 使用 Android 应用上下文、外部存储与包名拼接出运行时目录与用户文件目录，然后对所有目标目录执行 `mkdirs()`。

| 常量 | 实际取值来源 | 作用 |
|---|---|---|
| `NATIVE_LIB_DIR` | `context.getApplicationInfo().nativeLibraryDir` | JNI 原生库所在目录 |
| `LOG_DIR` | 外部存储 `/FCL/log` | 应用日志输出目录 |
| `CACHE_DIR` | 应用缓存目录下的 `fclauncher` | 应用缓存 |
| `RUNTIME_DIR` | `context.getDir("runtime")` | 内建 JRE、JNA、LWJGL 等运行资源根目录 |
| `JAVA_PATH` | `RUNTIME_DIR/java` | Java 运行环境基准路径 |
| `JAVA_8_PATH` | `RUNTIME_DIR/java/jre8` | 内建 Java 8 路径 |
| `JAVA_17_PATH` | `RUNTIME_DIR/java/jre17` | 内建 Java 17 路径 |
| `JAVA_21_PATH` | `RUNTIME_DIR/java/jre21` | 内建 Java 21 路径 |
| `JAVA_25_PATH` | `RUNTIME_DIR/java/jre25` | 内建 Java 25 路径 |
| `JNA_PATH` | `RUNTIME_DIR/jna` | JNA 本地库目录 |
| `LWJGL_DIR` | `RUNTIME_DIR/lwjgl` | LWJGL 运行库目录 |
| `CACIOCAVALLO_8_DIR` | `RUNTIME_DIR/caciocavallo` | Java 8 使用的 CacioCavallo 目录 |
| `CACIOCAVALLO_17_DIR` | `RUNTIME_DIR/caciocavallo17` | Java 17+ 使用的 CacioCavallo 目录 |
| `MOD_RUNTIME_DIR` | `context.getDir("runtime_mod")` | 模组专用运行时目录 |
| `FILES_DIR` | `context.getFilesDir()` | 用户文件根目录 |
| `PLUGIN_DIR` | `FILES_DIR/plugins` | 插件、Authlib Injector、MioLibPatcher 等 |
| `FFMPEG_BIN_DIR` | `FILES_DIR/ffmpeg_bin` | FFmpeg 插件命令目录 |
| `BACKGROUND_DIR` | `FILES_DIR/background` | 登录背景图与视频 |
| `SKIN_DIR` | `FILES_DIR/skin` | 皮肤资源目录 |
| `CONTROLLER_DIR` | 外部存储 `/FCL/control` | 控制器配置文件 |
| `SHARE_DIR` | 外部存储 `/FCL/share` | 共享目录 |
| `PRIVATE_COMMON_DIR` | `externalFilesDir/.minecraft` | 私有通用 `.minecraft` 目录 |
| `SHARED_COMMON_DIR` | 外部存储 `/FCL/.minecraft` | 外部共享 `.minecraft` 目录 |

其余常量如 `AUTHLIB_INJECTOR_PATH`、`LIB_PATCHER_PATH`、`MIO_LAUNCH_WRAPPER`、`LT_BACKGROUND_PATH`、`DK_BACKGROUND_PATH`、`LIVE_BACKGROUND_PATH` 则由 `PLUGIN_DIR` 和 `BACKGROUND_DIR` 拼接而来，最终由 `getLatestGameLog()` 返回日志文件路径。

**小节来源**
- [FCLPath.java:15-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L15-L60)
- [FCLPath.java:60-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L121)

#### 三次初始化在路径加载中的实际意义
`FCLPath` 中的 `init(path)` 只负责“目录不存在就创建”，它并不区分调用时机；所谓三次初始化实质体现在 `loadPaths` 中对三类不同职责目录的统一初始化：

| 初始化阶段 | 涉及路径 | 启动编排中的分工 |
|---|---|---|
| 应用运行环境初始化 | `LOG_DIR`、`CACHE_DIR`、`RUNTIME_DIR` 及其子目录 | 解析本机 native 库、准备 JRE 与图形后端运行资源，供 JVM 或渲染库直接使用 |
| 模组运行环境初始化 | `MOD_RUNTIME_DIR` | 放置模组相关的运行时内容，与应用内建运行时隔离，避免相互污染 |
| 用户文件初始化 | `FILES_DIR`、`PLUGIN_DIR`、`FFMPEG_BIN_DIR`、`BACKGROUND_DIR`、`SKIN_DIR` 及共享目录 | 承载插件、背景、皮肤、控制器与 `.minecraft` 用户数据，可由用户修改、导入或备份 |

```mermaid
flowchart LR
    SubA["内建运行时"] --> Runtime["RUNTIME_DIR"]
    Runtime --> J8["JAVA_8_PATH"]
    Runtime --> J17["JAVA_17_PATH"]
    Runtime --> J21["JAVA_21_PATH"]
    Runtime --> J25["JAVA_25_PATH"]
    Runtime --> JNA["JNA_PATH"]
    Runtime --> LWJGL["LWJGL_DIR"]
    Runtime --> Cacio8["CACIOCAVALLO_8_DIR"]
    Runtime --> Cacio17["CACIOCAVALLO_17_DIR"]

    SubB["模组运行时"] --> ModRuntime["MOD_RUNTIME_DIR"]

    SubC["用户文件"] --> Files["FILES_DIR"]
    Files --> Plugins["PLUGIN_DIR"]
    Files --> FF["FFMPEG_BIN_DIR"]
    Files --> BG["BACKGROUND_DIR"]
    Files --> Skin["SKIN_DIR"]
```

**图表数据来源**
- [FCLPath.java:25-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L25-L105)

**小节来源**
- [FCLPath.java:60-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L121)

## 依赖分析
数据层内部依赖关系如下：

```mermaid
graph TB
    AppSettingsModel["AppSettingsPreference"] --> PluginPref["PluginPreference"]
    PluginPref --> EnvPrefs["rendererEnvPrefs<br/>Map<包名, Map<键, 值>>"]
    RendererPlugin["RendererPlugin"] --> EnvPrefs
    AppSettingsModel --> ModSort["ModSortPreference"]
    ModSortManager["ModSortManager"] --> ModSort
    FavoriteDatabase --> DownloadEntity["DownloadFavoriteEntity"]
    FavoriteDatabase --> GroupEntity["FavoriteGroupEntity"]
    FavoriteDatabase --> DownloadDao["DownloadFavoriteDao"]
    FavoriteDatabase --> GroupDao["FavoriteGroupDao"]
    FavoriteManager --> DownloadDao
    FavoriteManager --> GroupDao
    FavoriteManager --> DownloadEntity
    FavoriteManager --> GroupEntity
    FCLPath --> RuntimeDirs["RUNTIME_DIR / MOD_RUNTIME_DIR / FILES_DIR"]
```

**图表数据来源**
- [AppSettings.kt:80-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L80-L120)
- [RendererPlugin.kt:170-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L170-L230)
- [FavoriteDatabase.kt:20-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L20-L64)
- [FavoriteManager.kt:20-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L20-L120)
- [FCLPath.java:25-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L25-L105)

各模块之间的耦合特点是“UI 面向门面而非数据库细节”：
- 模组排序由 `ModSortManager` 统一对外，UI 只关心字段和升降序。
- 收藏操作由 `FavoriteManager` 统一发起，DAO 只在其中集中出现。
- 插件环境变量由 `RendererPlugin` 管理，UI 只提供按键与值，不参与 DataStore 落盘细节。
- 路径访问由 `FCLPath` 静态入口提供，启动链路按需读取。

**小节来源**
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)
- [FavoriteManager.kt:50-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L50-L190)
- [RendererPlugin.kt:230-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L230-L320)

## 性能考量

1. **DataStore 读写**
   - `AppSettingsSerializer.writeTo` 显式切换到 `Dispatchers.IO` 写入字节数组，避免阻塞主线程。
   - `ModSortManager.current()` 使用 `AtomicBoolean` 保证首次 `data.first()` 只触发一次，防止高频读造成重复冷启动 IO。
   - `writeTo` 与 `readFrom` 都使用 `kotlinx.serialization`，结合 `ignoreUnknownKeys` 降低版本迁移期间的解析失败成本。

2. **迁移路径**
   - `LegacySettingsMigration.shouldMigrate` 先判断是否存在旧文件再读取，避免每次启动扫描目录。
   - `cleanUp` 一次性清除旧文件和可能残留的临时文件，避免磁盘碎片累积。

3. **Room Flow 与内存镜像**
   - `FavoriteManager` 对 `observeAll()` 收集后立即写入内存集合和 `StateFlow`，使 UI 不需要等待数据库回调就能响应快速连点。
   - `favoriteIds` 哈希索引让“是否已收藏”的判断从遍历降级为集合查找。
   - 分组操作的 `createGroup` 和 `renameGroup` 共用同一个 `groupMutex`，把查重和写库串行化，避免多线程场景下的重复分组。

4. **路径初始化**
   - `FCLPath.init(path)` 只在目录不存在时创建，避免无谓的状态重建开销。
   - `LOG_DIR`、`CACHE_DIR`、`RUNTIME_DIR`、`MOD_RUNTIME_DIR`、`FILES_DIR` 等目录在应用启动时被提前初始化，减少后续随机 IO 时的条件分支。

## 故障排查指南

### DataStore 相关
| 现象 | 可能原因 | 处理方式 |
|---|---|---|
| 升级到新版本后部分设置恢复默认 | 旧数据中存在无法识别的 key | 当前序列化器已启用 `ignoreUnknownKeys = true`，仅受影响的未知字段回退默认；若整份文件解码失败也会回退到 `AppSettingsPreference()` |
| 升级后仍有旧分文件 | 旧文件尚未全部消失 | 首次正常读写成功后 `cleanUp` 会删除旧文件与其临时残留；确认应用至少完整启动一次 |
| 模组排序立即失效 | 只设置了内存而未持久化 | 应通过 `ModSortManager.set(field, ascending)` 写入；纯 `current()` 不会改变数据 |
| 插件环境变量未生效 | `onInit` 或 `ensureInit` 尚未读取 DataStore | 确认插件 `onInit(context)` 已被调用后再打开配置对话框 |
| 插件环境变量保存失败 | DataStore 写入抛错 | 错误会被捕获并记录严重日志，建议检查存储权限、磁盘空间与 `app_settings.json` 可读可写 |

**小节来源**
- [AppSettings.kt:120-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L120-L193)
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)
- [RendererPlugin.kt:170-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L170-L230)

### 收藏数据库相关
| 现象 | 可能原因 | 处理方式 |
|---|---|---|
| 升级到 v2 后历史收藏没有分组 | v1 原有列不含 `groups` | `MIGRATION_1_2` 会自动补默认空列表，后续通过分组管理赋值 |
| 快速取消收藏后界面仍显示收藏 | 数据库 Flow 尚未回调 | 已改为 `toggle` 先更新内存和 `StateFlow`；若仍异常，检查是否在数据库未 `init` 前调用切换 |
| 同时创建两个同名分组 | 并发写入或界面未加锁 | `createGroup` 和 `renameGroup` 均使用 `groupMutex`，确保重试或快速连点串行化 |
| 删除分组后某些收藏仍引用已删分组 | 删除逻辑未覆盖受影响条目 | `deleteGroup` 应先移除分组表项，再逐条去重 `groups` 并 upsert |
| 分类或分组变成空列表 | 旧数据中 JSON 损坏 | `FavoriteConverters.toStringList` 捕获异常返回空列表，属安全降级 |

**小节来源**
- [FavoriteDatabase.kt:30-64](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/favorite/FavoriteDatabase.kt#L30-L64)
- [FavoriteManager.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L60-L160)

### 路径与文件系统相关
| 现象 | 可能原因 | 处理方式 |
|---|---|---|
| 找不到内建 JRE | `RUNTIME_DIR` 未初始化或运行时资源未解压 | 确保 `FCLPath.loadPaths(context)` 已在应用早期执行 |
| 模组运行时报缺少 Java 版本 | 目标 `JAVA_XX_PATH` 不在 `RUNTIME_DIR` | 根据模组要求检查 jre8/jre17/jre21/jre25 目录 |
| 插件不可用 | `PLUGIN_DIR` 下插件 jar 缺失 | 确认插件安装到 `FILES_DIR/plugins`，并重载插件管理器 |
| 背景或皮肤文件丢失 | `BACKGROUND_DIR`、`SKIN_DIR` 未创建 | `loadPaths` 会在启动时 `mkdirs`；手动删除后可重启应用 |
| 控制器配置异常 | `CONTROLLER_DIR` 在外部存储 | 检查外部存储挂载和包名对应的 files 目录 |

**小节来源**
- [FCLPath.java:60-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L121)

## 数据流向总览

UI 层的设置操作会通过相应门面进入 DataStore、Room 或路径常量层，最终落到文件或数据库中。

```mermaid
flowchart LR
    A["模组排序界面"] --> B["ModSortManager.set"]
    B --> C["DataStore.updateData"]
    C --> D["app_settings.json"]

    E["插件环境变量对话框"] --> F["RendererPlugin.updateEnvConfigs"]
    F --> G["storeEnvPrefs"]
    G --> C
    G --> H["内存 envPrefs"]

    I["收藏界面"] --> J["FavoriteManager.toggle / setGroups"]
    J --> K["DownloadFavoriteDao.upsert"]
    K --> L["download_favorites.db"]
    L --> M["StateFlow 更新 favorites"]

    N["启动与资源界面"] --> O["FCLPath 常量"]
    O --> P["RUNTIME_DIR / MOD_RUNTIME_DIR / FILES_DIR"]
```

**图表数据来源**
- [ModSortSetting.kt:24-43](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt#L24-L43)
- [AppSettings.kt:160-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L160-L193)
- [RendererPlugin.kt:230-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L230-L320)
- [FavoriteManager.kt:70-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt#L70-L140)
- [FCLPath.java:60-121](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/utils/FCLPath.java#L60-L121)

## 配置项汇总

下表汇总 DataStore 中主要配置项的名称、默认值、序列化 key 与对应 UI 入口。对于插件环境变量这种“由 v2 配置动态生成”的数据，仍以 `rendererEnvPrefs` 整体 key 为准。

| 配置领域 | 配置项 | 默认值 | DataStore key | UI 入口 |
|---|---|---|---|---|
| 游戏操作栏 | `slideSelection` | `true` | `AppSettingsPreference.gameItemBar.slideSelection` | 游戏首页设置 |
| 游戏操作栏 | `doubleTapSwapHands` | `true` | `AppSettingsPreference.gameItemBar.doubleTapSwapHands` | 游戏首页设置 |
| 功能引导 | `shownTags` | 空列表 | `AppSettingsPreference.guide.shownTags` | 功能引导触发处 |
| 启动统计 | `totalLaunchCount` | `0` | `AppSettingsPreference.launchCount.totalLaunchCount` | 启动计数相关提示 |
| 启动统计 | `pityCounter` | `0` | `AppSettingsPreference.launchCount.pityCounter` | 启动计数相关提示 |
| 启动统计 | `pendingPopup` | `false` | `AppSettingsPreference.launchCount.pendingPopup` | 启动计数相关提示 |
| 模组排序 | `field` | `DEFAULT` | `AppSettingsPreference.modSort.field` | 模组列表筛选排序页 |
| 模组排序 | `ascending` | `true` | `AppSettingsPreference.modSort.ascending` | 模组列表筛选排序页 |
| 插件管理 | `disabledPlugins` | 空列表 | `AppSettingsPreference.plugin.disabledPlugins` | 插件管理页 |
| 插件管理 | `rendererEnvPrefs` | 空 map | `AppSettingsPreference.plugin.rendererEnvPrefs` | 插件环境变量对话框 |
| MioLibPatcher | `miolibpatcherEnabled` | `true` | `AppSettingsPreference.plugin.miolibpatcherEnabled` | MioLibPatcher 开关 |
| MioLibPatcher | `miolibpatcherAlc10` | `false` | `AppSettingsPreference.plugin.miolibpatcherAlc10` | MioLibPatcher 开关 |
| MioLibPatcher | `miolibpatcherSablerapier` | `true` | `AppSettingsPreference.plugin.miolibpatcherSablerapier` | MioLibPatcher 开关 |
| MioLibPatcher | `miolibpatcherAsmBackport` | `false` | `AppSettingsPreference.plugin.miolibpatcherAsmBackport` | MioLibPatcher 开关 |
| 皮肤动画 | `animationId` | `"walking"` | `AppSettingsPreference.skinAnimation.animationId` | 皮肤动画设置 |
| 皮肤动画 | `solidLayerEnabled` | `true` | `AppSettingsPreference.skinAnimation.solidLayerEnabled` | 皮肤动画设置 |
| 皮肤动画 | `upperBodySeparated` | `true` | `AppSettingsPreference.skinAnimation.upperBodySeparated` | 皮肤动画设置 |
| 皮肤动画 | `tapSoundEnabled` | `true` | `AppSettingsPreference.skinAnimation.tapSoundEnabled` | 皮肤动画设置 |
| Vulkan | `record` | `null` | `AppSettingsPreference.vulkanCheck.record` | Vulkan 检测页 |
| 版本置顶 | `pinned` | 空 map | `AppSettingsPreference.versionPin.pinned` | 版本置顶页 |

**小节来源**
- [AppSettings.kt:20-118](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L20-L118)
- [RendererPlugin.kt:100-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L100-L170)

## 结论
FoldCraftLauncher 的持久化层采用了清晰的分层思路：

- **DataStore** 负责“配置”，通过聚合 data class 和一次性迁移兼容新旧格式，并通过 `ignoreUnknownKeys` 支持字段演进。
- **Room** 负责“用户数据”，schema 由编译期导出，运行时通过显式迁移从 v1 过渡到 v2，并通过类型转换器优雅处理 JSON 列表。
- **FavoriteManager** 以内存镜像屏蔽 Room Flow 的异步性，配合 `StateFlow` 与 `Mutex` 提供一致且安全的 UI 体验。
- **RendererPlugin** 通过插件包名隔离环境变量，把 v2 配置、用户偏好与运行时环境变量三者组合进渲染器对象。
- **FCLPath** 把运行环境与用户文件按目录职责切分，为启动链提供统一、可预测的路径常数。

未来若继续扩展配置项，推荐沿用 `AppSettingsPreference` 聚合 model、保持迁移方法一次性执行、在业务门面内封装 IO 细节，并延续 `rendererEnvPrefs` 的包名维度约定，以避免 UI 与持久化层产生紧耦合。