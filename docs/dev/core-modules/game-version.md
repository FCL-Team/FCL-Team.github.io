---
title: "版本与游戏管理（fclcore/game）"
sidebar_label: "版本与游戏管理（fclcore/game）"
---

# 版本与游戏管理（fclcore/game）

<cite>

**本文引用的文件**   
- [Version.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java)
- [GameVersion.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java)
- [ReleaseType.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java)
- [ClassicVersion.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java)
- [SimpleVersionProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java)
- [DefaultGameRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java)
- [GameRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameRepository.java)
- [VersionProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/VersionProvider.java)
- [LaunchOptions.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/LaunchOptions.java)
- [Library.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Library.java)
- [GameComponentType.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameComponentType.java)
- [DownloadInfo.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DownloadInfo.java)
- [DownloadType.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DownloadType.java)
- [version-alias.csv](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/assets/game/version-alias.csv)
- [versions.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/assets/game/versions.txt)
- [GameVersionNumber.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java)

</cite>

## 目录

1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [详细组件分析](#详细组件分析)
5. [依赖关系分析](#依赖关系分析)
6. [性能考量](#性能考量)
7. [故障排查指南](#故障排查指南)
8. [结论](#结论)

## 简介

本节聚焦 `com.tungsten.fclcore.game` 中的版本模型、版本仓库解析逻辑以及游戏包信息抽取能力，目标是为“选择版本 → 校验 → 补丁 → 启动参数”这一链路提供可追溯的技术文档。需要特别说明：本次分析只覆盖已发现的版本与游戏模型类；在已扫描源码范围内，未发现名为 `Versions.launch` 的入口方法，因此不会构造不存在的方法签名；而 LWJGL 适配与 lwjgl3ify 产物定位等实现并不集中在该包中，这里给出概念性说明并在需要时标注边界。

## 项目结构

`fclcore/game` 包采用“数据模型 + 抽象仓库 + 具体仓库 + 轻量版本提供者”的分层组织方式：

```mermaid
graph TB
    Version["版本模型<br/>Version"]
    GameVersion["游戏版本推断工具<br/>GameVersion"]
    ReleaseType["发布类型枚举<br/>ReleaseType"]
    ClassicVersion["经典版版本对象<br/>ClassicVersion"]
    VersionProvider["版本访问接口<br/>VersionProvider"]
    SimpleVersionProvider["基于内存映射的实现<br/>SimpleVersionProvider"]
    DefaultGameRepository["磁盘版本仓库实现<br/>DefaultGameRepository"]
    GameRepository["游戏仓库接口<br/>GameRepository"]
    LaunchOptions["启动选项聚合体<br/>LaunchOptions"]

    Version --> ReleaseType
    Version --> LaunchOptions
    GameVersion --> LaunchOptions
    SimpleVersionProvider --> VersionProvider
    DefaultGameRepository --> GameRepository
    DefaultGameRepository --> VersionProvider
    DefaultGameRepository --> GameVersion
```

上图属于概念性结构示意，用于解释各类型的职责边界。

**图表来源** 
- [Version.java:1-513](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L1-L513)
- [GameVersion.java:1-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L1-L138)
- [ReleaseType.java:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java#L1-L40)
- [ClassicVersion.java:1-52](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java#L1-L52)
- [SimpleVersionProvider.java:1-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L1-L47)
- [DefaultGameRepository.java:1-516](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L516)
- [LaunchOptions.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/LaunchOptions.java)

**节来源** 
- [Version.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L1-L200)
- [DefaultGameRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L200)

## 核心组件

### 版本模型体系

#### Version：不可变描述对象

`Version` 是完整的 Minecraft 版本描述对象。它被设计为不可变或半不可变对象：对外暴露多个 `setXxx` 返回新 `Version` 的方法，内部通过构造器复制字段来生成新版本实例。主要语义如下：

| 字段 | 语义说明 |
|---|---|
| `id` | 版本标识，也是版本目录和 jar 命名依据 |
| `version` | 附加版本号，通常只对补丁版本有意义 |
| `priority` | 补丁优先级；未设置时使用较小默认值，确保外部补丁参与有序合并 |
| `arguments` / `minecraftArguments` | 与游戏参数相关的集合或字符串扩展点 |
| `mainClass` | 主类名，可由补丁覆盖 |
| `inheritsFrom` | 继承目标版本 id，形成继承链 |
| `jar` | 客户端 jar 名称；为空时使用 `id` 推导 |
| `assetIndex` / `assets` | 资源索引对象与资源别名 |
| `javaVersion` | 所需 Java 版本约束 |
| `libraries` | 依赖库列表 |
| `compatibilityRules` | 环境兼容规则 |
| `downloads` | 按下载类型分组的下载清单 |
| `logging` | 日志配置映射 |
| `type` | 发布类型 |
| `time` / `releaseTime` | 元数据时间戳 |
| `minimumLauncherVersion` | 最低启动器要求 |
| `hidden` / `root` | 是否隐藏、是否作为根版本参与解析 |
| `patches` | 附加补丁对象 |
| `resolved` | 是否已经完成继承与补丁合并 |

`Version` 还维护 `isResolvedPreservingPatches()` 判断：当 `inheritsFrom` 为空且尚未解析时，可安全使用“保留补丁”路径。该属性直接决定了 `DefaultGameRepository.saveAsync` 最终写入的 JSON 形态。

#### ReleaseType：发布类型

`ReleaseType` 使用 `id` 字段序列化到版本清单中。除问题描述中强调的 `RELEASE` 与 `SNAPSHOT` 外，该类还提供了 `MODIFIED`、`OLD_BETA`、`OLD_ALPHA`、`PENDING`、`UNOBFUSCATED`、`UNKNOWN` 等类型；未显式指定时会退化为 `UNKNOWN`。

#### ClassicVersion：远古版桥接对象

`ClassicVersion` 继承 `Version`，用于处理 1.5.x 及更早的版本结构。其构造函数把主类、工作目录参数、内置 `lwjgl`、`jinput`、`lwjgl_util` 三个经典库一次性填充进去。`hasClassicVersion(File)` 用于探测基础目录下是否存在 `bin/lwjgl.jar`、`bin/jinput.jar` 与 `bin/lwjgl_util.jar`；当存在时，`DefaultGameRepository.refreshVersionsImpl` 会先向版本映射插入 `Classic` 对象，再加载用户安装的现代版本。

#### GameVersion：游戏内版本推断工具

`GameVersion` 是纯工具类，不接受业务状态，主要用于从客户端 jar 中提取真实运行版本：

1. 若 jar 内含 `version.json`，则读取其中的 `id`，并对包含 `" / "` 的 id 取斜杠前段。
2. 若找不到 `version.json`，则尝试读取客户端字节码中的常量池字符串，查找形如 `"Minecraft Minecraft "` 的标记并提取后续内容。
3. 对 Alpha 与 Beta 早期版本进行归一化处理，得到类似 `a1.0.17_04` 或 `b1.7.3` 的统一格式。
4. 对于服务端版本，通过向后扫描 `"Can't keep up!"` 消息附近的数字行，再次尝试提取版本号。
5. 最终通过 `Optional<String>` 返回推断结果；异常、空文件或无法识别时返回空结果而不抛出运行时异常。

**节来源** 
- [Version.java:45-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L45-L200)
- [Version.java:201-513](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L201-L513)
- [ReleaseType.java:15-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java#L15-L40)
- [ClassicVersion.java:22-52](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java#L22-L52)
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)

### Versions.launch 的入口约定

在当前可查代码范围内，未发现名为 `Versions.launch` 的方法定义。因此关于该方法“入口签名、返回值与异常约定”的描述无法从 `fclcore/game` 包验证；不应将其作为本项目的稳定契约。如果上层应用确实调用过类似名称的方法，应从 UI 模块或其他启动调度类重新定位真实入口，而不是在本节直接假定行为。

需要区分的是，`GameRepository` 暴露了版本读、刷新、资产访问等稳定接口，但并未定义 `launch` 方法。真正的进程启动应由更上层的任务编排、线程池管理与本机 JNI 启动流程共同承担，这不在当前 `fclcore/game` 的数据模型职责范围内。

**节来源** 
- [GameRepository.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameRepository.java)
- [DefaultGameRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L200)

### DefaultGameRepository 与 VersionProvider 的职责划分

二者构成“缓存 + 数据源”的组合：

| 类型 | 角色 | 典型责任 |
|---|---|---|
| `VersionProvider` | 版本访问接口 | 以 `String id` 查询版本 |
| `SimpleVersionProvider` | 内存实现 | 维护 `Map<String, Version>`，缺失时抛出 `VersionNotFoundException` |
| `DefaultGameRepository` | 完整版本仓库 | 扫描 `baseDirectory/versions`、合并 JSON、创建解析后的视图、计算文件路径、提供资产与模组管理辅助 |
| `GameRepository` | 对外仓库契约 | 封装版本获取、目录定位、资产索引、模组配置等通用方法 |

协作方式如下：

1. `DefaultGameRepository` 在 `refreshVersionsImpl` 中创建一个局部的 `SimpleVersionProvider`，并把每个成功解析的 `Version` 写入其中。
2. 由于继承关系可能导致版本之间互相引用，`Version.resolve(provider)` 会通过同一个 provider 反查 `inheritsFrom`。
3. `Version.resolve` 会把 parent 与自身字段做选择性合并，并把 parent 的补丁转换为 `resolved.<原id>` 形式的补丁节点。
4. 补丁按 `priority` 升序合并；未解析时不继续处理补丁。
5. `getVersionJar` 与 `getRunDirectory` 根据 `gameDirectoryType` 决定输出位置，但当前实现统一返回 `ROOT_FOLDER`。
6. `refreshVersions` 用 `refreshLock` 串行化并发刷新，遇到非受检异常时回退到空列表或旧列表，并将 `refreshFailed` 置位，再派发刷新事件。
7. `removeVersionFromDisk` 在完成文件与 JSON 清理后触发异步刷新，避免长时间持有锁。

```mermaid
flowchart TD
    Start["开始刷新版本列表"] --> HasClassic["检测是否存在经典版前置文件"]
    HasClassic --> Provider["创建内存版版本提供者"]
    Provider --> Scan["并行遍历 versions 子目录"]
    Scan --> ReadJson{"JSON 可读？"}
    ReadJson -->|否| Skip["记录警告并跳过"]
    ReadJson -->|是| Normalize["修正 id 与 jar 命名"]
    Normalize --> Add["加入版本提供者"]
    Add --> Resolve["逐条调用 Version.resolve"]
    Resolve --> Compatible{"appliesToCurrentEnvironment？"}
    Compatible -->|否| KeepSkipping["不计入最终映射"]
    Compatible -->|是| Store["存入仓库版本的 TreeMap"]
    Store --> Done["替换 volatile 字段并派发事件"]
```

**图表来源** 
- [DefaultGameRepository.java:246-466](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L246-L466)
- [Version.java:300-430](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L300-L430)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)

**节来源** 
- [DefaultGameRepository.java:1-516](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L516)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)
- [VersionProvider.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/VersionProvider.java)

### LWJGL 适配与 Android ABI 选择

在 `fclcore/game` 包内部，没有发现针对 Android ABI 的 LWJGL 包路由逻辑，也没有 lwjgl3ify 补丁生成入口。现有证据只能支持以下事实：

- `ClassicVersion` 构造时将 `lwjgl`、`jinput`、`lwjgl_util` 作为 `LibrariesDownloadInfo` 下的库条目加入，供老版本拉取运行时。
- `Version.getDownloads()`、`DownloadInfo`、`DownloadType` 是下载清单的基础载体，由上游下载任务负责按平台条件展开。
- `Library` 提供 `getPath()`、`getFileName()`、`getHint()` 等路径提示，配合 `DefaultGameRepository.getLibraryFile` 决定本地文件位置；`local` 提示表示文件位于版本目录的 `libraries` 下。

从设计层面看，Android ABI 适配一般会在更高层的组件选择策略中决定 LWJGL 坐标：先识别设备 ABI，再从打包好的 LWJGL 包清单中选择匹配 ABI 的工件，再通过 `DownloadInfo`、`Artifact`、`LibraryDownloadInfo` 把下载目标写入版本配置。目前 `fclcore/game` 只承担“描述可用构件”，不负责平台ABI选择本身。

lwjgl3ify 补丁的时机也与数据模型分离：通常应在构建启动前，由具备文件系统布局能力的任务读取目标 LWJGL 包，应用转换补丁并生成新工件，然后更新 `downloads`、`libraries` 与 `libraryPaths`；最终由保存流程落盘 JSON。`Version` 中的 `patches`、`resolve` 与 `preserve patches` 机制可以为这种“补丁型增强”提供模型支持，但补丁本身的生成与命中逻辑不在本包中。

[无需来源，因为本节仅依据已读类的公开契约进行概念性说明]

### GameOption 参数实例化与多实例互不覆盖

当前已读 `fclcore/game` 源码中没有名为 `GameOption` 的类型。与该语义最接近的实现是 `Version.arguments`、`Arguments.merge`、`RuledArgument`、`StringArgument`、`Argument` 等类型：它们组合成游戏的参数树，再由上层组装出最终启动命令行。

“多实例互不覆盖”的设计背景可以这样理解：如果多个 `Version` 共享同一 `Arguments` 引用，一次修改就会影响其他版本；修复方式应是让 `merge` 与 setter 返回新的 `Arguments` 实例，或者让仓库在写入前复制参数集合。这与 `Version` 大量使用“setter 返回新实例”的整体风格一致，也符合 `getLibraries()`、`getCompatibilityRules()`、`getDownloads()`、`getLogging()` 返回不可变视图的实践——既有可变构建期数据，又有稳定的对外快照。

由于未发现 `GameOption` 类，本节不能断言其具体 API；但可确认的是：`Version` 及其参数集合遵循不可变合并风格，从而为并发场景与多版本比较降低副作用风险。

[无需来源，因为未找到该类型的具体声明]

### GameVersionNumber 首次触达的高成本静态表

`GameVersionNumber` 是一个密封抽象基类，`asGameVersion`、`compare`、`between`、`atLeast`、`isKnown` 等方法都围绕字符串转可比较版本对象展开。其行为值得特别注意：

- 特殊名称先查 `SPECIALS` 静态表；否则会按首字符分支到 `Old.parse`、`LegacySnapshot.parse`、`Release.parse` 等路径。
- `GameVersionNumber.Versions` 内部维护 `SPECIALS`、`DEFAULT_GAME_VERSIONS`、`SNAPSHOT_INTS`、`SNAPSHOT_PREV`。
- 该类首次被类加载时执行静态初始化块：打开 `/assets/game/versions.txt`，逐行解析，并随后打开 `/assets/game/version-alias.csv`，建立特殊版本与归一化版本之间的双向映射。
- 该过程可能创建较多 `Release`、`LegacySnapshot`、`Special` 实例并写入 HashMap，属于典型的一次性建表成本。
- `isAtLeast(release, snapshot, strict)` 的方法注释明确指出：跨 release 与 snapshot 的比较需要版本表检索，性能较低；建议在检查某个特性是否可用时直接传入释放版与引入版快照进行比较。

因此，“首次触达代价高”不是运行时 bug，而是有意为之的预解析设计：以初始加载时间为代价，换取后续版本比较、范围判定与默认版本列表生成的高效查找。

**节来源** 
- [GameVersionNumber.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java#L120-L200)
- [GameVersionNumber.java:852-941](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java#L852-L941)

### 版本选择 → 校验 → 补丁 → LaunchOptions 的数据流

下面的数据流把已读源码中的关键节点串起来：

```mermaid
flowchart LR
    A["输入版本 id"] --> B["DefaultGameRepository.getVersion"]
    B --> C{"版本存在？"}
    C -->|否| E["抛出 VersionNotFoundException"]
    C -->|是| D["返回内存快照"]
    D --> F["Version.resolve"]
    F --> G["父版本合并"]
    G --> H["补丁按优先级排序后合并"]
    H --> I["appliesToCurrentEnvironment"]
    I -->|通过| J["可用于版本列表与后续步骤"]
    I -->|不通过| K["忽略当前版本"]
    J --> L["下载并校验客户端 jar、资源、库"]
    L --> M["确定 LWJGL 工件与本地库文件"]
    M --> N["生成 LaunchOptions"]
    N --> O["交由上层任务完成进程启动"]
```

**图表来源** 
- [DefaultGameRepository.java:78-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L78-L140)
- [Version.java:300-430](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L300-L430)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)

## 详细组件分析

### Version：继承与补丁解析

`Version` 的解析分为两个方向：

1. **普通解析**：`resolve(provider)` 返回一个已经标记 `resolved = true` 的新对象，适合比较、打印、快照与导出。
2. **保留补丁解析**：`resolvePreservingPatches(provider)` 把当前版本包装成补丁形式，再与父版本合并，适合 `saveAsync` 写回带有补丁结构的 JSON。

合并规则的关键点包括：

- `mainClass`、`jar`、`assetIndex`、`assets`、`javaVersion`、`downloads`、`logging`、`type`、`time`、`releaseTime` 优先使用子版本非空字段。
- `libraries`、`compatibilityRules`、`minimumLauncherVersion` 使用 `Lang.merge`，后者对相同 artifact 的策略由数值比较决定。
- 父版本的原始补丁会被转换为带 `resolved.` 前缀的补丁节点；若当前已是补丁，则会累积到最终补丁列表中。
- 遇到环引用时，会记录警告并按“已有解析态”短路处理。

```mermaid
flowchart TD
    Enter(["进入 Version.resolve"]) --> AlreadyResolved{"已解析？"}
    AlreadyResolved -->|是| ReturnSelf["直接返回当前对象"]
    AlreadyResolved -->|否| RootCheck{"是否为根版本？"}
    RootCheck -->|是| BuildBase["构造以 id 为 jar 的基础版本"]
    RootCheck -->|否| SelfUse["直接使用当前对象"]
    SelfUse --> Base["确定 jar 基础值"]
    BuildBase --> Inherit{"是否有 inheritsFrom？"}
    Base --> Inherit
    Inherit -->|无| PatchesCheck{"patches 为空？"}
    Inherit -->|有| ResolveParent["递归解析父版本"]
    ResolveParent --> Merge["子字段覆盖父字段"]
    Merge --> PatchesCheck
    PatchesCheck -->|是| Finalize["写入 id 后返回"]
    PatchesCheck -->|否| SortPatches["按 priority 升序排序"]
    SortPatches --> ApplyPatch["依次应用补丁"]
    ApplyPatch --> Finalize
```

**图表来源** 
- [Version.java:300-430](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L300-L430)

**节来源** 
- [Version.java:201-513](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L201-L513)

### DefaultGameRepository：仓库边界与异常降级

`DefaultGameRepository` 是磁盘级版本视图的核心：

- `hasVersion`、`getVersion`、`getVersionCount`、`getVersions` 提供受保护版本映射的基本访问。
- `getLibrariesDirectory`、`getLibraryFile`、`getVersionRoot`、`getVersionJar`、`getRunDirectory`、`getModsDirectory`、`getIndexFile`、`getLoggingObject` 提供文件路径计算。
- `renameVersion` 不仅移动版本目录与 JSON、jar，还会修复所有 `inheritsFrom` 指向旧 id 的版本，并清除对应模组管理器缓存。
- `removeVersionFromDisk` 采用“重命名到 `_removed` → 删除 json → 删除文件夹 → 触发刷新”的流程，降低残留临时文件的损坏概率。
- `refreshVersionsImpl` 支持自动修正单个错名 JSON，并在解析失败时跳过该版本；最终只纳入通过 `appliesToCurrentEnvironment()` 的版本。
- `getAssetObject` 与 `reconstructAssets` 负责资源重建；虚拟资源目录比例低于阈值时退回传统资源目录。

**节来源** 
- [DefaultGameRepository.java:78-245](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L78-L245)
- [DefaultGameRepository.java:246-516](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L246-L516)

### GameVersion：从客户端包反推运行版本

`GameVersion.minecraftVersion(File)` 是版本校验阶段的重要补充能力：当版本 json 中的 `id` 与实际包不一致时，可以通过二进制特征再推断一次。流程图如下：

```mermaid
flowchart TD
    Input["输入客户端 jar 文件"] --> Exists{"文件存在且可读？"}
    Exists -->|否| Empty["返回空结果"]
    Exists -->|是| OpenZip["打开 Zip 包"]
    OpenZip --> HasJson{"是否存在 version.json？"}
    HasJson -->|是| ParseJson["读取 id 字段"]
    ParseJson --> TrimSlash{"id 是否含分隔符？"}
    TrimSlash -->|是| Trim["保留分隔符之前内容"]
    TrimSlash -->|否| UseId["直接使用 id"]
    Trim --> ReturnId["返回 id"]
    UseId --> ReturnId
    HasJson -->|否| HasClient{"是否存在 net/minecraft/client/Minecraft.class？"}
    HasClient -->|是| ClientConstants["扫描客户端常量池"]
    ClientConstants --> Normalize["归一化 Alpha/Beta 旧版本"]
    Normalize --> ReturnNormalized["返回归一化结果"]
    HasClient -->|否| HasServer{"是否存在服务端类？"}
    HasServer -->|是| ServerScan["扫描服务端日志相关行"]
    ServerScan --> ReturnServer["尝试返回服务端推断结果"]
    HasServer -->|否| CloseZip["关闭 zip 并返回空"]
    ReturnId --> CloseZip
    ReturnNormalized --> CloseZip
    ReturnServer --> CloseZip
```

**图表来源** 
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)

**节来源** 
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)

## 依赖关系分析

```mermaid
classDiagram
    class GameRepository {
        <<接口>>
        "版本集合访问"
        "文件路径访问"
        "资产索引访问"
    }

    class VersionProvider {
        <<接口>>
        "hasVersion(id)"
        "getVersion(id)"
    }

    class SimpleVersionProvider {
        "+hasVersion(String)"
        "+getVersion(String)"
        "+addVersion(Version)"
        "-versionMap"
    }

    class Version {
        "+getId()"
        "+resolve(provider)"
        "+resolvePreservingPatches(provider)"
        "+appliesToCurrentEnvironment()"
        "+getJar()"
        "+getJavaVersion()"
        "+getPatches()"
    }

    class DefaultGameRepository {
        "+refreshVersions()"
        "+getVersion(id)"
        "+getVersionJar(version)"
        "+saveAsync(version)"
        "+readVersionJson(file)"
    }

    class GameVersion {
        "<<工具类>>"
        "+minecraftVersion(file)"
    }

    class ClassicVersion {
        "+hasClassicVersion(baseDirectory)"
    }

    class LaunchOptions

    class Library
    class DownloadInfo
    class ReleaseType

    GameRepository <|.. DefaultGameRepository
    VersionProvider <|.. SimpleVersionProvider
    Version <|-- ClassicVersion
    DefaultGameRepository --> VersionProvider
    DefaultGameRepository --> GameVersion
    Version --> ReleaseType
    Version --> Library
    Version --> DownloadInfo
    LaunchOptions --> Version
```

**图表来源** 
- [Version.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L1-L200)
- [DefaultGameRepository.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L200)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)
- [ClassicVersion.java:22-52](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java#L22-L52)
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)
- [ReleaseType.java:15-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java#L15-L40)

**节来源** 
- [Version.java:1-513](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/Version.java#L1-L513)
- [DefaultGameRepository.java:1-516](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L1-L516)
- [SimpleVersionProvider.java:15-47](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/SimpleVersionProvider.java#L15-L47)
- [GameVersion.java:31-138](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/GameVersion.java#L31-L138)
- [ReleaseType.java:15-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ReleaseType.java#L15-L40)

## 性能考量

1. **静态版本表只构建一次**  
   `GameVersionNumber` 的 `Versions` 静态块在首次类加载时读取 `versions.txt` 与 `version-alias.csv`，并构造大量版本对象。这是可接受的一次性开销，可显著降低后续 `compare`、`isAtLeast`、`between` 等方法的成本。

2. **默认版本列表反向插入**  
   默认版本数组通过 `addFirst` 构造，使得较新版本排在前面；仅在 GA 且无额外信息的 `Release` 才会进入默认列表。这个过滤减少了 UI 或搜索场景的无效候选。

3. **版本刷新并发保护**  
   `DefaultGameRepository` 使用 `refreshLock` 保证 `refreshVersions` 串行执行；`refreshVersionsImpl` 内部遍历 `versions` 目录使用 `parallel()`，但最终写入顺序依赖 `forEachOrdered`。这样做既提升扫描吞吐，又维持版本映射顺序稳定。

4. **`appliesToCurrentEnvironment` 提前过滤**  
   只有通过兼容性规则的结果才进入最终版本映射，可以减少下游下载与 launch 阶段的错误分支。

5. **`computeIfAbsent` 缓存游戏版本推断**  
   `DefaultGameRepository.getGameVersion` 使用 `ConcurrentHashMap.computeIfAbsent`，避免重复扫描同一客户端 jar 的 `version.json`、常量池或服务端字节码。

6. **资产重建按命中率降级**  
   `reconstructAssets` 中，如果成功复制的比例小于 `0.1 × 目标数量`，则退回原资源目录，避免为新目录布局投入更多 IO。

[无需来源，因为这些结论来自已读类中对性能相关实现的综合解读]

## 故障排查指南

### 常见问题一：版本号解析失败

**现象**  
版本列表刷新后出现遗漏，或显示未知版本、无法比较、范围查询返回异常。

**原因定位要点**  
- `asGameVersion` 对无法识别的字符串会降级为 `Special`，而不是抛异常。真正导致“已知 vs 未知”判断失败的，通常是 `versions.txt` 或 `version-alias.csv` 缺少对应归一化形式。
- `Versions` 静态块对无法解析的行使用 `throw new AssertionError`，这意味着类加载阶段如果资源缺失或行格式异常，会直接失败。
- `isKnown` 的判断标准是“非未知的 Special”，因此旧版本或整合包自定义名会被视为未知版本。

**建议措施**  
1. 检查 `/assets/game/versions.txt` 与 `version-alias.csv` 是否在最终打包资源中。
2. 对已知问题字符串先用 `asGameVersion` 转为 `toNormalizedString()` 后比对。
3. 涉及“某功能是否可用”的场景应使用 `isAtLeast("正式版", "引入版快照")`，避免每次都进入慢路径。
4. 若在启动初期遇到静态初始化失败，应先把资源完整性放到第一级校验，而不是等到版本比较时才报错。

**节来源** 
- [GameVersionNumber.java:120-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java#L120-L200)
- [GameVersionNumber.java:852-941](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/util/versioning/GameVersionNumber.java#L852-L941)

### 常见问题二：LWJGL 包下载不完整

**现象**  
启动时报 native 库缺失、ABI 不匹配、`lib*.so` 未加载或 OpenGL/GLES 初始化失败。

**原因定位要点**  
- `fclcore/game` 不保存 ABI 选择结果。真正的问题通常在“工件是否实际下载到预期目录”。
- `DefaultGameRepository.getLibraryFile` 在非 `local` 场景下把路径相对化到 `libraries` 目录；如果下载未完成，`exists` 检查或 JVM 加载阶段会失败。
- 如果是老版本模式，`ClassicVersion` 期望从 `bin/lwjgl.jar` 等处读取；`ClassicVersion.hasClassicVersion` 要求三类 jar 同时存在。

**建议措施**  
1. 在下载任务中加入 SHA 或大小校验，而非只检查文件大小大于零。
2. 确认 ABI 选择发生在下载阶段；下载完成后再次校验 ABI 与设备 ABI 是否一致。
3. 对老版本先检查 `bin` 下的三个经典 jar 是否齐全。
4. 若使用本地 jar，确认 `lib.getHint()` 返回 `local`，且文件名与版本目录 `libraries` 下文件对应。

**节来源** 
- [ClassicVersion.java:39-52](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/ClassicVersion.java#L39-L52)
- [DefaultGameRepository.java:105-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/game/DefaultGameRepository.java#L105-L140)

### 常见问题三：lwjgl3ify 补丁未命中

**现象**  
使用了新版 LWJGL，但补丁未生效；启动仍然报原生库或 GLSL 兼容性问题。

**原因定位要点**  
- `fclcore/game` 包中不包含 lwjgl3ify 补丁的生成逻辑与匹配规则。补丁的“命中”通常取决于：目标 LWJGL 包的包路径是否与预期一致，以及补丁生成的新库路径是否写入 `downloads`、`libraries` 与 `libraryPaths`。
- 如果补丁对象没有进入 `patches` 列表，`Version.resolve` 将不会执行补丁合并，也不会把 `resolved.` 前缀补丁节点写入 `mergePreservingPatches` 结果。
- `DefaultGameRepository.saveAsync` 只有在 `isResolvedPreservingPatches()` 为真时，才使用 `MaintainTask.maintainPreservingPatches`；否则直接保存普通版本 JSON。

**建议措施**  
1. 在补丁应用后，确认 `version.getPatches()` 包含目标补丁。
2. 对需要写回的版本，使用 `saveAsync` 而非手动 JSON 重写，以保证补丁结构与 `resolved.` 命名约定正确。
3. 验证补丁生成的库文件已出现在 `libraries` 目录下，且 `Library.getPath()` 不再指向旧工件。
4. 若问题只在特定 ABI 出现，应先确认 ABI 选择与补丁应用发生在同一阶段，而不是只更新了桌面机可用的工件。

[无需来源，因为补丁生成细节不在本包中，本节仅依据补丁合并模型的已知边界说明]

## 结论

`fclcore/game` 版本与游戏管理的核心特点是：**数据描述精确、合并逻辑可复现、仓库解析可降级、异常边界清晰**。`Version` 承担了完整版本描述与补丁合并的责任；`SimpleVersionProvider` 提供简单稳定的键值查找；`DefaultGameRepository` 负责把磁盘上的碎片 JSON 收敛为统一的版本视图；`GameVersion` 则从客户端二进制中补充真实运行版本；`GameVersionNumber` 则以静态资源预建表的方式换取后续比较的稳定性能。

在实际使用中应注意四点：

1. 不要把不存在的 `Versions.launch` 视为本项目契约，应向上查找真实的启动调度入口。
2. 对 ABI 选择、LWJGL 包下载与补丁生成的实现保持谨慎，这些更可能是上层任务的职责。
3. 首次版本比较前会有静态资源加载成本，这是设计使然，应把它纳入冷启动预算。
4. 版本号解析失败时应优先检查资源完整性和归一化别名，而不是只重试解析。