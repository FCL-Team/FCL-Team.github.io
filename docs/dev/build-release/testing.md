---
title: "测试策略"
sidebar_label: "测试策略"
---

# 测试策略

<cite>

**本文引用的文件**
- [VersionCacheTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [ControlConverterTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt)
- [output_go.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/output_go.json)
- [test_fcl_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/test_fcl_layout.json)
- [zl2_default_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/zl2_default_layout.json)
- [BMCLAPIRetryPolicyTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/task/BMCLAPIRetryPolicyTest.java)
- [FetchTaskBMCLAPIHashTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/task/FetchTaskBMCLAPIHashTest.java)
- [BMCLAPIDownloadProviderTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/download/BMCLAPIDownloadProviderTest.java)
- [GameComponentTypeTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/game/GameComponentTypeTest.java)
- [MultiMCLaunchArgsTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/mod/multimc/MultiMCLaunchArgsTest.java)
- [FCLGameLauncherTest.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fcl/game/FCLGameLauncherTest.java)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)

</cite>

## 目录

1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能注意事项](#性能注意事项)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)

## 引言

FoldCraft Launcher 的测试体系采用 Android Gradle Plugin 的标准双通道：`androidTest` 用于运行在 Android Runtime 上的仪器测试，JVM `test` 目录用于纯 Kotlin/JUnit 单元测试。这种划分让「需要 `Context`、协程调度器、版本仓库指纹缓存」的逻辑留在模拟器侧验证，而把数值换算、URL 重写、JSON 补丁合并等确定性逻辑下沉到本地 JVM 执行，从而获得更快、更可重复的回环反馈。

本章节聚焦现有测试结构及其执行方式，重点解释 `VersionCacheTest.kt` 中 `refreshPopulatesEntriesForAllVersions`、`secondRefreshReusesUnchangedEntries`、`changedVersionJsonRecomputesOnlyThatEntry`、`invalidateForcesFullRecompute`、`concurrentRefreshSharesSnapshot` 五个用例的设计意图，说明控制布局转换金样对照语义，给出 CI 并行构建与 artifact 上传机制，并列出新增测试的约定和常用命令。

## 项目结构

项目的测试源码按 Gradle SourceSet 天然隔离：

| 源集 | 路径 | 运行环境 | 主要用途 |
| --- | --- | --- | --- |
| `src/test/java` | `FCL/src/test/java/com/mio/`、`com/tungsten/` | 主机 JVM | 无 Android 框架依赖的纯 Java/Kotlin 测试 |
| `src/test/resources` | `FCL/src/test/resources/controlconverter/` | JVM 资源目录 | 提供控制转换器金样与输入布局 |
| `src/androidTest/java` | `FCL/src/androidTest/java/com/mio/cache/`、`com/tungsten/...` | 设备或模拟器 | 需要 `Context`、Android 文件系统、`VersionCache` 的仪器测试 |

```mermaid
graph TB
    A["Gradle 构建"] --> B["testSourceSet<br/>JVM 单元测试"]
    A --> C["androidTestSourceSet<br/>仪器测试"]
    B --> D["FCL/src/test/java/com/mio"]
    B --> E["FCL/src/test/java/com/tungsten"]
    B --> F["FCL/src/test/resources/controlconverter"]
    C --> G["FCL/src/androidTest/java/com/mio/cache"]
    C --> H["FCL/src/androidTest/java/com/tungsten"]
```

模块定义通过根配置收集子模块；FCL 是主应用模块，其他如 `Terracotta`、`ZipFileSystem`、`LWJGL` 为辅助模块。仪器测试通过 `defaultConfig.testInstrumentationRunner = androidx.test.runner.AndroidJUnitRunner` 注入运行时入口，并由 `testBuildType = fordebug` 指定用于测试打包的 build type。

**本节来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L100-L140)

## 核心组件

### VersionCache 仪器测试类

