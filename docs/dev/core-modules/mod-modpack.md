---
title: "模组与整合包系统（fclcore/mod）"
sidebar_label: "模组与整合包系统（fclcore/mod）"
---

# 模组与整合包系统（fclcore/mod）

<cite>

**本文引用的文件**   
- [ModManager.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java)
- [LocalModFile.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java)
- [ModLoaderType.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java)
- [ModChecker.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt)
- [Lwjgl3ifyPatcher.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java)
- [ModrinthInstallTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java)
- [ForgeNewModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/ForgeNewModMetadata.kt)
- [ForgeOldModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/ForgeOldModMetadata.kt)
- [FabricModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/FabricModMetadata.kt)
- [QuiltModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/QuiltModMetadata.kt)
- [LiteModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/LiteModMetadata.kt)
- [05-fclcore-game-mod.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md)

</cite>

## 目录

1. [引言](#引言)
2. [项目结构与模块边界](#项目结构与模块边界)
3. [模组数据模型与区分依据](#模组数据模型与区分依据)
4. [模组扫描流程 ScanMods](#模组扫描流程-scanmods)
5. [ModChecker 校验流程](#modchecker-校验流程)
6. [lwjgl3ify 补丁的生成过程与触发条件](#lwjgl3ify-补丁的生成过程与触发条件)
7. [整合包安装流程](#整合包安装流程)
8. [Mod 清单格式与元数据字段参考](#mod-清单格式与元数据字段参考)
9. [依赖关系分析](#依赖关系分析)
10. [性能考虑](#性能考虑)
11. [常见排查指南](#常见排查指南)
12. [结论](#结论)

## 引言

FoldCraftLauncher 的 `fclcore/mod` 子系统负责三类核心能力：读取游戏实例中的模组、识别模组属于哪种加载器、对模组进行运行前校验，以及解析 CurseForge / Modrinth / MultiMC / MCBBS 等整合包并生成运行实例。本章节聚焦以下主题：

- 模组数据模型及其加载器区分方式。
- 模组扫描与元数据解析的流程边界。
- ModChecker 的运行期校验。
- lwjgl3ify 如何在不落盘的前提下改造内存版本。
- Modrinth 与 Curise 类整合包的解析、覆盖策略、以及旧配置读取的历史问题。
- 常见问题的排查思路。

为降低理解门槛，文档从“用户可见的模组列表”出发，再下推到 JSON 解析、枚举类型、异常分类和任务执行链，最后给出面向故障定位的流程图。

## 项目结构与模块边界

`mod` 子包采用按职责划分但保留历史 Java/Kotlin 混编的组织方式：

| 路径 | 职责 |
|---|---|
| `com.tungsten.fclcore.mod` | 模组生命周期：扫描、启用禁用、本地模组索引、整合包骨架。 |
| `com.tungsten.fclcore.mod.modinfo` | 各加载器的模组清单解析器。 |
| `com.tungsten.fclcore.mod.curse` | CurseForge 整合包与远端仓库。 |
| `com.tungsten.fclcore.mod.modrinth` | Modrinth 整合包、安装任务与完成阶段。 |
| `com.tungsten.fclcore.mod.mcbbs` | MCBBS 整合包支持。 |
| `com.tungsten.fclcore.mod.multimc` | MultiMC 实例与补丁支持。 |
| `com.tungsten.fclcore.mod.server` | 服务端整合包安装与导出。 |
| `com.mio.minecraft` | 启动前模组检查逻辑，属于上层 FCL 而非纯 core。 |

```mermaid
graph TB
    ModManager["ModManager<br/>模组扫描与管理"] --> LocalModFile["LocalModFile<br/>启用状态与单模组视图"]
    ModManager --> ModLoaderType["ModLoaderType<br/>加载器枚举"]
    ModManager --> ForgeNew["ForgeNewModMetadata<br/>META-INF/mods.toml"]
    ModManager --> ForgeOld["ForgeOldModMetadata<br/>mcmod.info"]
    ModManager --> Fabric["FabricModMetadata"]
    ModManager --> Quilt["QuiltModMetadata"]
    ModManager --> Lite["LiteModMetadata"]
    Lwjgl3ifyPatcher["Lwjgl3ifyPatcher<br/>内存版补丁"] --> LocalModFile
    ModChecker["ModChecker<br/>运行前校验"] --> LocalModFile
    ModrinthInstallTask["ModrinthInstallTask<br/>整合包安装任务"] --> ModpackConfiguration["ModpackConfiguration"]
```

**图表来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [LocalModFile.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L200)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)
- [Lwjgl3ifyPatcher.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L120)
- [ModChecker.kt:1-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L60)
- [ModrinthInstallTask.java:1-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L90)

**本节来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [LocalModFile.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L200)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## 模组数据模型与区分依据

### 核心对象

| 类型 | 角色 | 关键属性或行为 |
|---|---|---|
| `LocalMod` | 同一 modid 下的多文件聚合 | 保存 `modId`、`modLoaderType`、所有文件及历史文件集合。 |
| `LocalModFile` | 某个具体模组文件的运行时封装 | 文件路径、名称、描述、作者、版本、兼容 Minecraft 版本、是否启用、更新信息查询入口。 |
| `ModLoaderType` | 模组加载器类型 | `UNKNOWN`、`FORGE`、`NEO_FORGED`、`FABRIC`、`QUILT`、`LITE_LOADER`、`PACK`、`CLEANROOM`。 |
| `Description` | 模组描述结构 | 用于统一解析富文本描述。 |
| `RemoteMod.Version` | 远端版本 | modid、发布日期、游戏版本、加载器等，供增量更新比较。 |

`LocalModFile` 不仅携带读取到的元数据，还通过布尔属性持有启用状态；该属性的无效化回调会把当前文件改名以实现 `.disabled` / `.old` 状态切换，因此 UI 上的开关本质上就是文件重命名。同时，它支持按秒精度比较远端发布日期，避免网络毫秒值与本地缓存秒值差异导致的重复误报更新。

**本节来源**

- [LocalModFile.java:1-293](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L293)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)

### Mod / ForgeMod / FabricMod / LiteMod 的区分方式

系统中并没有四个完全平行的独立模型类；区分主要发生在以下位置：

1. **读取阶段根据扩展名选择阅读器组。** `zip` 与 `jar` 走通用阅读器表，`litemod` 只交给 LiteLoader 阅读器。
2. **加载器优先级由 `LibraryAnalyzer.getModLoaders()` 决定。** 若当前运行环境只支持某种加载器，则优先尝试对应阅读器。
3. **失败后回退到不被当前环境支持的加载器。** 这是为了避免把未知模组直接丢弃。
4. **阅读器返回的 `ModLoaderType` 写入 `LocalMod`。** Forge 与 NeoForge 共用新清单解析器，只是 loader 类型不同。
5. **最终显示与校验都基于 `LocalModFile` 中保存的加载器类型与模组标识。**

因此，“区分 Mod / ForgeMod / FabricMod / LiteMod”在实际代码中更接近一条决策链：扩展名 → 可用阅读者 → 加载器枚举 → 远程仓库匹配与冲突判断。对于 `NeoForged`，源码注释和枚举拼写明确表明它是 `NEO_FORGED`，而不是 `NEO_FORGE`。

```mermaid
flowchart TD
    Start(["扫描模组文件"]) --> Extension{"扩展名"}
    Extension -->|"jar/zip"| Readers["Forge 新旧清单、Fabric、Quilt、Pack"]
    Extension -->|"litemod"| LiteReader["LiteLoader 清单"]
    Readers --> Analyzer{"LibraryAnalyzer 当前加载器"}
    Analyzer --> Supported["优先尝试支持的阅读器"]
    Analyzer --> Unsupported["全部失败后尝试不受支持的阅读器"]
    LiteReader --> LiteResult["得到 LITE_LOADER"]
    Supported --> Result{"能否读出版本元数据"}
    Unsupported --> Result
    Result -->|"能"| Meta["生成 LocalMod + ModLoaderType"]
    Result -->|"不能"| Unknown["降级为 UNKNOWN 与文件名作为 modId"]
```

**图表来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)

**本节来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)

## 模组扫描流程 ScanMods

### 扫描入口

真正的扫描主类是 `ModManager`。其对外行为可归纳为以下几步：

1. 取得 `<游戏根目录>/versions/<实例 id>` 下的 `mods` 目录。
2. 通过 `LibraryAnalyzer.analyze(resolvedPreservingPatchesVersion)` 获取当前实例实际可用的加载器集合。
3. 遍历 `mods` 目录及其子目录——包括名为纯版本号的目录，这是 Forge 老版本的目录约定。
4. 对每个候选文件按扩展名查 `READERS` 表。
5. 对 zip/jar 用只读压缩文件系统打开，先尝试“环境已支持的加载器”，再尝试“不支持的加载器”。
6. 若无法打开，捕获如 `ZipError` 这类损坏异常，记录到 `brokenFiles`，跳过该文件。
7. 成功解析后归入 `localModFiles` 与按 `(modId, modLoaderType)` 分组的 `localMods` 映射。

### 为什么会出现模组列表为空

模组列表为空通常不是单一原因：

- 实例没有 `mods` 目录或目录权限不可访问。
- `LibraryAnalyzer` 未能解析出任何加载器，导致受支持的阅读器为空，且不受支持阅读器也未能读取元数据。
- 压缩包损坏：异常被记录进 `brokenFiles`，不抛出中断整个列表。
- 解析失败时构造降级 `LocalModFile`，但若元数据读取抛出的附加异常未打印清楚，可能表现为“看不到模组”。

### 对 Forge、Fabric、LiteLoader、OptiFine、Cleanroom、Quilt 的差异处理

| 加载器 | 元数据来源 | 处理方式 |
|---|---|---|
| Forge | `META-INF/mods.toml` 与 `mcmod.info` | 新版优先，老版兼容顶层数组和 `{modList}` 形态；NeoForge 复用新版解析器但传入 `NEO_FORGED`。 |
| NeoForge | `META-INF/neoforge.mods.toml` | 先试 `neoforge.mods.toml`，失败后再试 `mods.toml`，loader 类型改为 `NEO_FORGED`。 |
| Fabric | `fabric.mod.json` | authors 兼容字符串与对象形式。 |
| Quilt | `quilt.mixins.json` 与 quilt 元数据 | 要求 schema 版本，contributors 为 map。 |
| LiteLoader | `litemod.json` | 仅 `litemod` 扩展名走此路径。 |
| OptiFine | 通常为 Forge 清单包裹的优化模组 | 一般作为 Forge 模组进入；特殊行为（如渲染层、lwjgl3ify）在其他组件处理。 |
| Cleanroom | 由加载器模型扩展 | `ModLoaderType.CLEANROOM` 存在但未出现在默认 zip/jar 阅读器表中，需要由其他读取链路或扩展逻辑注入。 |
| PackMcMeta | `pack.mcmeta` | 资源包/数据包，不参与常规模组冲突判断。 |

扫描的关键保障点是：**单个模组解析失败不影响整个列表**。失败日志会附加 suppressed 异常，便于判断是 `JsonParseException`、缺少必填字段，还是清单结构畸形。

```mermaid
flowchart TD
    Entry["refreshMods"] --> Analyze["LibraryAnalyzer 解析加载器"]
    Analyze --> ScanDir["扫描 mods 及版本号目录"]
    ScanDir --> ReadExt["按扩展名取阅读器"]
    ReadExt --> OpenZip["打开只读 ZipFileSystem"]
    OpenZip --> TrySupported["按顺序尝试支持的加载器"]
    TrySupported --> TryUnsupported{"仍为 null？"}
    TryUnsupported -->|"是"| TryAny["尝试不受支持的加载器"]
    TryUnsupported -->|"否"| Save["加入 localModFiles"]
    TryAny --> Save
    Save --> BrokenCheck{"解压失败？"}
    BrokenCheck -->|"是"| RecordBroken["记录 brokenFiles 并跳过"]
    BrokenCheck -->|"否"| Notify["回调 onScanned"]
```

**图表来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)

**本节来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## ModChecker 校验流程

ModChecker 的职责不是完整的“版本兼容性矩阵校验”，而是**针对 Android/低端设备环境的重点模组快速拦截**。其校验发生在启动前桥接层调用处。

### 触发方式

调用方在启动前将 `LocalModFile` 逐个交给 `check(bridge, mod)`。若方法内产生 `ModCheckException`，则向上抛出并由调用方阻止启动。

### 典型校验规则

| 模组标识 | 校验内容 | 失败结果 |
|---|---|---|
| `touchcontroller` | 设置触摸控制器标记。 | 无抛出。 |
| `physicsmod` | 读取指定 native 库架构并检查 x86/x64。 | 抛出模组缺失架构错误。 |
| `mcef` | 恒拒绝。 | 抛出禁止提示。 |
| `valkyrienskies` | 恒拒绝。 | 抛出禁止提示。 |
| `yes_steve_model` | 对比原生 ARM64 与 Android 专用库是否存在。 | 缺失 Android 专用库时报错。 |
| `imblocker`、`ingameime`、`inputmethodblocker` | 输入法相关模组。 | 恒拒绝。 |
| `replaymod` | 检测 FFmpeg 插件可用性。 | 缺失时返回插件下载链接。 |
| `borderlesswindow` | 全屏窗口模组。 | 恒拒绝。 |
| `axiom` | 读取 ImGui native 并检查 NativeLibPlugin 是否提供替代。 | 两者均不可用时报错。 |
| `sodium`、`embeddium` | GL4ES 渲染且 Minecraft ≥ 1.17 时禁止。 | 抛出渲染兼容错误。 |
| `flashback`、`ixeris` | 固定拒绝。 | 抛出禁止提示。 |

### 设计特点

- 使用 `runCatching` 收集单次 check 的异常，外层再决定是否向调用栈抛出。
- 架构检测通过 `getElfArchFromZip` 直接从 jar 内 native 路径抽取 ELF 信息，无需解压到磁盘。
- 渲染器判断依赖 `RendererManager.RENDERER_GL4ES` 和 Minecraft 版本字符串比较，属于轻量级启发式规则。
- `ModCheckException` 只封装一段可读原因，真正文案来自上下文资源。

需要明确的是，ModChecker **不负责完整模组冲突检测**。冲突与缺失依赖主要由 `ModDependenciesResolver`、远端仓库匹配、以及 `ModAdviser` 等组件协同判断；ModChecker 更像“Android 平台必须阻止的不兼容模组黑名单”。

```mermaid
flowchart TD
    Start(["ModChecker.check"]) --> Match["按 mod.id 分流"]
    Match --> Action["架构/依赖/渲染器检测"]
    Action --> Ok{"是否需要阻止或警告"}
    Ok -->|"不需要"| Pass["正常返回"]
    Ok -->|"需要"| Throw["抛出 ModCheckException"]
    Throw --> Outer["外部捕获并阻止启动"]
```

**图表来源**

- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)

**本节来源**

- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)

## lwjgl3ify 补丁的生成过程与触发条件

lwjgl3ify 补丁的实现位于 `Lwjgl3ifyPatcher`，它是一个静态工具类，调用点通常在版本准备阶段。

### 触发条件

1. `patchIfNeeded` 接收仓库、版本 ID、已扫描模组列表以及一个 `AtomicReference<Version>`。
2. 从模组列表中查找激活状态的 `lwjgl3ify`，多个时选版本号最高者。
3. 如果找不到，则检查是否存在 `*.before-lwjgl3ify` 备份：有则说明这是历史遗留实例，应还原磁盘 JSON 并重建内存版本。
4. 如果能找到模组，从其 jar 中提取内嵌的 relauncher `version.json`。
5. 确保 `config` 目录存在。
6. 合并嵌入式版本到内存 `Version` 对象，并通过 `versionRef` 替换启动使用的版本。

### 补丁内容

| 内容 | 说明 |
|---|---|
| 主类 | 替换为 RFB 入口，即 `com.gtnewhorizons.retrofuturabootstrap` 前缀的主类。 |
| JVM 参数 | 使用嵌入版本提供的 `-add-opens` 等参数，使 Java 17+ 可用。 |
| 库列表 | 整体替换为内嵌 version.json 中的库集，实现 1.7.10-Forge 全量闭包。 |
| 下载地址兜底 | 对缺下载地址的库按 groupId 重写 Maven 源，必要时从 `forgePatches.zip` 还原离线库。 |
| 磁盘改动 | 不写入磁盘版本 JSON。 |

### 为何不落盘

注释明确指出：只改写内存版本对象，不修改磁盘版本 JSON。这样带来的好处是：

- 模组开启就自动生效，关闭就恢复原版本。
- 其它启动器仍能直接启动磁盘上的纯净实例。
- 补丁依赖的下载与校验仍然沿用现有启动链的补全逻辑，只需以内存版本为闭包。

代价是：打过 lwjgl3ify 补丁的版本不能被其它启动器直接识别。

### 历史兼容处理

早期实现会把合并后的 JSON 落盘，并在备份路径存储原始 JSON。现实现会在检测到 RFB 主类残留在磁盘中且备份存在时，自动还原并重建内存版本。这个分支用于处理已经落盘的存量实例。

```mermaid
sequenceDiagram
    participant Launcher as "启动链"
    participant Patcher as "Lwjgl3ifyPatcher"
    participant Repo as "FCLGameRepository"
    participant Mods as "模组列表"
    participant Jar as "lwjgl3ify.jar"
    Launcher->>Patcher: patchIfNeeded(repository, versionId, mods, versionRef)
    Patcher->>Repo: getModManager(versionId).getMods()
    Patcher->>Mods: 筛选激活且版本最高的 lwjgl3ify
    alt 未找到模组
        Patcher->>Repo: 检查 before-lwjgl3ify 备份
        Repo-->>Patcher: 存在则还原并重建内存版本
    else 找到模组
        Patcher->>Jar: 读取嵌入 version.json
        Patcher->>Repo: 确保 config 目录
        Patcher->>Patcher: 合并主类、JVM 参数与库列表
        Patcher-->>Launcher: 更新 memory Version
    end
```

**图表来源**

- [Lwjgl3ifyPatcher.java:1-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L160)

**本节来源**

- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)

## 整合包安装流程

### 通用骨架

无论 Curse、Modrinth、MultiMC、MCBBS 还是服务端打包方案，整体骨架一致：

```mermaid
classDiagram
    class ModpackProvider {
        +getName() String
        +readManifest(file) Manifest
        +createCompletionTask(...) Task
        +createUpdateTask(...) Task
    }

    class Modpack {
        +getInstallTask(...) Task
    }

    class ModpackConfiguration {
        +type String
        +manifest files 清单
        +overrides 覆盖文件
    }

    class ModpackInstallTask {
        +execute() void
        -applyOverlays() void
    }

    class ModpackUpdateTask {
        +execute() void
        -backupBefore() void
        -restoreOnFailure() void
    }

    class ModpackCompletionException

    ModpackProvider <|-- CurseModpackProvider
    ModpackProvider <|-- ModrinthModpackProvider
    Modpack --> ModpackConfiguration : 读写
    Modpack --> ModpackInstallTask : 创建
    Modpack --> ModpackUpdateTask : 更新
    ModpackInstallTask --> ModpackCompletionException : 失败时抛
```

**图表来源**

- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

### Modrinth 安装步骤

`ModrinthInstallTask` 的主要职责是：

1. 确认版本目录未被占用，或尚未创建。
2. 构建 `GameBuilder`，把 manifest 中的依赖映射为 `minecraft`、`forge`、`neoforge`、`fabric`、`quilt` 版本。
3. 注册 `onDone`：除非失败原因是 `ModpackCompletionException`，否则删除整版本目录，防止半安装残留。
4. 若存在旧 `modpack.json`：用 Gson 反序列化为当前配置的泛型类型，并校验 `type` 仍等于 Modrinth 提供者名称；JSON 解析或 IO 失败时静默回退为首次安装。
5. 依次依赖两个子任务：
   - `ModpackInstallTask`：写入覆盖文件和文件哈希清单。
   - `MinecraftInstanceTask`：生成运行所需实例配置。
6. 完成阶段执行 `ModrinthCompletionTask`，用于把 manifest 中的远端文件解析成真实 URL 并补齐本地文件。
7. `execute` 在更新模式下删除新清单未列出的旧覆盖文件，并把 manifest 写入 `modrinth.index.json`。

### TypeToken 误用与 CCE 修复背景

关键历史点在于旧配置的读取分支：

- 旧的 `ModpackConfiguration` 泛型类型为 `ModpackConfiguration<CurseManifest>`。
- 后来新增 Modrinth，但其 `ModrinthInstallTask` 的旧配置反序列化使用了 `TypeToken<ModpackConfiguration<ModrinthManifest>>`。
- 由于 Gson 泛型擦除，同一运行时类型恰好能读到 curse 生成的旧配置；但这属于复制粘贴时的遗留写法。
- 更值得注意的问题是：`execute` 在更新场景会按 `config.getManifest().getFiles()` 做旧文件删除。若 `config` 仍是 Curse 类型而运行期期望是 Modrinth 类型，就可能引发类转换异常。
- 修复思路可以概括为：正确绑定当前提供者的 `ModpackConfiguration<T>` 泛型，并对已存在的旧 `modpack.json` 严格校验 type 字段，否则视为非当前整合包类型的旧实例。

此外，Modrinth 完成阶段还包含 path 穿越校验，并跳过客户端不支持的环境，避免因不安全路径或非客户端任务破坏已安装内容。

### 覆盖策略

| 情况 | 行为 |
|---|---|
| 新清单有、旧无 | 写入。 |
| 双方都有、用户已删除 | 保持缺失。 |
| 双方都有、hash 等于旧清单 | 视为未改动，可直接覆盖。 |
| 用户改过、hash 不等于旧清单 | 保留用户版本。 |
| 旧有、新无 | 删除。 |
| 完整性失败且非完成阶段异常 | 删除版本目录，防止半成品残留。 |

这种策略的核心价值是：**尊重用户在整合包基础上的个性化修改，不把手动调整的文件当作脏数据删掉**。

```mermaid
sequenceDiagram
    participant User as "用户"
    participant Install as "ModrinthInstallTask"
    participant Builder as "GameBuilder"
    participant Installer as "ModpackInstallTask"
    participant Instance as "MinecraftInstanceTask"
    participant Completion as "ModrinthCompletionTask"
    User->>Install: 提交 zip、manifest 与名称
    Install->>Install: 校验已有 modpack.json
    Install->>Builder: 创建游戏构建任务
    Builder-->>Install: 异步构建
    Install->>Installer: 写入覆盖文件和 SHA 清单
    Install->>Instance: 生成运行实例配置
    Installer-->>Completion: 完成后拉取文件并完成
    Instance-->>User: 实例准备完成
```

**图表来源**

- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

**本节来源**

- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## Mod 清单格式与元数据字段参考

模组元数据的统一解析入口是各个 `ModMetadataXxx` 类的 `fromFile` 方法。它们共享以下特征：

- 使用 kotlinx.serialization。
- JSON 配置忽略未知键并强制空值填充输入值，提高健壮性。
- 解析失败时由 `ModManager` 统一记录 suppressed 异常，避免污染模组列表。

| 格式 | 主要文件 | 关键注意事项 |
|---|---|---|
| Forge 旧格式 | `mcmod.info` | 支持顶层数组和 `{modList:[...]}`；作者回退顺序为 author → authors → authorList → credits。 |
| Forge 新格式 | `META-INF/mods.toml` | NeoForge 先试 `neoforge.mods.toml`；`${file.jarVersion}` 取自 MANIFEST.MF `Implementation-Version`；支持 `dependencies.<modId>` 修正 loader 类型。 |
| Fabric | `fabric.mod.json` | authors 元素可以是字符串或 `{name}` 对象。 |
| Quilt | quilt 元数据 | 要求 `schema_version==1`，`contributors` 为 map。 |
| LiteLoader | `litemod.json` | 仅限 `litemod` 扩展名。 |
| PackMcMeta | `pack.mcmeta` | `pack_format`、`min/max_format`，description 递归解析 MC 文本组件颜色。 |

`ModLoaderType` 的取值范围决定了哪些模组会被远端仓库索引匹配，以及后续安装任务能否正确判断加载器类型。需要特别注意 `NEO_FORGED` 是真实枚举成员，不要将其写作 `NEO_FORGE`。

```mermaid
erDiagram
    LOCAL_MOD_FILE {
        string file
        string name
        string version
        string gameVersion
        boolean isActive
        string modId
        string modLoaderType
    }

    MOD_LOADER_TYPE {
        string value
    }

    METADATA_JSON {
        string format
        string mainClass
        string arguments
        string[] libraries
    }

    REMOTE_VERSION {
        string modid
        string datePublished
        string[] gameVersions
        string[] loaders
    }

    LOCAL_MOD_FILE ||--|| MOD_LOADER_TYPE : "属于"
    METADATA_JSON ||--o{ LOCAL_MOD_FILE : "解析出"
    REMOTE_VERSION ||--o{ LOCAL_MOD_FILE : "可用于增量比对"
```

**图表来源**

- [LocalModFile.java:1-293](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L293)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

**本节来源**

- [ForgeNewModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/ForgeNewModMetadata.kt)
- [ForgeOldModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/ForgeOldModMetadata.kt)
- [FabricModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/FabricModMetadata.kt)
- [QuiltModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/QuiltModMetadata.kt)
- [LiteModMetadata.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modinfo/LiteModMetadata.kt)
- [ModLoaderType.java:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModLoaderType.java#L1-L29)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## 依赖关系分析

模组系统与启动系统的耦合点集中在三个地方：

1. **扫描阶段依赖 GameRepository。** `ModManager` 从 `versions/<id>` 拿 `mods` 目录，并依赖 `LibraryAnalyzer` 确定已解析的加载器。
2. **启动阶段依赖内存 Version。** `Lwjgl3ifyPatcher` 读取并替换 `AtomicReference<Version>`，不触碰磁盘。
3. **安装阶段依赖任务链。** `ModrinthInstallTask` 串联 `GameBuilder`、`ModpackInstallTask`、`MinecraftInstanceTask` 与完成阶段任务。

```mermaid
graph TB
    GameRepo["GameRepository"] --> ModManager["ModManager"]
    LibraryAnalyzer["LibraryAnalyzer"] --> ModManager
    ModManager --> LocalModFile
    LocalModFile --> RemoteModRepository
    ModManager --> ModLoaderType
    Lwjgl3ifyPatcher --> LocalModFile
    Lwjgl3ifyPatcher --> VersionRef["memory Version"]
    ModrinthInstallTask --> GameBuilder
    ModrinthInstallTask --> ModpackInstallTask
    ModrinthInstallTask --> MinecraftInstanceTask
    ModrinthInstallTask --> ModrinthCompletionTask
```

**图表来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [LocalModFile.java:1-293](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L293)
- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)
- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)

**本节来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)

## 性能考虑

模组系统中有几处值得关注的性能设计：

1. **损坏文件隔离。** 解压失败只记录 `brokenFiles`，不中断扫描。这在大模组目录下尤其重要，可以容忍个别损坏 jar。
2. **扫描快照。** `directorySnapshot` 缓存上次扫描结果，按相对路径、mtime 和 size 判断是否需要全量重扫，避免频繁 UI 刷新时重复解压大量 zip。
3. **按需加载远端信息。** `checkUpdates` 只在需要时按模组 id 查远端版本，并按发布日期降序裁剪。
4. **发布日期秒精度对齐。** 远端时间含毫秒而缓存只保留秒，因此比较前先截断到秒，避免同一次发布内的伴生文件产生短暂重复更新提示。
5. **指纹与负缓存。** 远端缓存表允许 `json=NULL` 表示负命中，例如 Modrinth 404 或指纹未命中，从而减少重复网络请求。
6. **lwjgl3ify 内存补丁。** 只在启动流程最早阶段读取一次模组列表和嵌入 JSON，合并后不再反复写入磁盘。

这些优化共同保证了模组数量增加时，界面卡顿和资源浪费可控。

**本节来源**

- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [LocalModFile.java:1-293](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/LocalModFile.java#L1-L293)
- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## 常见排查指南

### 模组列表为空

请按以下顺序排查：

1. 检查实例的 `versions/<id>` 目录下是否存在有效的 `mods` 目录。
2. 确认 `LibraryAnalyzer` 已解析出至少一个可用加载器。如果实例没有 Forge/Fabric/Quilt，则默认阅读器组中“受支持”的路径为空。
3. 查看是否有 `brokenFiles` 记录，特别是损坏的 zip/jar。此时异常信息包含被 suppressed 的原异常。
4. 若文件名被改成带 `.disabled` 或 `.old`，对应文件不会成为活跃模组。
5. 若 ZIP 能打开但元数据字段缺失，会落到降级分支，使用文件名作为 modId，加载器为 `UNKNOWN`。

### Forge 版本不匹配

Forge 与新清单的 loader 修正发生在读取阶段；如果模组清单中的 `dependencies` 表把 forge 条目写成特殊写法，代码会容忍并尝试修正 loader。若仍然识别失败：

- 检查是否为 NeoForge 而误用 `MOD_LOADER=NEO_FORGE`，正确应为 `NEO_FORGED`。
- 检查 `META-INF/neoforge.mods.toml` 与 `META-INF/mods.toml` 谁实际存在。
- 确认清单中的 Forge 版本与实例加载器版本在同一主版本附近。

### 整合包安装中途回滚

回滚通常发生在任务链失败且异常不是 `ModpackCompletionException` 的情况下。`onDone` 处理器会调用 `removeVersionFromDisk(name)`。排查方向：

1. 先确认失败原因是否来自完成阶段文件缺失或 URL 反查失败。
2. 再看旧配置是否仍为 Curse 类型：如果是 Modrinth 安装任务却读到 Curse 的 `ModpackConfiguration`，未来可能在更新分支产生类型转换异常。
3. 检查 `execute` 是否因为旧清单中的文件已被用户删除而误删其它文件。
4. 若 `modpack.json` 无法解析，代码会静默回退，因此不应只看 JSON 内容是否正确，还要看 type 是否与当前提供者匹配。

### ModChecker 误报冲突

ModChecker 只处理明确列出的模组标识，其余模组不会进入其校验分支。如果遇到“明明没开却被报冲突”，建议：

- 确认模组名大小写与 id 是否符合预期。
- 区分“平台限制”与“版本兼容”。GL4ES + Sodium/Embeddium + 较新版本属于前者，属于显式阻止。
- 注意架构检查只检测指定 native 文件路径；若模组改了文件布局，可能出现假阴性。
- 若认为某条规则不适配本机环境，应评估是否在 `ModChecker` 或更上层启动校验中补充例外，而不是盲目移除模组。

### lwjgl3ify 启动异常

lwjgl3ify 相关失败的日志通常不会阻断正常启动，因为应用层使用 `try-catch Throwable` 并降级。可关注：

- 是否同时启用了 Angelica 与 lwjgl3ify。
- 旧实例是否仍有 `*.before-lwjgl3ify` 备份但版本 JSON 主类未恢复。
- 内嵌 version.json 是否不是 RFB 入口格式。
- 旧版模组中个别库缺少下载地址，需要 Maven 源兜底。

**本节来源**

- [ModChecker.kt:1-162](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/minecraft/ModChecker.kt#L1-L162)
- [ModManager.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/ModManager.java#L1-L200)
- [ModrinthInstallTask.java:1-144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/mod/modrinth/ModrinthInstallTask.java#L1-L144)
- [Lwjgl3ifyPatcher.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/game/Lwjgl3ifyPatcher.java#L1-L200)
- [05-fclcore-game-mod.md:1-102](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/05-fclcore-game-mod.md#L1-L102)

## 结论

FoldCraftLauncher 的模组与整合包系统通过清晰的边界划分，把“扫描模组”“区分加载器”“运行前校验”“内存补丁”和“整合包安装”拆成可维护、可扩展的组件：

- `ModManager` 承担扫描与元数据解析，并以失败隔离的方式保证模组列表稳定性。
- `LocalModFile` 作为统一视图，承载启用状态、元数据与远端更新比对。
- `ModLoaderType` 提供统一加载器词汇表，NeoForge 与 Cleanroom 通过枚举扩展接入。
- `ModChecker` 聚焦 Android 平台的强约束模组，而不是实现完整的版本冲突矩阵。
- `Lwjgl3ifyPatcher` 用内存版本补丁实现兼容层，兼顾可逆性和与其他启动器的互操作性。
- 整合包安装以 `ModpackProvider` + `ModpackConfiguration` 为主轴，覆盖策略尊重用户手工更改，并对 Modrinth 的旧配置泛型误用做了防护。

在实际使用中，遇到问题时应首先确认三件事：模组是否被识别为正确的加载器、失败发生在扫描阶段还是安装任务阶段、以及日志中的 suppressed 异常指向哪个清单或压缩包。这三条路径通常能够快速锁定绝大部分模组与整合包问题。