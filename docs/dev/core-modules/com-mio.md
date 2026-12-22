---
title: "新代码层 com/mio"
sidebar_label: "新代码层 com/mio"
---

# 新代码层 com/mio

<cite>

**本文档引用的文件**
- [AbstractPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt)
- [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt)
- [DriverPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt)
- [PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [_Bundle.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/_Bundle.kt)
- [RendererConfigV2.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt)
- [RendererManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt)
- [AppSettings.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt)
- [ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt)
- [VersionPinSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/VersionPinSetting.kt)
- [FavoriteManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/FavoriteManager.kt)
- [Renderer.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/Renderer.kt)
- [ModsChanged.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/data/ModsChanged.kt)
- [DownloadManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt)
- [DownloadService.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt)
- [DownloadListAdapter.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/ui/view/DownloadListAdapter.kt)
- [DownloadSlidePanel.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/ui/view/DownloadSlidePanel.kt)
- [TouchController.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt)
- [TouchControllerInputView.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchControllerInputView.kt)
- [ModChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt)
- [ResourcePack.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ResourcePack.kt)
- [ShaderPack.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ShaderPack.kt)
- [VersionDeepCleaner.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/VersionDeepCleaner.kt)
- [PlayerAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/PlayerAnimation.kt)
- [SkinAnimations.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SkinAnimations.kt)
- [WalkingAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/WalkingAnimation.kt)
- [SwimAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SwimAnimation.kt)
- [FlyingAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/FlyingAnimation.kt)
- [HitAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/HitAnimation.kt)
- [JavaManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/JavaManager.kt)
- [NativeLibPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt)
- [MioLibPatcherManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/MioLibPatcherManager.kt)

</cite>

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [组件详细分析](#组件详细分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 引言
本章聚焦 FoldCraftLauncher 中新代码层 `com.mio`（位于 `FCL/src/main/java/com/mio`）。该层是启动器对 fclayer/fclcore 之上的“适配与扩展面”，承担了渲染器管理、插件扫描与实例化、DataStore 持久化聚合、下载前台保活、触控控制器、模组校验与皮肤动画等职责。它既暴露了稳定的对外 API，又通过约定与底层 `com.tungsten.fcl` / `com.tungsten.fclcore` 解耦：`mio` 不直接持有游戏运行上下文，而是以静态管理器（object）+ DataStore + 插件清单（meta-data）为桥梁完成能力装配。

## 项目结构
`com.mio` 按职责分层组织：`plugin`（抽象基类与两类插件）、`manager`（渲染器总入口）、`datastore`（DataStore 聚合模型与迁移）、`download`（双管下载与会话）、`ui/view`（UI 辅助控件与面板）、`touchcontroller`（触控层）、`minecraft`（模组/资源包校验）、`skin`（皮肤动画）、`data`（领域数据）以及若干工具类。下图给出概览视图。

```mermaid
graph TB
    subgraph "com.mio 新代码层"
        PM["PluginManager<br/>插件扫描/启用缓存"]
        AP["AbstractPlugin<T><br/>懒初始化 + 遍历 enabledApps"]
        RP["RendererPlugin<br/>v1/v2 渲染器解析"]
        DP["DriverPlugin<br/>Turnip 默认 + GPU 门控"]
        NLP["NativeLibPlugin<br/>原生库注入"]
        RM["RendererManager<br/>内置 Renderer 集合"]
        DS["AppSettings<br/>DataStore 聚合"]
        DM["DownloadManager / Service"]
        MC["ModChecker<br/>模组冲突检查"]
        SK["SkinAnimations + PlayerAnimation"]
        TC["TouchController"]
    end
    subgraph "fclayer / fclcore"
        FCL["com.tungsten.fcl"]
        CORE["com.tungsten.fclcore"]
    end
    PM --> AP
    AP --> RP
    AP --> DP
    AP --> NLP
    RP --> RM
    RM --> FCL
    DS --> PM
    DM --> CORE
    MC --> RM
    MC --> PM
    SK --> CORE
    TC --> CORE
```

**图示来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)

**本节来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)

