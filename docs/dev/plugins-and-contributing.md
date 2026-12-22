---
title: "插件扩展、遗留改进与贡献指南"
sidebar_label: "插件扩展、遗留改进与贡献指南"
---

# 插件扩展、遗留改进与贡献指南

<cite>

**本文档引用的文件**   
- [PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt)
- [DriverPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt)
- [NativeLibPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt)
- [FFmpegPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt)
- [RendererConfigV2.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [checkstyle.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml)
- [check-codes.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/check-codes.yml)
- [build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [bug-report.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/bug-report.yml)
- [feature-request.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/feature-request.yml)
- [config.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/config.yml)
- [weblate.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/weblate.md)
- [06-fcl-ui.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md)
- [08-fcl-activity-game-setting.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/08-fcl-activity-game-setting.md)
- [09-com-mio.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/09-com-mio.md)
- [10-fclauncher-sdl.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/10-fclauncher-sdl.md)
- [01-fclcore-task-event-launch.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md)
- [02-fclcore-fakefx.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/02-fclcore-fakefx.md)
- [DownloadUI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java)
- [FCLMultiPageUI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcllibrary/component/ui/FCLMultiPageUI.java)
- [Logging.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/Logging.java)

</cite>

## 目录

1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排查](#故障排查)
9. [结论](#结论)

## 引言

本章节聚焦 Fold Craft Launcher 的扩展能力、历史包袱以及贡献流程，主要面向希望编写渲染器/驱动插件的开发者、准备提交代码的贡献者，以及维护仓库文档和翻译的人员。内容分为三块：

- **插件扩展指南**：说明如何编写 `RendererPlugin`、`DriverPlugin`、`NativeLibPlugin`，以及如何接入固定包名的 `FFmpegPlugin`；解释插件的发现机制、禁用持久化、启用状态切换和 `RendererConfigV2` 配置结构。
- **遗留问题与改进方向**：梳理 `fakefx` 中的高保留移植残留、`DownloadUI` 与 `FCLMultiPageUI` 两套 UI 栈并存带来的维护成本，同时记录并发读写敏感状态时的 `volatile` 与并发容器注意事项；指出 `docs/source-reading` 与 `AGENTS.md` 之间可能出现偏差的同步风险；梳理从 `ControlSys`、`JNI_Pipe` 到 `GameProc` 的控制链路中可优化的观察点。
- **贡献指南**：总结 Checkstyle 规则边界、Kotlin 与 Android Studio 默认格式的推荐约定、CI 检查项、PR 要求、分支策略，以及通过 Weblate 网页端提交本地化的完整流程。

本指南不重复实现细节，而是把扩展点、配置约定、检查项和常见问题归纳为便于执行的清单。

## 项目结构

插件相关实现集中在 `FCL/src/main/java/com/mio/plugin/` 包下，由 `PluginManager` 统一扫描已安装的 APK，并根据 `meta-data` 声明分发给各插件处理器。`rendererV2Json` 解析位于同包的 `RendererConfigV2.kt`，供 v2 渲染器配置使用。

```mermaid
graph TB
    PluginManager["插件管理器<br/>PluginManager"] --> RendererPlugin["渲染器插件<br/>RendererPlugin"]
    PluginManager --> DriverPlugin["驱动插件<br/>DriverPlugin"]
    PluginManager --> NativeLibPlugin["原生库插件<br/>NativeLibPlugin"]
    FFmpegPlugin["FFmpeg 插件探测<br/>FFmpegPlugin"] --> FFMPEG_PACKAGE["固定包名<br/>net.kdt.pojavlaunch.ffmpeg"]
    RendererPlugin --> ConfigV2["v2 配置模型<br/>RendererConfigV2"]
    NativeLibPlugin --> PATH_PLACEHOLDER["原生目录占位符<br/>{nativeLibraryDir}"]
    DriverPlugin --> GPU_ADRENO["GPU 家族门控<br/>adreno / mali / any"]
```

**图示来源**
- [PluginManager.kt:1-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L288)
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

插件管理器的设计思路是：**一次扫描所有带桌面入口的应用，按 `meta-data` 标记识别插件，并把结果交给具体插件类型处理**。该层只负责生命周期、缓存、禁用集合与列表重建，不负责渲染器路径或环境变量细节。因此新增插件类型时，需要同时更新扫描结果构造、类型集合判断以及刷新逻辑。

### 插件类型与发现规则

| 插件类型 | 标识位置 | 是否含 `meta-data` | 关键发现条件 |
|---|---|---:|---|
| 渲染器 | `META_PLUGIN` 或 `META_PLUGIN_V2` | 是 | `renderer` 字段或 JSON 配置资源 id 有效 |
| 驱动 | `META_PLUGIN` | 是 | `driver` 字段存在 |
| 原生库 | `META_NATIVE_PLUGIN` | 是 | 布尔开关开启且 `environment` 可解析 |
| FFmpeg | 固定包名 `net.kdt.pojavlaunch.ffmpeg` | 否 | 包已安装并包含主命令文件 |

**本节来源**
- [PluginManager.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L120)
- [PluginManager.kt:201-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L201-L288)

## 核心组件

插件体系围绕四个对象组成：

- **`PluginManager`**：全局扫描、禁用集合持久化、包名缓存、后台缓存校验与列表重建。
- **`RendererPlugin`**：承载渲染器条目，支持 v1 `meta-data` 与 v2 JSON 配置两种形态；负责把用户的环境变量偏好写入启动链。
- **`DriverPlugin`**：统一管理 Vulkan 驱动适配，内置 Turnip，并通过 GPU 家族门控选择自定义驱动。
- **`NativeLibPlugin`**：收集原生库插件，合并 JVM 环境参数，并对 `{nativeLibraryDir}` 做安全路径解析。
- **`FFmpegPlugin`**：独立于 meta-data 扫描，通过固定包名探测并创建标准命令符号链接。

`RendererConfigV2` 描述 v2 渲染器配置，包含显示名称、渲染器 id、GL/EGL 库路径、额外 `dlopen` 路径、可配置环境变量、兼容 Minecraft 版本区间，以及忽略未知字段的序列化配置。

**本节来源**
- [PluginManager.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L120)
- [RendererPlugin.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L120)
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

## 架构总览

下图展示插件从系统安装态到启动器可用列表的基本流程。

```mermaid
sequenceDiagram
    participant App as "启动器进程"
    participant PM as "PluginManager"
    participant PMgr as "PackageManager"
    participant RP as "RendererPlugin"
    participant DP as "DriverPlugin"
    participant NL as "NativeLibPlugin"

    App->>PM: 首次访问插件列表
    PM->>PM: 读取禁用集合与扫描缓存
    alt 缓存命中
        PM->>PMgr: 查询已知包名
    else 缓存失效
        PM->>PMgr: 全量扫描带桌面应用
        PM->>PM: 写回包名缓存
    end
    PM->>PMgr: 按 meta-data 判定插件类型
    PM->>RP: parse(app)
    PM->>DP: parse(app)
    PM->>NL: parse(app)
    PM->>PM: refreshPlugins()
    PM->>PMgr: 刷新 RendererManager、DriverPlugin、NativeLibPlugin
```

**图示来源**
- [PluginManager.kt:120-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L120-L220)

## 详细组件分析

### RendererPlugin：渲染器插件

`RendererPlugin` 同时承担三类职责：

1. 把已识别的渲染器注册成统一条目。
2. 在 v2 模式下加载插件资源中的 JSON 配置，构建环境元数据、标题映射和用户可选项。
3. 把用户当前环境变量偏好转换为最终启动环境变量。

v2 配置的加载路径是：先检测 `meta-data` 中是否存在 `META_PLUGIN_V2`；若存在则读取 `@string` 配置资源 id，用 `rendererV2Json` 解析为 `RendererConfigV2`，再对 `EnvV2` 中的标题键查取插件资源 id，建立标题映射，最后构建 `Renderer` 条目。v1 模式则由 `renderer`、`des`、`boatEnv`、`pojavEnv`、版本范围等字符串字段直接构造条目。

```mermaid
classDiagram
    class RendererPlugin {
        +List~Renderer~ rendererList
        +onInit(context)
        +parse(app)
        -parseV1(app, metaData)
        -parseV2(app, metaData)
        -buildV2Renderer(packageName, entry)
    }
    class EnvSpec {
        +String key
        +EnvType type
        +String title
        +List~String~ options
        +Boolean enabled
        +String value
    }
    class OrderedSpec {
        +List~OrderedOption~ options
        +List~String~ defaultOrder
        +String inheritFrom
        +String nativeValue
    }
    class RendererConfigV2 {
        +String displayName
        +String rendererId
        +String rendererGLPath
        +String rendererEGLPath
        +List~String~ dlopenLibPaths
        +List~EnvV2~ env
    }
    RendererPlugin --> OrderedSpec : "ordered 配置"
    RendererPlugin --> EnvSpec : "对话框规格"
    RendererPlugin --> RendererConfigV2 : "v2 配置源"
```

**图示来源**
- [RendererPlugin.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L120)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

#### 编写 RendererPlugin 的实现步骤

1. **新建独立的 Android APK 模块**，在 Application 或 Activity 上提供桌面入口，否则 `PluginManager.fullScan` 不会识别为插件。
2. **声明插件类型**：
   - v1：设置 `fclPlugin=true`，并提供 `renderer`、`des`、`boatEnv`、`pojavEnv`、`minMCVer`、`maxMCVer`。
   - v2：提供 `fclPlugin_V2` 指向 JSON 配置资源 id。v2 优先，若新旧同时声明，只会走 v2 分支。
3. **准备 v2 配置**：在 `res/values/` 中添加 `strings.xml`，定义 `@string/config`，字段必须与 `RendererConfigV2` 的 `@SerialName` 一致。若环境变量需要本地化标题，还需在同 APK 资源中添加与 `title.key` 对应的字符串资源。
4. **组织 lib 布局**：把 GL 库、EGL 库放入插件 APK 的 `nativeLibraryDir`；v2 模式下渲染器路径会被替换为该目录前缀。
5. **声明可变环境变量**：
   - `NormalEnv`：仅透传。
   - `SelectableEnv`：提供候选值，可选 `check` 作为启用开关。
   - `CustomizableEnv`：让用户自由输入。
   - `ToggleableEnv`：提供固定键值和开关。
   - `OrderedSpec`：用于表达后端偏好序；`options` 去重、`defaultOrder` 必须覆盖全部候选，继承时必须提供 `nativeValue`。
6. **导出静态列表**：通过 `RendererPlugin.rendererList` 获取渲染器条目；`items` 内部由 `AbstractPlugin` 维护，无需自行管理。

#### v2 配置项结构

| 配置项 | 类型 | 用途 | 注意 |
|---|---|---|---|
| `displayName` | `String` | 显示名称与渲染器 id | 两者可相同 |
| `rendererId` | `String` | 渲染器唯一标识 |
| `rendererGLPath` | `String` | GL 库路径，v2 中自动拼接插件 native 目录 |
| `rendererEGLPath` | `String` | EGL 库路径 |
| `dlopenLibPaths` | `List<String>` | 额外动态加载库 |
| `env` | `List<EnvV2>` | 环境变量声明 |
| `minMCVer` | `String?` | 最低支持游戏版本 |
| `maxMCVer` | `String?` | 最高支持游戏版本 |

#### 环境变量类型行为

| 类型 | 是否可改 | 默认启用语义 | 典型用法 |
|---|---:|---|---|
| `NormalEnv` | 否 | 始终生效 | 透传固定环境 |
| `SelectableEnv` | 是 | `check` 为 `null` 时始终启用 | 多后端候选 |
| `CustomizableEnv` | 是 | 值为空则不启用 | 自由参数 |
| `ToggleableEnv` | 是 | `toggle` 决定默认状态 | 开关联参 |
| ordered | 是 | `defaultOrder` 为初始偏好 | 多后端优先级 |

**本节来源**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

### DriverPlugin：驱动插件

`DriverPlugin` 暴露一个当前选中驱动和完整驱动列表。启动后会把内置 Turnip 加入列表，并设为默认选中；插件可通过 `meta-data` 追加驱动条目。`gpu` 字段支持 `adreno`、`mali`、`any`，用于控制后续 linkerhook 的驱动加载分支。

| 配置项 | 是否必填 | 默认值 | 说明 |
|---|---:|---|---|
| `driver` | 是 | 无 | 驱动显示名称 |
| `driver_lib` | 否 | `libvulkan_freedreno.so` | 实际 .so 文件名 |
| `driver_gpu` | 否 | `adreno` | GPU 家族匹配门控 |

**本节来源**
- [DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)

### NativeLibPlugin：原生库插件

`NativeLibPlugin` 收集 `FCLNativePlugin=true` 的 APK，生成 `path` 和 `envMap`。它对外暴露两个主要能力：

- `pluginList`：未禁用的原生库插件列表。
- `getJVMEnv()`：合并所有插件的 `envMap`，供游戏 JVM 启动使用。
- `getPaths(split)`：把所有 `path` 以指定分隔符合并，通常用于 `LD_LIBRARY_PATH` 类场景。

`environment` 使用空格分隔的 `key=value` 形式，并允许值以 `{nativeLibraryDir}` 开头。解析时会把占位符替换为插件 APK 的实际 native 目录，并用 `normalize().toAbsolutePath()` 做路径穿越防护；越出基础目录的结果会被拒绝。

```mermaid
flowchart TD
    Start(["解析 environment"]) --> ReadEntry["按空格拆分键值对"]
    ReadEntry --> SplitKey["分割 first=键、rest=值"]
    SplitKey --> CheckPlaceholder{"值是否以 {nativeLibraryDir} 开头"}
    CheckPlaceholder -->|否| PutMap["写入 Map"]
    CheckPlaceholder -->|是| IsExact{"是否等于完整占位符"}
    IsExact -->|是| UseNativeDir["直接使用 nativeLibraryDir"]
    IsExact -->|否| Resolve["baseDir.resolve(input).normalize()"]
    Resolve --> SafeCheck{"结果是否在 baseDir 内"}
    SafeCheck -->|是| UseResolved["使用绝对路径"]
    SafeCheck -->|否| Skip["返回 null，阻止穿越"]
    UseNativeDir --> PutMap
    UseResolved --> PutMap
    PutMap --> Next{"还有更多条目"}
    Next -->|是| ReadEntry
    Next -->|否| End(["返回环境 Map"])
```

**图示来源**
- [NativeLibPlugin.kt:60-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L60-L114)

**本节来源**
- [NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)

### FFmpegPlugin：固定包名插件

`FFmpegPlugin` 不走 meta-data 扫描，而是使用固定包名 `net.kdt.pojavlaunch.ffmpeg`。调用 `discover(context)` 后：

1. 重置全局状态。
2. 若插件被禁用或未安装，清理状态和旧链接。
3. 通过 `PackageInfo` 取出 `nativeLibraryDir`。
4. 检查 `libffmpeg.so` 是否存在。
5. 若存在，创建 `ffmpeg`、`ffprobe` 到 `FCLPath.FFMPEG_BIN_DIR` 的符号链接，并设置进程级 `FFMPEG_PATH`。
6. 主命令链接失败时整体视为不可用；单个子命令失败只跳过该项。

| 状态字段 | 含义 | 插件不可用时 |
|---|---|---|
| `isAvailable` | 插件可用 | `false` |
| `libraryPath` | 插件 native 目录 | `null` |
| `binPath` | 命令目录 | `null` |

**本节来源**
- [FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)

### 插件注册与自定义发现方式

项目中没有公开的“注册 API”。插件只能采用以下两种方式之一：

1. **APK 部署到设备或模拟机**：确保有 `<intent-filter>` 中的桌面入口；Gradle/AAPT 会把 `meta-data` 合入 APK 的 `ApplicationInfo.metaData`。
2. **固定包名插件**：仅 `FFmpegPlugin` 使用此方式，包名不能改。

项目内发现自定义插件的典型调用顺序是：

1. 首次访问 `allApps` 或 `enabledApps`。
2. `scannedApps` getter 触发 `scan(context)`。
3. 读取或全量扫描包名列表。
4. 按 `meta-data` 构建 `PluginApp`，填入 `types`。
5. 各插件对象的 `parse(app)` 完成各自解析。
6. `refreshPlugins` 通知 `RendererManager`、`DriverPlugin`、`NativeLibPlugin` 重建视图数据。

如果需要在其他线程刷新，应调用 `refreshAll(context)`；如果外部卸载或安装发生在系统侧，应先调用 `invalidate()`，再重新访问插件列表。

**本节来源**
- [PluginManager.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L60-L160)
- [PluginManager.kt:201-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L201-L288)

## 依赖关系分析

```mermaid
graph LR
    PluginManager["PluginManager"] --> AbstractPlugin["AbstractPlugin 抽象基类"]
    PluginManager --> RendererPlugin
    PluginManager --> DriverPlugin
    PluginManager --> NativeLibPlugin
    RendererPlugin --> RendererConfigV2
    RendererPlugin --> RendererManager
    RendererPlugin --> DataStore
    DriverPlugin --> GPU_FAMILY["GPU 家族常量"]
    NativeLibPlugin --> PathValidator["路径穿越防护"]
    FFmpegPlugin --> PackageInfo["Android PackageManager"]
    FFmpegPlugin --> FsLinks["符号链接与系统环境变量"]
```

**图示来源**
- [PluginManager.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L120)
- [RendererPlugin.kt:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L120)
- [FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)

### 扫描与刷新时序

```mermaid
sequenceDiagram
    participant UI as "插件管理页"
    participant PM as "PluginManager"
    participant PMgr as "PackageManager"
    participant Plugins as "各插件处理器"

    UI->>PM: invalidate()
    PM->>PM: 清 isScanInit、skipCacheOnce
    UI->>PM: allApps()
    PM->>PM: scan(context)
    PM->>PMgr: 查询包名
    PM->>PM: buildApp() 组装 types
    PM->>Plugins: parse(app)
    PM->>PM: refreshPlugins()
    PM->>Plugins: RendererManager、DriverPlugin、NativeLibPlugin 刷新
```

**图示来源**
- [PluginManager.kt:90-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L90-L170)

## 性能考虑

插件扫描涉及 `PackageManager` 查询、资源读取、JSON 解析和 I/O，因此设计中有若干性能保护：

- 包名按 SharedPreferences 缓存，避免每次都全机遍历。
- 图标使用 `LazyThreadSafetyMode.NONE` 懒加载，仅在管理页需要时读取。
- 禁用集合只在第一次访问时同步加载小文件。
- 后台 `scheduleCacheVerify` 延迟两秒，区分已安装包变化后才写缓存并重建列表。
- `RendererPlugin` 在 `onInit` 时才从 DataStore 恢复环境变量偏好。
- `FFmpegPlugin.createLinks` 逐个链接尝试失败，但只跳过单项，不影响其余命令。

需要注意的是 `refreshAll`、`invalidate`、`allApps`、`enabledApps` 都加了 `synchronized`，而扫描过程中的 `scannedApps` 修改仍受锁保护。若在高频 UI 回调中反复调用 `setDisabled`，会不断触发 DataStore 写入；建议把频繁开关合并后再持久化。

**本节来源**
- [PluginManager.kt:30-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L30-L170)
- [FFmpegPlugin.kt:70-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L70-L122)

## 故障排查

### 插件安装后不出现

1. 确认包中包含桌面入口。
2. 确认非系统应用（除非是 FFmpeg 固定包名）。
3. 确认 `meta-data` 中使用了正确的开关。
4. 打开插件管理页或调用 `refreshAll`，让 `invalidate` 触发布局缓存失效。
5. 检查包名缓存是否损坏；日志中若有 JSON 反序列化异常，会退化为全量扫描。

### FFmpeg 插件提示不可用

`isAvailable == false` 可能来自以下任一环节：

- 插件被禁用。
- 包未安装。
- `applicationInfo` 为空。
- `nativeLibraryDir` 为空。
- `libffmpeg.so` 不存在。
- 命令目录创建失败。
- 主命令符号链接创建失败。

排查时可观察 `libraryPath` 与 `binPath` 是否为空，以及 `FFMPEG_PATH` 是否已被 unset 或设置成功。

### 原生库插件路径穿透被拒绝

`safePath` 要求解析后的绝对路径必须是 `baseDir` 的子路径。如果 `environment` 的值写成超出 native 目录的形式，解析结果为 `null` 并被跳过。此时应改为相对插件目录的有效路径，或使用 `{nativeLibraryDir}` 完整替换。

### RendererConfigV2 解析失败

- 配置资源 id 为 0 时被跳过。
- `OrderedSpec.options` 不能为空或包含重复项。
- `defaultOrder` 必须与候选值完全对应。
- 继承父条目时必须提供 `nativeValue`。
- 未知字段会被忽略；字段名大小写必须与 `@SerialName` 一致。

**本节来源**
- [PluginManager.kt:120-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L120-L288)
- [FFmpegPlugin.kt:40-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L40-L122)
- [NativeLibPlugin.kt:70-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L70-L114)
- [RendererConfigV2.kt:60-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L60-L105)

## 遗留问题与改进方向

### fakefx 残留死代码清理计划

`fakefx` 是 OpenJFX 数据层的机械重命名移植，包含 beans、binding、collections、event、JavaBean 适配链及 util/converter。实际被 FCL 使用的主要是 `Simple*Property`、`ObservableList`、`FXCollections`、`Bindings`、Listener 及 `StringConverter` 这一窄接口。

建议清理优先级：

1. **优先标注而非立即删除**：对确认零外部 import 的整包添加 `@Deprecated` 与迁移说明。
2. **先删明确死岛**：例如无外部 import 的 event 子包、仅包内互引的 JavaBean 适配链、converter 子包。
3. **保留基础设施**：`ListChangeBuilder`、`ChangeHelper`、`ElementObserver`、`MappingChange` 及各 `ListenerHelper` 属于被集合包装类内部依赖的基础设施，不应当作死代码删除。
4. **先改使用方再接口**：`setting/VersionSetting` 等已改用普通字段加监听回调；迁移时需保证 `FakeFX` 属性不再被其它模块间接引用。
5. **删除前验证编译与运行时**：由于 `ignoreUnknownKeys=true` 的配置类较宽容，仅靠运行期不一定能发现废弃 API 的使用情况，应以编译期断言优先。

### DownloadUI 与 FCLMultiPageUI 双栈统一建议

现有 UI 体系中，`UIManager` 用 `ViewPager2` 驱动多个 `FCLCommonUI`，而 `FCLMultiPageUI` 提供分页、临时页栈和返回判断。另一个重要的下载页面 `DownloadUI` 自建三层内容与临时页栈，并不复用 `FCLMultiPageUI` 的标准分页协议。这带来三个实际问题：

- 临时页栈语义分散，`showTempPage/dismissCurrentTempPage/dismissAllTempPages` 与 `DownloadUI` 的 overlay 叠加在同一 Activity 内。
- 切换 tab 时需要手动处理 `dismissAllTempPages()`、可见性切换与 `switchType`。
- 多处跨 UI 跳转通过显式 page id 硬编码，包括 `LocalModListAdapter`、`ResourcePackListPage`、`ShaderPackListPage`、`FavoritePage` 等。

建议演进路线：

1. **先冻结 page id 与 tab id 常量**，避免统一重构期间引入错切。
2. **将 `DownloadUI` 的临时页栈封装为可测试的栈服务**，把 `Overlay`、淡入淡出和下滑返回收拢为一个公共行为。
3. **把跨 UI 跳转参数由原始 int 改为 data class**，至少包含目标 page id、筛选条件与上下文 profile。
4. **逐步让 `DownloadUI` 复用 `FCLMultiPageUI` 的生命周期语义**，而不是继续复制 `setupPages/showTempPage/dismissAllTempPages` 模式。
5. **最终统一入口**：由 `UIManager` 或新的 `NavigationService` 分发，禁止各 UI 直接持有 `Activity` 与 page id 常量进行深耦合跳转。

### 并发安全注意事项

插件和 UI 中存在几处需要特别注意的并发语义：

| 场景 | 现状风险 | 建议 |
|---|---|---|
| 插件扫描缓存标志 | `verifyScheduled`、`skipCacheOnce`、`disabledLoaded` 使用 `@Volatile` | 保持 volatile，但不要只依赖 visibility 解决竞态；修改逻辑应与 `synchronized` 或协程锁配合 |
| 禁用集合 | 内存使用 `MutableStateFlow`，持久化异步写入 | 写入后立即更新内存，持久化失败也不应回滚界面 |
| 扫描结果 | `scannedApps` 的 add/clear/getAll 加 `@Synchronized` | 列表快照应在读取时用 `toList()` |
| 环境变量偏好 | v2 条目在初始化时构建 | 不要在解析过程中直接共享中间 map |
| FFmpeg 状态 | `isAvailable`、`libraryPath`、`binPath` 为 `var` | 状态重置与创建链接需串行执行，避免并行 discover 互相覆盖 |
| 插件管理页列表 | 回收时移除 view、切换 tab 时重建 adapter | 网络请求需在 detach 时取消，避免 View holder 过期后仍然回调 |
| RecyclerView 绑定 | `LocalModListAdapter` 在 attach 时发起远程查询并防抖 | 解绑后立即取消 Job，防止内存泄漏 |
| 下载搜索状态 | `DownloadSearchViewModel.State` 保存在 ViewModelStore | 避免 Activity recreate 导致 state 丢失 |

关于 `ConcurrentHashMap`：项目本身并未在插件包中使用该类型，但若在新增代码中引入，应避免在其上进行“检查然后计算”型复合操作；复杂动作应放在 `compute`、`computeIfAbsent` 或事务式回调中。此外，`HashMap` 的迭代不支持修改，循环内增删必须显式迭代副本或使用 `removeIf`。

**本节来源**
- [PluginManager.kt:30-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L30-L120)
- [FFmpegPlugin.kt:30-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L30-L122)
- [06-fcl-ui.md:1-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L96)

### ControlSys → JNI_Pipe → GameProc 的潜在优化点

从源码阅读文档可以看出，控制层由 `ControlSys` 经 `JNI_Pipe` 传递到游戏进程 `GameProc`。这类桥接链路常见的问题包括：

1. **消息队列无背压**：如果上游产生速度快于 JNI 发送速度，缓冲区可能增长。应限制队列容量或暂停上游采集。
2. **序列化格式不稳定**：JNI 两侧字段名变化会导致崩溃或静默丢帧。建议在协议变更时增加版本号或 schema 校验。
3. **错误传播不足**：单侧关闭时应通知双向管道，否则可能出现另一端无限等待。
4. **热重载时机**：控制器布局变更应由上层事件驱动，而不是每帧重新解析。
5. **日志对齐**：`ControlSys` 与 JNI 两侧的日志需要按 session id 或控制会话 id 关联，方便排查按键漂移、连发和丢键。
6. **JNI 阻塞风险**：避免在 JNI 回调里执行长时间 IO 或主线程等待；应派发回 Kotlin/Java 协程或 Handler。
7. **线程亲和性**：游戏渲染线程、输入采集线程和 Java 业务线程的调用边界要清晰，避免在非 Java 线程直接持有 UI 引用。

这些点适合以增量修复的方式进行：先加边界检查与日志，再加序列号校验，最后才考虑队列与调度策略改造。

**本节来源**
- [01-fclcore-task-event-launch.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md)
- [07-fcl-control.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/07-fcl-control.md)
- [Logging.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/Logging.java)

## 贡献指南

### 代码规范

Checkstyle 使用 `config/checkstyle/checkstyle.xml`，并通过 Gradle 的 checkstyle 插件集成。规则集的设计原则如下：

- 以 HMCL 上游规则集为基础，不做行长约束、不强制 javadoc、不禁星号导入。
- 只保留存量代码已满足的检查。
- 移植或第三方代码不参与检查，包括 lwjgl、libsdl 和 fakefx。
- 新代码仍建议使用 Android Studio 默认格式化风格。

当前规则覆盖的关键内容包括：制表符、properties 重复键、文件长度上限、缺少 `@deprecated` 的 javadoc、缺少 `@Override`、包注解位置、空 catch 异常变量名、花括号位置、数组类型写法、异常不可变、长整数字面量、多余修饰符、返回值简化、字符串比较、顶层类数量、抛出方法数、OuterTypeFilename、switch default 位置、空语句、equals/hashCode、finalize、switch fall-through、非法实例化、参数数量、泛型空白、冗余导入和非法导入。

**建议实践：**

- 使用 Android Studio 的 `Ctrl+Alt+L` 统一格式化。
- 缩进 4 空格。
- 左花括号同行，K&R 风格。
- `} else {` 与 `} catch {` 保持一行。
- 字符串比较不要使用 `==`。
- 本地大小写转换应传入 `Locale`。
- 超过 2000 行的大文件应按功能拆出工具类。

**本节来源**
- [checkstyle.xml:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml#L1-L105)
- [build.gradle.kts:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L40)

### Kotlin 格式

仓库没有单独的 ktlint 或 spotless 配置，因此 Kotlin 代码应保持与 IDE 默认格式化一致，并避免与 Java Checkstyle 规则产生混合风格冲突。新增 Kotlin 文件时请遵守：

- 使用 Kotlin 官方推荐的驼峰和下划线命名。
- 使用 sealed class/interface 表示枚举式数据结构，如 `EnvV2`。
- 尽量使用 data class 保存纯数据。
- 避免在主构造函数中做副作用；I/O 放到初始化函数或工厂方法。
- 协程回调应携带明确的 scope，并在销毁时释放。

### 提交规范与 PR 流程

仓库启用了结构化 Issue 模板，并关闭了空白 issue：

| 模板 | 用途 | 主要要求 |
|---|---|---|
| Bug Report | 报告 bug | 填写启动器版本、设备信息、Java 版本、渲染器、游戏版本、模组信息和日志 |
| Feature Request | 提出新功能 | 写明需求、原因和可选方案 |
| config | 禁止空白 issue | 未选择模板无法提交 |

建议 PR 流程：

1. 先创建或引用 Issue。
2. 在个人 fork 上创建功能分支。
3. 提交前应能在本机执行代码检查。
4. CI 应通过 Build 与 Check Codes。
5. PR 描述应包含影响范围、测试方式和回滚策略。
6. 文档改动应同步 `docs/source-reading` 和相关 README。
7. 大改动应拆成逻辑独立的 PR。

**本节来源**
- [bug-report.yml:1-131](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/bug-report.yml#L1-L131)
- [feature-request.yml:1-45](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/feature-request.yml#L1-L45)
- [config.yml:1-1](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/ISSUE_TEMPLATE/config.yml#L1-L1)

### CI 检查

仓库的 CI 主要由两个工作流构成：

**Build 工作流**

- 在多架构矩阵 `all`、`arm`、`arm64`、`x86`、`x86_64` 上构建。
- 团队分支上使用 release 签名构建；外部 fork 和 PR 使用 debug 构建。
- 上传每个架构的 apk 工件。
- 忽略 `.github/workflows`、`.md` 和 `version_map.json` 的代码变更触发。

**Check Codes 工作流**

- 监控 `*.java` 与 `*.kt`。
- 在 JDK 17 上执行 checkstyle。
- PR 失败时生成 reviewdog 报告并上传 artifact。

这意味着提交 Java 修改后，即使构建成功，也可能因为 style 检查失败而无法合入。

**本节来源**
- [build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [check-codes.yml:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/check-codes.yml#L1-L54)

### 分支策略

Weblate 的工作流要求翻译提交推送到 `weblate` 分支，并由维护者人工合并到 `main`，且必须使用 merge commit，不能使用 squash。因此建议采用：

- `main`：主线稳定分支，开启分支保护并要求 PR 审核。
- `weblate`：Weblate 推送翻译后的待审分支。
- 临时功能分支：`feature/<name>`、`fix/<name>`、`refactor/<name>`，提交后立即合并并删除。
- 大重构分支：提前说明影响范围，分批提交，避免长期偏离主线。

### Weblate 本地化贡献流程

我们不需要安装任何翻译工具即可贡献翻译：

1. 在 Weblate 网站注册账号。
2. 打开 `Fold Craft Launcher` 项目页面。
3. 选择语言，点击“翻译”。
4. 直接编辑 `values-*/strings.xml` 对应的词条。
5. 提交后，Weblate 会自动推送到 `weblate` 分支并创建 PR。
6. 维护者在 GitHub 上审核并通过 merge commit 合并。

重要约束：

- Component 的文件掩码是 `FCL/src/main/res/values-*/strings.xml`。
- 源语言为 English。
- 新语言目录请使用 `pt-rBR` 风格的 Android 语言代码。
- 带有 `translatable="false"` 的字符串只读，不参与翻译。
- Android 内置 format 占位符校验 `%s`、`%1$s` 等，无需额外工具检查。
- 不要直接手工推送语言文件到 `main`，应与 Weblate 同步。

徽章链接中的 project slug 必须为 `foldcraftlauncher`，component slug 为 `fcl`。

**本节来源**
- [weblate.md:1-65](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/weblate.md#L1-L65)

### 致谢与相关项目参考

本项目参考并集成了若干上游能力，包括但不限于 HMCL、ZalithLauncher 的 RendererPlugin-v2 序列化约定、LWJGL、SDL 相关移植和 Weblate 托管翻译平台。感谢：

- 所有提交过代码的贡献者。
- 通过 Weblate 贡献多语种翻译的用户。
- 提供渲染器、驱动与 FFmpeg 插件的插件作者。
- 反馈问题、附带日志并协助复现的用户。

相关项目参考位置可参见仓库根部的 README、英文 README、俄语 README 以及 `docs/source-reading` 各篇。

## 常见问题

### Q1：我应该开发 v1 还是 v2 渲染器插件？

优先选择 v2。v2 通过 `@string/config` 提供结构化 `RendererConfigV2`，支持更丰富的环境变量、本地化标题和 `OrderedSpec` 偏好序。v1 通过 meta-data 字符串字段，灵活性较低，但仍受支持。

### Q2：插件 APK 可以只提供一个渲染器吗？

可以。每个 `meta-data` 声明对应一个插件 APK；同一个 APK 也可以同时声明渲染器、驱动、原生库等多种类型，但 FFmpeg 例外，其类型由固定包名决定。

### Q3：环境变量改了但没有生效怎么办？

首先检查 `envPrefs` 是否正确写入 DataStore；其次确认 `EnvType` 与 UI 控件类型一致；最后检查 v1/v2 解析分支是否选择了预期的渲染器条目。注意 v2 优先，旧 v1 声明在同时存在时不会被再次使用。

### Q4：为什么新增了 FFmpeg 插件但游戏仍然找不到命令？

确认 `libffmpeg.so` 存在于插件 native 目录；确认 `FCLPath.FFMPEG_BIN_DIR` 可写；确认 `ffmpeg` 链接成功；确认 `FFMPEG_PATH` 未被意外清除。单个命令链接失败不会中断其余命令，但主命令失败会让整个插件被视为不可用。

### Q5：为什么插件被禁用后缓存不刷新？

`PluginManager` 会在内存中维护禁用集合，但 APK 安装/卸载的系统事件不会自动同步。请先调用 `invalidate()`，再重新进入插件管理页，或直接调用 `refreshAll`。

### Q6：Checkstyle 报了很多我不关心的警告，要不要修？

如果警告来自 lwjgl、libsdl 或 fakefx 目录下的移植代码，Checkstyle 已经排除这些路径。如果警告来自启动器自有 Java 代码，应按 Checkstyle 配置文件逐条修复；确实无法立即修复的，可在注释中加入 `//CHECKSTYLE:OFF ... //CHECKSTYLE:ON` 局部屏蔽，但不要滥用。

### Q7：翻译文件被我手工改坏了怎么办？

应恢复 `main` 上的原始 strings 文件，再由 Weblate 重新推送。直接在 `main` 推送手工语言文件会与 Weblate 推送产生 Git 冲突。

### Q8：如何测试 UI 双栈统一是否破坏现有功能？

重点验证：

1. `DownloadUI` 各 tab 仍能正确 `switchType`。
2. 临时页栈在返回和切换 tab 时能正确清除。
3. 跨 UI 跳转使用统一参数而非散落整数常量。
4. `LocalModListAdapter`、`ResourcePackListPage`、`ShaderPackListPage`、`FavoritePage` 的跳转参数一致。
5. 原有 `FCLMultiPageUI` 的 `showTempPage/dismissAllTempPages` 调用不受影响。

**本节来源**
- [RendererPlugin.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L200)
- [FFmpegPlugin.kt:40-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L40-L122)
- [PluginManager.kt:60-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L60-L170)
- [checkstyle.xml:10-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml#L10-L30)
- [06-fcl-ui.md:40-96](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L40-L96)

## 结论

插件体系把系统安装态、meta-data、资源配置和数据模型分离得比较清晰：`PluginManager` 负责发现与状态，`RendererPlugin`、`DriverPlugin`、`NativeLibPlugin`、`FFmpegPlugin` 各自负责自身语义，`RendererConfigV2` 提供稳定的 v2 配置契约。这种分层使新增插件类型的成本可控，但也要求开发者遵守既有的发现约定、禁用持久化和刷新时序。

遗留改进方面，`fakefx` 的高保真移植仍有大量零外部引用代码，可按死代码清单分阶段清理；`DownloadUI` 与 `FCLMultiPageUI` 的双栈应逐步统一，以减少临时页栈、page id 和跳转参数的散布；并发敏感状态应保持 volatile 与列表快照的组合策略，并在使用并发容器时避免复合检查算；控制链路的 JNI 桥接应先从日志、编号和错误传播开始加固。

贡献流程目前已有 Checkstyle、多架构 Build、Weblate 和本地化指导。建议贡献者以小步提交、先测试再提交 PR、保持文档与代码同步，并遵循 merge commit 的翻译合并规则。这样可以在不牺牲稳定性的前提下，持续增强 Fold Craft Launcher 的可扩展性与多语言体验。