`VersionCacheTest.kt` 是一个 `@RunWith(AndroidJUnit4::class)` 测试类，使用 `ApplicationProvider.getApplicationContext()` 获取应用上下文并调用 `FCLPath.loadPaths(context)`，把临时 profile 目录挂载到真实 profile 目录体系中，避免对开发者主 profile 产生污染。`setup()` 在命名目录下创建临时 profile，`tearDown()` 先调用 `VersionCache.invalidate(profile)` 清除内存与快照缓存，再递归删除临时目录。

该类的五条关键用例分别覆盖缓存的生命周期属性：全量填充、指纹复用、增量重算、失效重建、并发安全。所有用例都通过 `runBlocking {}` 作为测试函数体，并在内部用 `async` 构造并发场景。

**本节来源**
- [VersionCacheTest.kt:1-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L1-L135)

## 架构总览

测试代码对目标实现没有直接耦合，仅通过公共 API 完成数据准备与断言。下面给出从 JUnit 入口到被测行为的完整调用链。

```mermaid
sequenceDiagram
    participant Runner as "AndroidJUnitRunner"
    participant Test as "VersionCacheTest"
    participant Path as "FCLPath"
    participant Profile as "Profile"
    participant Cache as "VersionCache"
    participant Repo as "ProfileRepository"

    Runner->>Test: setup()
    Test->>Path: loadPaths(context)
    Test->>Test: 创建临时 profile 目录
    Test-->>Runner: setUp 完成

    Runner->>Test: refreshPopulatesEntriesForAllVersions()
    Test->>Repo: refreshVersions()
    Test->>Cache: refresh(profile)
    Cache->>Repo: 读取 versions/*/id.json
    Cache-->>Test: List<VersionEntry>
    Test->>Cache: get(profile)
    Cache-->>Test: 校验快照命中

    Runner->>Test: secondRefreshReusesUnchangedEntries()
    Test->>Cache: refresh(profile)
    Cache-->>Test: 返回同一对象实例

    Runner->>Test: changedVersionJsonRecomputesOnlyThatEntry()
    Test->>Test: 重写 JSON 并前推 mtime
    Test->>Cache: refresh(profile)
    Cache-->>Test: 仅重新生成 1.0 条目

    Runner->>Test: invalidateForcesFullRecompute()
    Test->>Cache: invalidate(profile)
    Test->>Cache: get(profile) 应返回空快照
    Test->>Cache: refresh(profile)

    Runner->>Test: concurrentRefreshSharesSnapshot()
    Test->>Cache: async { refresh(profile) } x 2
    Cache-->>Test: 两个异步任务拿到相同实例

    Runner->>Test: tearDown()
    Test->>Cache: invalidate(profile)
    Test->>Test: deleteRecursively()
```

**图表来源**
- [VersionCacheTest.kt:30-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L30-L135)

## 详细组件分析

### androidTest：VersionCacheTest 逐用例解析

#### 初始化与清理流程

`@Before` 中的 `setup()` 依次完成三项工作：

1. 获取 `Context` 后调用 `FCLPath.loadPaths(context)`，使后续 `Profile(...)` 能正确解析到系统 profile 存储位置。
2. 在 `context.cacheDir` 下以 `fcl_cache_test_<nanoTime>` 创建唯一临时目录，防止不同测试方法或不同进程间互相干扰。
3. 用 `Profile("CacheTest", tempDir)` 建立与临时目录绑定的测试 profile。

`@After` 的 `tearDown()` 保证即使某个用例失败也会释放状态：先调用 `VersionCache.invalidate(profile)` 清空该 profile 的缓存映射与磁盘快照，再递归删除临时目录，避免 CI 空间被占满。

#### 数据准备辅助

- `writeVersion(id, mainClass)` 在 `tempDir/versions/<id>/<id>.json` 写入最小化 id 元信息，可附带 `mainClass` 字段用于区分版本实体差异。
- `loadRepository()` 创建 `1.0` 与 `2.0` 两个版本，调用 `profile.repository.refreshVersions()` 触发仓库扫描，并通过 `profile.repository.displayVersions.map { it.id }.collect(Collectors.toList())` 收集显示列表项。这条语句同时起到触发懒加载流式计算的作用。