## 核心组件
- **PluginManager**：一次扫描已安装插件 APK（按 meta-data 识别），维护禁用集合（DataStore 持久化），向 `enabledApps` 暴露过滤后的结果；同时提供 `invalidate` / `refreshAll` 供系统卸载/安装后失效并重扫。
- **AbstractPlugin\<T\>**：插件列表的抽象基类，负责懒初始化 `items`、调用 `onInit`、遍历 `PluginManager.enabledApps` 并逐一 `parse`，同时提供 `refresh` 重建列表。
- **RendererPlugin**：解析 v1（meta-data 字符串键）与 v2（JSON 配置资源 id）两类渲染器插件，维护 v2 用户环境变量偏好（DataStore），并把 v2 配置转换回 v1 语义的 `Renderer` 注册到列表。
- **DriverPlugin**：加载 Turnip 默认驱动并按 GPU 家族门控自定义驱动；提供 `selected` 当前选中项。
- **RendererManager**：集中声明内置 `Renderer`（GL4ES / VGPU / Zink / NGGL4ES / MobileGlues），并在 `init` 中依次加载 `RendererPlugin` 与 `DriverPlugin`，提供 `findRenderer` / `getRenderer` 查找接口与 `replaceRenderer` 原地替换能力。
- **DataStore 聚合**：`AppSettingsPreference` 把 gameItemBar、guide、launchCount、modSort、plugin、skinAnimation、vulkanCheck、versionPin 八类设置合并为一个 JSON 文件，并通过 `LegacySettingsMigration` 从旧版分文件自动合并迁移。
- **DownloadManager / DownloadService**：非阻塞下载的注册中心，基于 `TaskExecutor` 与 `StateFlow` 通知进度；`DownloadService` 仅作为前台服务保活，任务全部完成后停止。
- **ModChecker**：按 mod.id 做运行时校验（触控、PhysX 架构、Replay Mod FFmpeg、Axiom 原生库、Sodium/Embeddium 与 GL4ES 兼容性等）。
- **Skin 动画体系**：`PlayerAnimation` + 多种具体动画（行走/游泳/飞行/受击等）+ `SkinAnimations` 统一管理，通过 DataStore 持久化开关。
- **TouchController**：触控输入层，含自定义 View 与布局解析。

**本节来源**
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [PlayerAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/PlayerAnimation.kt)
- [SkinAnimations.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SkinAnimations.kt)
- [TouchController.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt)

## 架构总览

```mermaid
classDiagram
    class PluginManager {
        +PluginType RENDERER/DRIVER/NATIVE_LIB/FFMPEG
        +META_PLUGIN = "fclPlugin"
        +META_PLUGIN_V2 = "fclPlugin_V2"
        +Meta META_NATIVE_PLUGIN
        +allApps(context): List
        +enabledApps(context): List
        +isEnabled(context, pkg): Boolean
        +setEnabled(context, pkg, enabled): void
        +invalidate()
        +refreshAll(context)
    }

    class AbstractPlugin~T~ {
        +items: MutableList~T~
        +init(context): void
        +refresh(context): void
        #onInit(context)
        #parse(app): void
    }

    class RendererPlugin {
        +rendererList: List~Renderer~
        +parse(app)
        -parseV1(app, bundle)
        -parseV2(app, bundle)
        -buildV2Renderer(pkg, entry)
        +envPrefs: Map
        +saveScope
    }

    class DriverPlugin {
        +DEFAULT_DRIVER_LIB
        +GPU_ADRENO/GPU_MALI/GPU_ANY
        +selected: Driver
        +driverList: List~Driver~
        +parse(app)
    }

    class RendererManager {
        +RENDERER_GL4ES/VGPU/ZINK/NGGL4ES/MOBILEGLUES
        +rendererList: MutableList~Renderer~
        +init(context): void
        +refresh(context): void
        +findRenderer(id): Renderer?
        +getRenderer(id): Renderer
        +replaceRenderer(renderer): void
    }

    class AppSettingsSerializer {
        +defaultVal: AppSettingsPreference
        +readFrom(input)
        +writeTo(data, output)
    }

    class DownloadManager {
        +tasks: StateFlow~List~
        +progress: StateFlow~Float~
        +submit(title, task, executor)
        +install(info)
        +discard(info)
        +cancel(info)
    }

    PluginManager --> AbstractPlugin : "共享 enabledApps"
    AbstractPlugin <|-- RendererPlugin
    AbstractPlugin <|-- DriverPlugin
    RendererPlugin --> RendererManager : "注册/替换"
    DriverPlugin --> RendererManager : "选择驱动"
    RendererManager --> PluginManager : "间接依赖"
    RendererPlugin --> AppSettingsSerializer : "读取环境偏好"
    DownloadManager --> TaskExecutor : "fclcore"
```

**图示来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)

## 组件详细分析

### 1) Manager 与 RendererManager：渲染器管理与会话
`RendererManager` 是一个 object，集中定义五个内置 `Renderer` 实例（GL4ES、VGPU、Zink、NGGL4ES/Krypton Wrapper、MobileGlues），在 `init(context)` 内一次性构建并插入 `rendererList`，随后调用 `RendererPlugin.init` 和 `DriverPlugin.init`，使插件渲染器与驱动一并可用。对外提供：