```mermaid
flowchart TD
    Setup["setup()"] --> LoadPaths["FCLPath.loadPaths(context)"]
    LoadPaths --> CreateDir["cacheDir 下创建 fcl_cache_test_* 目录"]
    CreateDir --> BuildProfile["Profile(#quot;CacheTest#quot;, tempDir)"]
    BuildProfile --> Ready(["用例执行可用"])
    Ready --> RunCase["运行 @Test 用例"]
    RunCase --> Teardown["tearDown()"]
    Teardown --> Invalidate["VersionCache.invalidate(profile)"]
    Invalidate --> Delete["tempDir.deleteRecursively()"]
```

**图表来源**
- [VersionCacheTest.kt:30-55](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L30-L55)

#### refreshPopulatesEntriesForAllVersions

设计意图是验证首次 `refresh(profile)` 能从仓库中枚举全部已写入版本，并为每个版本生成对应 `VersionEntry`，且派生数据满足预期：

- 返回列表长度为 `2`；
- 键集合包含 `"1.0"` 与 `"2.0"`；
- 每项 `gameVersion` 非空（示例 JSON 不含安装器，因此由未知游戏版本生成占位结果）；
- `libraries` 非空、`tag` 为 `null`、`modCount` 为 `0`；
- 最后再次调用 `VersionCache.get(profile)`，确认结果已经持久为可读快照。

这实际上覆盖了“枚举 → 派生 → 落盘”三条链路的一次端到端行为。

#### secondRefreshReusesUnchangedEntries

设计意图验证缓存的核心优化：两次连续 `refresh` 返回的条目必须是**同一对象实例**。这里不比较内容相等性而是用 `assertSame` 强制要求引用稳定——如果实现退化为每次都新分配对象，说明指纹判断与实例共享契约已被破坏。

#### changedVersionJsonRecomputesOnlyThatEntry

该用例模拟一次“部分变更”：

1. 首次刷新得到第一个快照；
2. 只重写 `1.0.json` 的 `mainClass`；
3. 调用 `jsonFile.setLastModified(System.currentTimeMillis() + 60_000)` 把时间戳前推，因为模拟器上 `mtime` 粒度可能落到秒级，不调用可能导致指纹未感知变化；
4. 第二次刷新断言 `first["1.0"] !== second["1.0"]` 且 `first["2.0"] === second["2.0"]`。

这是增量重算能力的直接证明。

#### invalidateForcesFullRecompute

用例验证失效语义：`VersionCache.invalidate(profile)` 之后 `get(profile).size()` 必须为 `0`，再次 `refresh` 必须返回全新的 `2` 个条目，并且新旧条目都不是同一实例。它同时检查了“冷加载”和“对象隔离”。

#### concurrentRefreshSharesSnapshot

并发用例在 `runBlocking` 中用 `List(2) { async { VersionCache.refresh(profile) } }.map { it.await() }` 构造两个并发刷新任务。断言目标是：

- 两个返回值长度都为 `2`；
- 同一 id 的两个返回值指向同一实例；
- 与首次 `refresh` 返回的实例也一致。

这说明并发调用会被互斥同步合并成一个实际刷新任务，多个等待方共享同一次结果快照，既避免了重复 IO 与计算，又保证了结果一致性。

```mermaid
sequenceDiagram
    participant T1 as "线程/任务 1"
    participant T2 as "线程/任务 2"
    participant Lock as "Mutex 锁保护"
    participant Cache as "VersionCache"

    T1->>Cache: refresh(profile)
    Cache->>Lock: 进入临界区
    Cache->>Cache: 读取仓库版本 JSON 并生成指纹
    T2->>Cache: refresh(profile)
    Cache->>Lock: 等待持有者释放
    Lock-->>T2: 已获得
    T2->>Cache: 查询已有快照
    Cache-->>T1: 返回第一次计算的 List<Entry>
    Cache-->>T2: 返回同一 List<Entry>
```