- `rendererList`：懒初始化返回可变列表，由 UI 适配器直接消费。
- `findRenderer(id)`：精确查找，不存在返回 `null`。
- `getRenderer(id)`：找不到时回退到 `RENDERER_NGGL4ES`，保证调用方无异常路径。
- `refresh(context)`：清空列表并由 `RendererPlugin.refresh` 重建，再重新注册内置项。
- `replaceRenderer(renderer)`：按 id 原位替换插件渲染器实例，用于 v2 环境变量变化后的热更新。

生命周期要点：
- `isInit` 保护重复初始化；`refresh` 会置位并重建。
- 插件渲染器在 `addRenderer()` 末尾追加，位于内置项之后，UI 展示顺序由该顺序决定。

```mermaid
flowchart TD
    Start([调用 init]) --> Check{"是否已初始化?"}
    Check -->|是| End([结束])
    Check -->|否| BuildBuiltin["构建内置 Renderer 五个实例"]
    BuildBuiltin --> InitRP["RendererPlugin.init(context)"]
    InitRP --> InitDP["DriverPlugin.init(context)"]
    InitDP --> AddRenderers["添加内置项 + 插件项"]
    AddRenderers --> SetFlag["isInit = true"]
    SetFlag --> End
```

**图示来源**
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)

**本节来源**
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)

### 2) plugin 插件体系：抽象基类、扩展点与发现流程

#### 2.1 AbstractPlugin 的职责
`AbstractPlugin<T>` 定义了插件列表的统一契约：
- `items`：懒初始化，首次访问时调用 `init(FCLApp.getAppContext())`，之后可直接使用。
- `init(context)`：标记已初始化 → 调用子类 `onInit(context)`（可填充内置条目）→ 遍历 `PluginManager.enabledApps(context)` 并调用 `parse(it)`。
- `refresh(context)`：清空 `items`、重置初始化标志、重新 `init`。
- `parse(app: PluginManager.PluginApp)`：由子类实现各自 meta-data 解析。

这样所有插件类型共享扫描与启用状态逻辑，只差异化解析过程。

```mermaid
sequenceDiagram
    participant Call as "调用方"
    participant Plugin as "AbstractPlugin<T>"
    participant PM as "PluginManager"
    participant Impl as "子类实现 (RendererPlugin/DriverPlugin)"
    Call->>Plugin: items
    Plugin->>Plugin: isInit? false -> init(context)
    Plugin->>Impl: onInit(context)
    Plugin->>PM: enabledApps(context)
    PM-->>Plugin: List<PluginApp>
    loop 每个已启用插件
        Plugin->>Impl: parse(app)
        Impl->>Plugin: add(解析结果)
    end
    Plugin-->>Call: 返回列表
```

**图示来源**
- [AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

#### 2.2 RendererPlugin：渲染器扩展点
`RendererPlugin` 继承自 `AbstractPlugin<Renderer>`，主要行为：

- **v1 模式**：从 meta-data 读取 `renderer`(gl:eGL:native) / `boatEnv` / `pojavEnv` / `minMCVer` / `maxMCVer` 等字段，构造 `Renderer` 并注册。
- **v2 模式**：优先于 v1；meta-data 中的 `fclPlugin_V2` 指向 APK 资源内 JSON 配置文件（`@string/config`），由 `RendererConfigV2` 描述完整 schema：
  - `displayName`、`rendererId`、`rendererGLPath`、`rendererEGLPath`、`dlopenLibPaths`
  - `env`: 包含 `NormalEnv` / `SelectableEnv` / `CustomizableEnv` / `ToggleableEnv`
  - `minMCVer` / `maxMCVer`
- **环境变量与偏好**：`EnvSpec`、`OrderedSpec`、`EnvValue`、`EnvType` 等数据结构描述了对话框展示与回传；`envPrefs` 从 DataStore 读入，通过 `saveScope` 异步保存，key 为“包名 → 扁平键值”。
- **v2 → v1 转换**：`buildV2Renderer` 把 v2 配置转成 v1 语义的 `Renderer`（如 `rendererGLPath` / `rendererEGLPath` 带 `**|` 前缀表示替换为插件 nativeLibraryDir；以 `/` 开头的 v1 约定则在运行时拼接插件目录）。
- `EnvType` 枚举（SELECTABLE / CUSTOMIZABLE / TOGGLEABLE / ORDERED）与 `OrderedSpec`（候选集必须唯一且与默认序完全覆盖一致，继承需指定 nativeValue）。

```mermaid
flowchart TD
    PStart(["parse(app)"]) --> HasV2{"meta 含 fclPlugin_V2 ?"}
    HasV2 -->|是| ParseV2["读 configResId → 解析 RendererConfigV2<br/>收集标题 titles → V2Entry"]
    ParseV2 --> BuildV2["buildV2Renderer → 构造 Renderer 并 addRenderer"]
    HasV2 -->|否| HasV1{"meta 含 fclPlugin ?"}
    HasV1 -->|是| ParseV1["按 renderer:egl:native 分割<br/>构造 Renderer 并 addRenderer"]
    HasV1 -->|否| Noop["跳过"]
    BuildV2 --> Done(["完成"])
    ParseV1 --> Done
    Noop --> Done
```

**图示来源**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)
- [_Bundle.kt:1-10](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/_Bundle.kt#L1-L10)

`RendererConfigV2` 采用 sealed interface 表达四种环境变量形态，`Json` 使用 `ignoreUnknownKeys = true` 保持向前兼容。

**本节来源**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)
- [_Bundle.kt:1-10](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/_Bundle.kt#L1-L10)

#### 2.3 DriverPlugin：驱动扩展点
`DriverPlugin` 同样继承 `AbstractPlugin<Driver>`：
- 内置 Turnip（`libvulkan_freedreno.so`）作为兜底，`onInit` 即加入并设为 `selected`。
- `parse` 从 meta-data 取 `driver` / `driver_lib` / `driver_gpu`；若未显式声明则退回默认。
- `gpu` 取值常量：`GPU_ADRENO` / `GPU_MALI` / `GPU_ANY`，对应门控是否加载自定义驱动。
- `add(driver)` 先去重（按 path），再追加；避免重复注册。

`Driver.selected` 在“启动游戏时按版本设置回填”（文档注释所描述的行为），是驱动选择的统一入口。

**本节来源**
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)

#### 2.4 PluginManager 的发现与实例化流程
- **识别策略**：`fullScan(pm)` 遍历所有带桌面入口（`ACTION_MAIN`）的非系统应用，按 `META_PLUGIN` / `META_NATIVE_PLUGIN` / `META_PLUGIN_V2` 三者之一判定为插件；`scan` 还固定纳入 FFmpeg 插件包名。
- **缓存机制**：`PREF_SCAN_CACHE` 缓存已探测到的插件包名，下次仅查询这些包；全量扫描结果写入缓存；当缓存命中时还会触发后台校验（`scheduleCacheVerify`），以便感知卸载。
- **禁用状态**：`disabledPackages` 用 `MutableStateFlow` 内存缓存，首次使用时同步拉取 DataStore 中的 `plugin.disabledPlugins`；`setEnabled` 同时更新内存与 DataStore。
- **失效与刷新**：`invalidate()` 清扫描标志并准备跳过缓存一次；`refreshAll` 会调用各插件的 `refresh` 重建列表（内部走 `refreshPlugins`），避免重新探测。
- **图标惰性加载**：`PluginApp.icon` 使用 `lazy(LazyThreadSafetyMode.NONE)` 延迟加载 APK 图标，仅在管理页需要时解析。

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Scanning : "首次访问 allApps / enabledApps"
    Scanning --> CacheHit : "命中包名缓存"
    Scanning --> FullScan : "跳过缓存/首次"
    CacheHit --> FilterDisabled : "读取禁用集合"
    FullScan --> ScanApps : "遍历 PackageManager"
    ScanApps --> ScanApps : "按 meta-data 判类型"
    ScanApps --> FilterDisabled : "收集 distinctBy+排序"
    FilterDisabled --> RefreshPlugins : "刷新各插件列表"
    RefreshPlugins --> Ready(["就绪"])
    FullScan --> Ready
```

**图示来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

**本节来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)

### 3) data / datastore：持久化方案与 DataStore 使用模式
`datastore/AppSettings.kt` 是持久化的核心：
- **聚合根**：`AppSettingsPreference` 把八个领域 data class 合并为单个 JSON 文件（`app_settings.json`），字段默认值即出厂设置。
- **序列化器**：`AppSettingsSerializer` 实现 `Serializer<AppSettingsPreference>`，`readFrom` 用 `Json { ignoreUnknownKeys = true }` 忽略未知键，`SerializationException` 时回退默认值，从而允许字段改名或删除；`writeTo` 切到 `Dispatchers.IO` 写盘。
- **旧版迁移**：`LegacySettingsMigration` 扫描 `filesDir/datastore/` 下的旧分文件（`game_item_bar_settings.json`、`guide_settings.json`、`launch_count_settings.json`、`mod_sort_settings.json`、`plugin_settings.json`、`skin_animation_settings.json`、`vulkan_check.json`），逐个解码合并，`cleanUp` 删除残留临时文件。
- **Context 扩展**：`appSettingsDataStore` 是 Kotlin 属性委托，提供 `data` flow 与 `updateData`。
- **其他 settings**：`ModSortSetting.kt`、`VersionPinSetting.kt` 分别承载模组排序与版本置顶的局部模型（与聚合体配套使用）。

```mermaid
flowchart TD
    Read(["读取 appSettingsDataStore.data"]) --> Deserialize["Json.decodeString<br/>ignoreUnknownKeys=true"]
    Deserialize --> Ok{"解码成功?"}
    Ok -->|是| ReturnPref["返回 AppSettingsPreference"]
    Ok -->|否| UseDefault["回退 AppSettingsPreference()"]
    UseDefault --> ReturnPref
    ReturnPref --> Use(["调用方 updateData 写回"])