**图表来源**
- [VersionCacheTest.kt:95-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L95-L135)

#### 协程写法要点

所有用例都以带返回值的测试函数形式声明：`fun xxx() = runBlocking { ... }`。由于 `VersionCache.refresh` 会发起异步操作，直接使用普通 `@Test` 会在异步执行结束前返回，导致断言提前失败。`runBlocking` 阻塞当前测试线程直到协程完成；并发场景再用 `async` 拉起并 `await`，形成“外层串行、内部并发”的可读结构。

**本节来源**
- [VersionCacheTest.kt:1-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L1-L135)

### junit 单元测试及与 androidTest 的隔离

`FCL/src/test/java` 下的测试完全运行在主机 JVM，不参与 APK 打包，也不启动 Android Runtime。它们与 `androidTest` 的隔离体现在三方面：

| 对比项 | `src/test` | `src/androidTest` |
| --- | --- | --- |
| ClassLoader | JVM | Android Dalvik/ART |
| 可用 API | JUnit、Kotlin stdlib、Java Net/IO、Gson | JUnit、`androidx.test.*`、`kotlinx.coroutines`、被测 Android 依赖 |
| 构建产物 | 不进 release/debug APK | 随 `androidTest` APK 部署到设备 |

其中位于 `com.mio.controlconverter` 的 `ControlConverterTest.kt` 虽然处理的是“控制布局”，但它只做 JSON 与数值语义校验，不需要 UI，因此放在 JVM 单测中。同理，`com.tungsten.fcl` 与 `com.tungsten.fclcore` 下的若干 Java 单测只操作字符串、URI、JSON Patch 和重试策略。

代表性单测包括：

- `BMCLAPIRetryPolicyTest.java`：用显式单调纳秒时间驱动慢速节点判定，不依赖真实时钟。
- `FetchTaskBMCLAPIHashTest.java`：验证重定向链上 `x-bmclapi-hash` 的首个有效哈希生效、冲突报错与无效值忽略。
- `BMCLAPIDownloadProviderTest.java`：验证 URL 改写、候选去重与副本数约束。
- `GameComponentTypeTest.java`：校验 `fromPatchId` 往返等价、覆盖率与未知值处理。
- `MultiMCLaunchArgsTest.java`：以参照实现驱动新旧两代 `arguments.game` 拼接一致性回归。
- `FCLGameLauncherTest.java`：验证 `earlyWindowControl` 在不同位置（根/表内）、启用与关闭时的写入规则。