```

**图示来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

**本节来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [ModSortSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/ModSortSetting.kt)
- [VersionPinSetting.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/VersionPinSetting.kt)

### 4) ui / util / touchcontroller：功能分类与对外 API
- **ui/dialog 系列**：与渲染器、Java 管理、触控映射等相关的对话框（如 `RendererAdvancedDialog`、`JavaManageDialog`、`GamepadMapDialog` 等），通常接收 `RendererManager` / `PluginManager` 的结果作展示编辑。
- **ui/view 系列**：
  - `DownloadListAdapter` / `DownloadSlidePanel`：与 `DownloadManager.tasks` / `progress` 联动，显示进行中的下载、点击打开面板或执行安装/丢弃动作。
  - `CursorView`、`DraggableTextView`、`GuideOverlayView`、`WaveProgressView`：通用 UI 辅助控件。
  - `SwipeMenuLayout`、`FCLAppBarLayout`：列表手势与AppBar行为封装。
- **ui/adapter 系列**：`PluginManageAdapter`、`RendererSelectItemAdapter`、`RendererOverrideItemAdapter`、`ManageJavaItemAdapter`、`GamepadMapItemAdapter`，围绕 `RendererManager`、`PluginManager`、Java 与手柄配置的列表绑定。
- **util**：`AndroidUtil`、`AnimUtil`、`CenterCropDrawable`、`DialogUtil`、`DisplayUtil`、`GuideUtil`、`LauncherUtil`、`ParseUtil.java`、`LayoutConverter.kt` 等通用工具。
- **touchcontroller**：`TouchController` 与 `TouchControllerInputView` 组成触控输入层，被 `ModChecker.touchcontroller` mod 标识处开启（`bridge.setHasTouchController(true)`），是 `com.mio` 提供的触控桥接。

对外 API 约定：
- UI 侧应通过 `RendererManager.findRenderer/getRenderer`、`RendererManager.rendererList` 获取渲染器数据，而非直接操作底层。
- 下载进度通过 `DownloadManager.tasks` / `progress` 观察 `StateFlow`。
- 插件状态通过 `PluginManager.isEnabled` / `setEnabled` / `allApps` / `enabledApps` 获取与修改。
- 设置读写一律经 `context.appSettingsDataStore`。

**本节来源**
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadListAdapter.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/ui/view/DownloadListAdapter.kt)
- [DownloadSlidePanel.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/ui/view/DownloadSlidePanel.kt)
- [TouchController.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchController.kt)
- [TouchControllerInputView.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/touchcontroller/TouchControllerInputView.kt)
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)

### 5) minecraft/ModChecker 与 skin 动画系统

#### 5.1 ModChecker 的实现要点
`ModChecker.check(bridge, mod)` 依据 `mod.id` 分支判断：
- `touchcontroller`：开启 `bridge.setHasTouchController(true)`。
- `physicsmod`：从 ZIP 解压提取指定 ELF so 的架构（`getElfArchFromZip`），若非 x86 设备且 so 架构为 x86 则抛错提示。
- `valkyrienskies`、`mcef`、`imblocker` / `ingameime` / `inputmethodblocker`、`borderlesswindow`、`flashback`、`ixeris`：直接抛错阻止加载。
- `yes_steve_model`：检测主 so 与 android so 是否存在，缺失时抛错。
- `replaymod`：先调用 `FFmpegPlugin.discover(context)`，若无可用 FFmpeg 插件则抛错并提供下载链接提示。
- `axiom`：检测 ImGui 原生 so；若无且 `NativeLibPlugin.pluginList` 未发现含 `imgui.library` 的环境变量，则抛错。
- `sodium` / `embeddium`：若当前渲染器为 GL4ES 且 Minecraft 版本 >= 1.17，则抛错。

```mermaid
flowchart TD
    Enter(["check(mod)"]) --> Switch{"mod.id"}
    Switch -->|touchcontroller| SetTC["bridge.setHasTouchController(true)"]
    Switch -->|physicsmod| CheckPHX["ZIP 内 so 架构比对 → 可能抛错"]
    Switch -->|valkyrienskies / mcef| BlockIM["直接抛错"]
    Switch -->|yes_steve_model| CheckYSM["so 存在性校验"]
    Switch -->|replaymod| CheckFF["discover FFmpeg 插件 → 未命中抛错"]
    Switch -->|borderlesswindow| BlockBW["抛错"]
    Switch -->|axiom| CheckAxiom["so 与 NativeLibPlugin imgui.library 检查"]
    Switch -->|sodium/embeddium| SodiumBlock["GL4ES + 版本>=1.17 时抛错"]
    Switch -->|flashback/ixeris| BlockOther["抛错"]
    SetTC --> Next(["继续"])
    CheckPHX --> Next
    BlockIM --> Err(["抛出 ModCheckException"])
    CheckYSM --> Next
    CheckFF --> Next
    BlockBW --> Err
    CheckAxiom --> Next
    SodiumBlock --> Err
    BlockOther --> Err
```

**图示来源**
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)

此外 `ResourcePack.kt` / `ShaderPack.kt` / `VersionDeepCleaner.kt` 处理资源包/着色器相关与版本深度清理；`javaManager.kt` 提供 Java 版本管理能力。

**本节来源**
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [ResourcePack.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ResourcePack.kt)
- [ShaderPack.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ShaderPack.kt)
- [VersionDeepCleaner.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/VersionDeepCleaner.kt)
- [JavaManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/JavaManager.kt)

#### 5.2 皮肤动画（Walking / Swimming / Flying / Hit）
皮肤动画由 `PlayerAnimation` 作为抽象基类，派生出多种行为：
- `IdleAnimation`、`WalkingAnimation`、`RunningAnimation`、`CrouchAnimation`、`SpinJumpAnimation`
- `HandsUpRunningAnimation`、`HandsUpJumpingAnimation`
- `SwimAnimation`、`FlyingAnimation`、`HitAnimation`、`WaveAnimation`
- `SkinAnimations`：统一管理上述动画注册与切换，与 `SkinAnimationSetting`（DataStore）配合，控制 `animationId`、`solidLayerEnabled`、`upperBodySeparated`、`tapSoundEnabled` 等。
- 辅助：`BoxMesh`、`PlayerModel`、`SolidSkinLayer`、`SkinTextureLoader`、`SkinTapSound`、`AnimationDialog`。

数据流上，动画 ID 来自 `AppSettingsPreference.skinAnimation.animationId`（默认 `"walking"`），切换后由 `SkinAnimations` 更新 `PlayerAnimation` 的状态并在渲染循环驱动更新。

**本节来源**
- [PlayerAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/PlayerAnimation.kt)
- [SkinAnimations.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SkinAnimations.kt)
- [WalkingAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/WalkingAnimation.kt)
- [SwimAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SwimAnimation.kt)
- [FlyingAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/FlyingAnimation.kt)
- [HitAnimation.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/HitAnimation.kt)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

### 6) com.mio/download 的双管下载与并发修正
`DownloadManager` 是全局非阻塞下载注册中心：
- `Submit(title, task, executor)` 与重载版（支持 `installAction` / `cleanupAction`）把任务接入，递增 id，推入 `_tasks` 并通过 `StateFlow` 暴露给 UI。
- 首次有任务时，尝试以前台服务方式启动 `DownloadService`；失败则降级为仅持唤醒锁继续下载。
- 监听 `task.progressProperty()` 变更，刷新通知与聚合进度；`ChangeContent` 来自 `fclcore`。
- 对于“整合包待安装”模式：成功后置 `ready = true` 并保留在列表中，用户可 `install(info)` 执行安装动作、`discard(info)` 清理临时文件。
- `cancel(info)` 直接调用 `executor.cancel()`。

并发修正要点（注释中明确说明）：
- 在 `TaskListener.onStop` 中移除 listener 时，**不要立即 removeTaskListener**，因为 `AsyncTaskExecutor` 正在并发遍历 listener 列表（非线程安全 ArrayList），多任务取消时会触发 `ConcurrentModificationException`；由于 `onStop` 是任务链的最终回调，`executor` 随链结束被回收，无需手动移除。

```mermaid
sequenceDiagram
    participant Caller as "调用方"
    participant DM as "DownloadManager"
    participant Task as "Task<*> (fclcore)"
    participant Exec as "TaskExecutor"
    participant Svc as "DownloadService"
    participant Notif as "NotificationManager"
    Caller->>DM: submit(title, task, executor, ...)
    DM->>DM: _tasks.update{...} 加条
    DM->>DM: requestNotificationPermissionIfNeeded()
    alt 首个任务
        DM->>Svc: startForegroundService(...)
        DM->>Exec: addTaskListener(onStop)
    else 已有任务
        DM->>Exec: addTaskListener(onStop)
    end
    loop 进度变化
        Task-->>DM: progressProperty 变更
        DM->>Notif: refreshNotification()
    end
    Exec-->>DM: onStop(success)
    DM->>DM: ready / 移除 / releaseWakeLock / refreshNotification