**本节来源**
- [BMCLAPIRetryPolicyTest.java:1-98](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/task/BMCLAPIRetryPolicyTest.java#L1-L98)
- [FetchTaskBMCLAPIHashTest.java:1-78](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/task/FetchTaskBMCLAPIHashTest.java#L1-L78)
- [BMCLAPIDownloadProviderTest.java:1-95](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/download/BMCLAPIDownloadProviderTest.java#L1-L95)
- [GameComponentTypeTest.java:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/game/GameComponentTypeTest.java#L1-L40)
- [MultiMCLaunchArgsTest.java:1-425](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fclcore/mod/multimc/MultiMCLaunchArgsTest.java#L1-L425)
- [FCLGameLauncherTest.java:1-63](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/tungsten/fcl/game/FCLGameLauncherTest.java#L1-L63)

### controlconverter 测试资源的对照语义

`FCL/src/test/resources/controlconverter` 保存了三份 JSON，构成一个完整的“输入 — 期望输出 — 基线布局”对照体系。

| 文件 | 角色 | 作用 |
| --- | --- | --- |
| `test_fcl_layout.json` | 测试输入 | FCL 格式的控制布局，含按钮样式、方向控件、可见性与事件 |
| `output_go.json` | Go 基准期望 | Go 语言侧生成的确定性 ZL 输出，已做 HTML 转义还原 |
| `zl2_default_layout.json` | 真实 ZL2 基线 | ZalithLauncher2 v10 默认布局，用于反向校验 ZL→FCL→ZL 的无损性 |

转换正确性的验证分三类断言：

1. **语义匹配**：将 `test_fcl_layout.json` 作为输入，以 `deterministic = true` 生成输出，与还原后的 Go 结果逐个对象比对，允许使用按 `id`/`uuid` 排序后的结构对比。
2. **字节级匹配**：把 Pretty 编码结果与 Go 输出文本直接相等断言；Go 输出的 `<`、`>`、`&` 需要先还原成 HTML 实体后再比较。
3. **无损往返**：先用 `convertFclToZl` 得到 ZL，再用 `convertZlToFcl` 恢复 FCL，断言视图组、按钮样式名保留与 `ZL Native Default` 注入；随后再次转换为 ZL 时层序收敛，并用 UUID 查找对应层进行首按钮文本与坐标无损比较。

新增一个转换用例的推荐做法是：

1. 在 `controlconverter` 资源目录下增加新的输入 JSON。
2. 若需正向输出基准，则从 Go 版输出导出期望文件或记录关键差异字段；必要时仍做 `unescapeGo` 还原后再比对。
3. 在 `ControlConverterTest.kt` 中新增 `@Test`，读取新资源，选择 `convertFclToZl` 或 `convertZlToFcl`，优先使用对象/列表级别的相等性断言，仅在确实需要字符级回归时使用文本比对。
4. 若引入新的布局元素，需要同步更新 `cloneWithoutButtonStyle` 或 `sortById` 中参与归一化的字段，否则顺序无关的比较会误报差异。

```mermaid
flowchart LR
    A["test_fcl_layout.json<br/>FCL 输入"] -- convertFclToZl<br/>deterministic=true --> B["expected ZL"]
    A -- 经 Go 工具链 --> C["output_go.json<br/>HTML 转义已还原"]
    D["zl2_default_layout.json<br/>真实 ZL2 v10"] -- convertZlToFcl --> E["FCL 表示"]
    E -- convertFclToZl --> F["收敛后的 ZL"]
    B --> G["语义差异定位 firstDiff"]
    C --> G
    F --> H["UUID 层定位 + 首按钮断言"]
```

**图表来源**
- [ControlConverterTest.kt:100-274](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt#L100-L274)
- [output_go.json:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/output_go.json#L1-L200)
- [test_fcl_layout.json:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/test_fcl_layout.json#L1-L200)
- [zl2_default_layout.json:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/zl2_default_layout.json#L1-L200)

**本节来源**
- [ControlConverterTest.kt:1-274](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt#L1-L274)

## 依赖关系分析

```mermaid
graph TB
    subgraph "Gradle 配置"
        Settings["settings.gradle.kts<br/>include :FCL"]
        Build["FCL/build.gradle.kts<br/>testInstrumentationRunner / testBuildType"]
    end
    subgraph "JVM 测试"
        JM["com.tungsten.fclcore.*"]
        MC["com.mio.controlconverter"]
        FL["com.tungsten.fcl.*"]
    end
    subgraph "仪器测试"
        VC["com.mio.cache.VersionCacheTest"]
        TG["com.tungsten.* androidTest"]
    end
    subgraph "外部依赖"
        AX["androidx.test.runner.AndroidJUnitRunner"]
        KC["kotlinx.coroutines"]
        GS["Gson"]
    end
    Settings --> Build
    Build --> AX
    Build --> JM
    Build --> MC
    VM["虚拟机 AndroidJUnitRunner"] --> VC
    VC --> KC
    VC --> AX
    VM --> TG
    MC --> GS
```

**图表来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L100-L140)

测试配置的关键项集中在 `FCL/build.gradle.kts`：

- `testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"`：决定仪器测试如何被发现和执行，同时也决定了 `androidx.test.ext.junit.runners.AndroidJUnit4` 与相关依赖库的版本匹配范围。
- `testBuildType = "fordebug"`：告诉 Android Gradle Plugin 仪器测试与测试 APK 应基于 `fordebug` build type 组装。该 build type 继承 `debug`，设置独立 `applicationIdSuffix`、debug 签名以及 `resValue` 中的 `file_browser_provider` authority，使其与主应用 Provider authority 保持一致。
- `fordebug` build type 还通过 signingConfig 使用 `../debug-key.jks`，与生产 release 构建使用的 `../key-store.jks` 区分，避免因密钥缺失导致测试包无法安装。
- 编译选项开启 `isCoreLibraryDesugaringEnabled = true`，使 `java.time`、`java.util.stream`、`Optional` 等可编译到 `minSdk 26`，从而让 `VersionCacheTest` 中的 `Collectors.toList()` 在低版本 API 上仍然可用。

CI 层的 `build.yml` 暴露四种 architecture 矩阵：`all`、`arm`、`arm64`、`x86`、`x86_65`，每个矩阵设置相同的 keystore 与第三方 API key 环境变量，并分别执行 release 或 debug 构建。PR 与 fork 分支统一走 `assemblefordebug`，仅在仓库所有者为 `FCL-Team` 且不是 PR 事件时才构建 release APK。最终 artifact 路径为 `FCL/build/outputs/apk/*/*`，文件名带有 `app-${arch}` 前缀以便区分。

**本节来源**
- [build.gradle.kts:100-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L100-L180)
- [build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)

## 性能注意事项

| 关注点 | 影响 | 建议 |
| --- | --- | --- |
| 模拟器文件系统 | `mtime` 精度低，频繁写入同一 JSON 可能被误判为“未变” | 参考 `changedVersionJsonRecomputesOnlyThatEntry`，写完后显式调高 `setLastModified` |
| `deleteRecursively` | 测试结束后递归删除可能受限于 I/O 速度 | 把耗时清理放在 `@After`，不要阻塞长时间运行的 `@BeforeClass` |
| 协程测试 | `runBlocking` 会让测试线程一直等待 | 尽量保持协程树扁平，只在真正并发时开 `async` |
| 网络访问 | 单测中应避免真实请求 | `BMCLAPIDownloadProviderTest` 通过静态 URL 与候选列表断言，不发起连接 |
| OAuth / CurseForge key | 属于敏感配置，不应硬编码进版本控制 | 通过 `CURSE_API_KEY`、`OAUTH_API_KEY` 环境变量或 `local.properties` 注入 |
| 控制转换金样 | 大 JSON 体积会影响复制与编码开销 | 新增用例时尽量聚焦最小必要字段，保持资源文件体积可控 |

## 故障排查指南

| 现象 | 常见原因 | 排查步骤 |
| --- | --- | --- |
| `No tests found` | 测试类缺少 `@Test`、包名与 SourceSet 不匹配、类名不以 `Test` 结尾，或仪器测试没有装配 APK | 确认类在对应 `src/test` 或 `src/androidTest` 目录下；仪器测试需先执行 `connectedCheck` 或 assemble `fordebugAndroidTest` |
| `INSTRUMENTATION_RESULT: status=0` | `status=0` 代表 instrumentation 进程退出成功，并不等于测试全部通过；具体通过情况应在 logcat 或 Gradle task 输出中的 `*Result:` 行查看 | 搜索 `INSTRUMENTATION_CODE`、`FAILURES:`、`Tests run:`，或直接查看 `Connected check` 任务日志 |
| 模拟器不可用 | 未启动 AVD、`adb` 未识别设备、或 ABI 与模拟器不匹配 | 用 `./gradlew tasks --all | grep -i device` 列出可用设备；确认 matrix.arch 选择的 ABI 可在设备上运行 |
| instrumentation runner 崩溃 | `testInstrumentationRunner` 与 `androidx.test.ext.junit` 版本不一致、`android.jar` classpath 缺失或签名不一致 | 核对 `libs.versions.toml` 中 `androidxTestExtJunit` 与 `androidxTestRunner` 的版本对应关系；确认 `testBuildType` 使用的是 `fordebug` |
| `assertSame` 意外失败 | 被测实现退化为每次新建对象 | 先打印 `System.identityHashCode`，再回到实现处检查指纹判断是否短路或快照未复用 |
| `changedVersionJsonRecomputesOnlyThatEntry` 随机失败 | 模拟器 `mtime` 粒度不足 | 确保 `setLastModified` 写入的未来时间大于当前时间；必要时增大偏移量 |
| 转换测试因顺序报错 | 列表顺序未被归一化 | 使用 `sortById` 后比较，并把样式名、`style`、`joystickStyleId`、`directionList` 这类不稳定字段剥离 |
| `goldenFclToZlByteMatch` 失败 | Go 输出含 HTML 转义实体 | 断言前先调用 `unescapeGo` 还原 `<`、`>`、`&` |
| CI 构建时间过长 | 四套架构并行下载 SDK 与解压 NDK | 保持 `matrix.fail-fast: false`，但可在 PR 中只触发 `all` 或当前目标 ABI 的矩阵项 |

常用测试命令如下：

| 目的 | 命令 |
| --- | --- |
| 运行全部 JVM 单元测试 | `./gradlew test` |
| 在已连接设备上运行仪器测试 | `./gradlew connectedAndroidTest` |
| 仅组装 fordebug 仪器测试 APK | `./gradlew FCL:assembleFordebugAndroidTest` |
| 针对单个测试类执行 | `./gradlew FCL:testDebugUnitTest --tests "com.mio.controlconverter.ControlConverterTest"` |
| 按架构构建发布产物 | `./gradlew assemblerelease -Darch=arm64 --no-daemon` |
| 按架构构建调试产物 | `./gradlew assemblefordebug -Darch=all --no-daemon` |

**本节来源**
- [build.gradle.kts:100-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L100-L160)
- [build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [ControlConverterTest.kt:190-274](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt#L190-L274)

## 结论

FoldCraft Launcher 的测试策略体现了三层分工：**JVM 单测负责确定性语义与兼容层，instrumentation 测试负责 Android 生命周期、文件系统与并发缓存，CI 矩阵则在多种 ABI 上重复拼装流程**。`VersionCacheTest` 的五条用例把“全量填充、指纹复用、增量重算、失效重建、并发合并”拆成可独立复现的断言；`ControlConverterTest` 用 Go 确定性与真实 ZL2 布局双重基线锁定控制布局转换的正确性；Gradle 配置则通过 `AndroidJUnitRunner`、`fordebug` 与 desugaring 把三者的运行环境统一起来。

新增测试时应遵循以下约定：

1. 不需要 Android 框架的用例一律放入 `FCL/src/test/java`；需要 `Context`、`CacheDir`、协程调度的用例放入 `FCL/src/androidTest`。
2. 断言优先使用 JUnit 原生 `Assert`；涉及 JSON 时用对象相等性比较，仅在确实需要字符回归时使用字符串相等断言。
3. 避免真实网络请求与 OAuth/CurseForge API key，使用 URL 字符串、HTTP 头模拟与资源金样完成验证。
4. 模拟器测试中写入的文件要主动处理 `mtime`，并在 `@After` 中调用 `VersionCache.invalidate` 与目录清理，保证测试之间绝对独立。
5. 新增转换用例时同步维护 `sortById` 与风格剥离逻辑，并尽量保持金样文件精简。

这套组合既能快速发现回归，又能在 CI 中对不同处理器架构重复验证产物完整性，是比较适配大型混合 Android/Native 项目的测试组织方式。