```

**图示来源**
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

关于 `CacheRepository` 的并发修正：仓库实现位于 fclcore 层（`DefaultCacheRepository` 与 `com.tungsten.fcl.game.FCLCacheRepository`），其设计面向下载任务的并发去重与失败重试；`com.mio.download` 与之配合的方式是通过 `TaskExecutor` / `Task` 的组合链路将下载与安装串联，确保并发场景下通知与面板数据的一致性。

**本节来源**
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

### 7) 新代码层与 fclayer/fclcore 的解耦约定与迁移建议
- **不直接持有运行期对象**：`com.mio` 尽量以 `static/object` 管理器（`RendererManager`、`PluginManager`、`DownloadManager`）对外提供稳定接口，避免把 Activity/Fragment 生命周期耦合进核心逻辑。
- **通过 DataStore 交换配置**：所有用户可配置项集中在 `AppSettingsPreference`，新增领域请在 `AppSettingsPreference` 新增字段而非另建新文件。
- **插件通过 meta-data 与 JSON 注册**：禁止硬编码插件包名；新增渲染器/驱动应在插件 APK 中声明 `META_PLUGIN` / `META_PLUGIN_V2` / `META_NATIVE_PLUGIN`，由 `PluginManager` 自动发现。
- **渲染器/驱动选择统一通过 `RendererManager` / `DriverPlugin`**：不要在调用方重复实现查找与回退逻辑。
- **迁移建议**：
  1. 把分散在各处的布尔/字符串设置迁移至 `AppSettingsPreference`。
  2. 旧版分文件已自动迁移（`LegacySettingsMigration`），新增字段应保持向后兼容（`ignoreUnknownKeys=true`）。
  3. 渲染器 v2 配置逐步替代 v1 meta-data 字符串拼装，统一走 `RendererConfigV2`。
  4. 下载逻辑复用 `DownloadManager.submit`，不再自行拉起前台服务或处理通知权限。
  5. 插件相关逻辑统一走 `PluginManager.*`，不直接 `PackageManager.queryIntentActivities`。

[本节不涉及具体源码行号引用，为总体约定说明]

### 8) 常见问题排查

#### 8.1 插件未加载
- **现象**：渲染器/驱动列表中没有预期条目。
- **排查顺序**：
  1. 确认插件 APK 的 `<meta-data>` 是否包含 `META_PLUGIN`（`fclPlugin`）或 `META_NATIVE_PLUGIN`（`FCLNativePlugin`），或使用 `META_PLUGIN_V2` 指定 v2 JSON 资源 id。
  2. 若是 v2，检查 `configResId` 是否为 0（`Parser` 直接 return）。
  3. 检查插件是否被禁用：`PluginManager.setEnabled(context, packageName, false)` 会把包名写入 `pref.plugin.disabledPlugins`。
  4. 系统安装/卸载后进程缓存未失效 → 调用 `PluginManager.invalidate()` 然后进入插件管理页触发 `refreshAll`。
  5. 渲染器 v2 的 env 标题与选项依赖 meta-data 中的同名 string id 非 0，否则该项会被跳过。

**本节来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)

#### 8.2 数据写入失效
- **现象**：修改设置后立即重启，设置丢失。
- **原因与对策**：
  1. DataStore `writeTo` 切换到 `Dispatchers.IO`，若在 UI 线程直接断言磁盘可见性会有竞争，应等待 `updateData` 完成或使用 `first()`。
  2. 若旧 JSON 损坏导致 `SerializationException`，整体回退默认值 → 这是正常保护，需修复旧文件或重新配置。
  3. 旧版分文件迁移只在首次读写时发生（`shouldMigrate`），迁移后 `cleanUp` 删除残留；若迁移中途崩溃，残留文件会在下次 cleanUp 再次清理。

**本节来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

#### 8.3 皮肤动画不触发
- **现象**：进入游戏后角色没有动画。
- **排查顺序**：
  1. 确认 `AppSettingsPreference.skinAnimation.animationId` 是否与 `SkinAnimations` 中注册的任一动画 id 一致（默认 `"walking"`）。
  2. 确认 `solidLayerEnabled` / `upperBodySeparated` / `tapSoundEnabled` 的配置是否影响显示层（例如 solidLayer 关闭会导致实体层不可见）。
  3. 检查 `SkinAnimationSetting` 是否被正确读写（`readFrom` 异常保护不会静默覆盖其它字段）。
  4. 若使用 `hit` / `swim` / `fly` 等行为动画，需确认上层状态机确实切换了对应动画实例。

**本节来源**
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [SkinAnimations.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/skin/SkinAnimations.kt)

#### 8.4 下载通知消失或卡住
- **原因**：`DownloadService` 在任务为空时调用 `stopSelf()`；`onBind` 返回 `null`。通知权限在未授权时会降级为仅持唤醒锁。
- **对策**：确认至少一个任务仍在 `DownloadManager._tasks` 中；若被系统限制前台服务，日志会出现捕获异常分支。

**本节来源**
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [DownloadService.kt:1-26](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadService.kt#L1-L26)

## 依赖关系分析

```mermaid
graph LR
    RP["RendererPlugin"] --> RM["RendererManager"]
    RP --> PM["PluginManager"]
    DP["DriverPlugin"] --> PM
    NLP["NativeLibPlugin"] --> PM
    RM --> FCL["com.tungsten.fcl"]
    RM --> CORE["com.tungsten.fclcore"]
    DM["DownloadManager"] --> CORE
    DM --> SVC["DownloadService"]
    MC["ModChecker"] --> RM
    MC --> PM
    MC --> DL["Download (for links)"]
    DS["AppSettings/DataStore"] --> PM
    DS --> RP
    SK["SkinAnimations"] --> CORE
    TC["TouchController"] --> CORE
```

**图示来源**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)

## 性能考虑
- **插件扫描缓存**：`PluginManager` 使用包名缓存避免每次 `queryIntentActivities` 全量扫描；仅在 `invalidate` 或首次扫描时全量。
- **图标惰性加载**：`PluginApp.icon` 仅在管理页展示时解析 APK 图标，避免冷启动开销。
- **DataStore 串行写**：`AppSettingsSerializer.writeTo` 走 `Dispatchers.IO`，聚合写入减少碎片 IO。
- **通知更新节流**：`DownloadManager` 在 `onStop` 中通过 `Schedulers.androidUIThread().execute` 落盘 UI 更新，避免在主线程长时间阻塞；并用 `lastStartToast` 消抖防止 Toast 刷屏。
- **渲染器列表**：`RendererManager` 的 `init` 幂等保护，`refresh` 才重建列表，UI 重复访问列表时不会反复创建对象。

[本节为通用性能指导，不涉及具体源码行号]

## 故障排查指南
- 插件未加载 → 检查 meta-data 声明、禁用状态、缓存失效（见 8.1）。
- 数据写入失效 → 检查 JSON 可读性与 DataStore 迁移日志（见 8.2）。
- 皮肤动画不触发 → 核对 `animationId` 与 `SkinAnimationSetting`（见 8.3）。
- 下载通知异常 → 关注前台服务降级分支与通知权限（见 8.4）。
- `ModChecker` 抛错 → 查看对应 mod.id 分支提示文本（如物理库架构、FFmpeg 插件、Sodium/GL4ES 互斥等）。

**本节来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [AppSettings.kt:1-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/datastore/AppSettings.kt#L1-L193)
- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)

## 结论
`com.mio` 层是 FoldCraftLauncher 的可扩展适配面：通过 `PluginManager` + `AbstractPlugin` 的扫描与分发模型、`RendererPlugin` / `DriverPlugin` 的 meta-data/v2 注册契约、`RendererManager` 的集中管理，以及 `AppSettingsPreference` 的 DataStore 聚合，实现了低耦合、易扩展、可迁移的能力装配。下载侧借助 `DownloadManager` + 前台服务保活与 `TaskExecutor` 链路，兼顾后台稳定性与 UI 体验。遵循本章节的解耦约定，可在不侵入 fcllayer/fclcore 的前提下稳步演进新功能。

## 附录
- **插件类型枚举**：`PluginType.RENDERER / DRIVER / NATIVE_LIB / FFMPEG`
- **元数据常量**：`META_PLUGIN = "fclPlugin"`、`META_PLUGIN_V2 = "fclPlugin_V2"`、`META_NATIVE_PLUGIN = "FCLNativePlugin"`
- **下载通知 ID**：`NOTIFICATION_ID = 1301`，频道 `download_v2`（兼容旧频道 `download`）
- **内置 Renderer 常量**：`RENDERER_GL4ES`、`RENDERER_VGPU`、`RENDERER_ZINK`、`RENDERER_NGGL4ES`、`RENDERER_MOBILEGLUES`
- **默认驱动常量**：`DEFAULT_DRIVER_LIB = "libvulkan_freedreno.so"`、`GPU_ADRENO` / `GPU_MALI` / `GPU_ANY`

**本节来源**
- [PluginManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L200)
- [RendererManager.kt:1-136](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/manager/RendererManager.kt#L1-L136)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [DownloadManager.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/download/DownloadManager.kt#L1-L200)