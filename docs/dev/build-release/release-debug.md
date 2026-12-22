---
title: "发布与调试"
sidebar_label: "发布与调试"
---

# 发布与调试

<cite>

**本文档引用的文件**
- [.github/workflows/build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [.github/workflows/sync-version-map.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml)
- [.github/workflows/release.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [version_map.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json)
- [.gitignore](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.gitignore)
- [FCL/src/main/AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)
- [FCL/src/main/res/values/strings.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/res/values/strings.xml)
- [docs/source-reading/12-build-manifest-jni-res.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md)

</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能注意事项](#性能注意事项)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)

## 简介

本章面向 FoldCraftLauncher 的维护者与贡献者，聚焦「签名、产物发布与开发者调试」三个主题。内容覆盖 CI 构建管线、环境变量与密钥来源优先级、双 SigningConfig、`version_map.json` 数据契约、多 ABI 产物合并策略，以及 logcat 过滤器、native crash 堆栈读取流程、启动链路关键日志节点和常见失败排查清单。目标是让读者在不阅读大量源码的情况下，也能完成一次可复现、可追溯、可回滚的发布。

## 项目结构

与发布和调试直接相关的文件主要分布在仓库根、`.github/workflows` 与 `FCL` 模块三条路径：

```mermaid
graph TB
    Root["仓库根"]
    GH[".github/workflows"]
    FCL["FCL 模块"]
    
    Root --> WFBuild[".github/workflows/build.yml"]
    Root --> WFSync[".github/workflows/sync-version-map.yml"]
    Root --> WFRelease[".github/workflows/release.yml"]
    Root --> VMap["version_map.json"]
    Root --> GradleProps["gradle.properties"]
    Root --> Ignore[".gitignore"]
    
    GH --> WFBuild
    GH --> WFSync
    GH --> WFRelease
    
    FCL --> BuildGradle["FCL/build.gradle.kts"]
    FCL --> Manifest["src/main/AndroidManifest.xml"]
    FCL --> Strings["src/main/res/values/strings.xml"]
    
    WFBuild --> BuildGradle
    WFSync --> VMap
    WFRelease --> WFBuild
    BuildGradle --> Manifest
```

**图示来源**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)
- [.github/workflows/release.yml:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml#L1-L38)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

**章节来源**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)
- [.github/workflows/release.yml:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml#L1-L38)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

## 核心组件

本节按发布管线中的关键对象逐一说明。

### 发布管线总览（build.yml）

`build.yml` 定义了名为 `build` 的任务，其 `strategy.matrix.arch` 包含五个分支：`all`、`arm`、`arm64`、`x86`、`x86_64`。`fail-fast: false` 保证某一个架构构建失败时其他架构仍能继续执行，便于一次性收集全部结果而非在首个失败处中断。

三个 secrets 通过 `env` 块注入到每个 job 中：`FCL_KEYSTORE_PASSWORD`、`CURSE_API_KEY`、`OAUTH_API_KEY`。这些变量随后被构建脚本通过 `System.getenv()` 读取，用于 keystore 签名与第三方 API key 注入。

两条分支条件判断决定了实际调用的 Gradle task：

| 条件 | 触发方式 | 执行的 task | 用途 |
|---|---|---|---|
| `github.repository_owner == 'FCL-Team' && github.event_name != 'pull_request'` | push / workflow_dispatch（同仓库非 PR） | `assemblerelease -Darch=${{ matrix.arch }} --no-daemon` | 生成带正式签名的 release APK |
| `github.repository_owner != 'FCL-Team' || github.event_name == 'pull_request'` | fork 或 PR | `assemblefordebug -Darch=${{ matrix.arch }} --no-daemon` | 生成带 debug 签名的测试 APK |

最终通过 `actions/upload-artifact@v6` 将 `FCL/build/outputs/apk/*/*` 下的所有 APK 以 `app-${matrix.arch}` 为名上传为构建制品。

**章节来源**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)

### 环境变量与密钥来源优先级

构建脚本在 Android 配置块顶部先检查 `local.properties` 是否存在并加载；随后通过 `System.getenv()` 与 `localProperty` 属性做两次级联取值：

- `pwd = System.getenv("FCL_KEYSTORE_PASSWORD") ?: localProperty?.getProperty("pwd")`
- `curseApiKey = System.getenv("CURSE_API_KEY") ?: localProperty?.getProperty("curse.api.key")`
- `oauthApiKey = System.getenv("OAUTH_API_KEY") ?: localProperty?.getProperty("oauth.api.key")`

同时，`arch` 属性的解析顺序是：命令行 `-Darch` → `local.properties` 中的 `arch`（默认 `"all"`）→ `System.getProperty("arch", "all")`。当本地为 `arm64` 时显式写回 `System.setProperty("arch", "arm64")`，使后续 Gradle 逻辑（如 `splits` 与 `filterJreAssets`）感知到架构变化。

由此形成三层回退链：**命令行 `-D` 参数 > local.properties > `System.getenv()` / 默认值**。由于 `gradle.properties` 中已设置 `org.gradle.jvmargs=-Xmx2048m`，可通过 `gradle.properties` 覆盖 JVM 堆大小，但不会覆盖构建脚本的 `System.getProperty`。

**安全要求**：`.gitignore` 必须排除 `local.properties` 与任何 keystore 文件（见下文「产物位置与合并发布注意事项」一节末尾的安全提醒），否则私钥可能意外进入仓库。

**章节来源**
- [FCL/build.gradle.kts:1-80](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L80)
- [.gitignore:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.gitignore#L1-L38)

### 签名配置与 minSdk 理由

`FCL/build.gradle.kts` 定义了两个 `SigningConfig`：

| 配置名 | storeFile | keyAlias | 用途 |
|---|---|---|---|
| `FCLKey` | `../key-store.jks` | `FCL-Key` | release / debug |
| `FCLDebugKey` | `../debug-key.jks` | `FCL-Debug` | fordebug |

两者均通过 `configureEach` 统一关闭 v1、开启 v2 + v3 签名方案，对应注释说明 `minSdk 26 ≥ 24`，因此 v1 签名不再必要，统一启用 v2/v3 以获得更高的安装性能与完整性校验能力。

三个 buildType 的签名约定：

| buildType | signingConfig | 特殊行为 |
|---|---|---|
| `release` | `FCLKey` | `isMinifyEnabled = false` |
| `debug` | `FCLKey` | `isMinifyEnabled = false` |
| `fordebug` | `FCLDebugKey` | 继承 `debug`，追加 `applicationIdSuffix = ".debug"` 与 `resValue("string","file_browser_provider","com.tungsten.fcl.debug.provider")` |

`fordebug` 的三个关键点：其一，`applicationIdSuffix` 使安装包与应用 ID 变为 `com.tungsten.fcl.debug`，从而可与正式版并存于同一台设备；其二，`resValue` 把 `file_browser_provider` 指向带 `.debug` 后缀的 authority，避免 `String.replace` 替换失效；其三，它与 `FileProvider` 的 authority 必须保持一致——`AndroidManifest.xml` 中 FileProvider 声明的 authorities 是 `${applicationId}.provider`，而代码侧多处通过 `R.string.file_browser_provider` 取得该值（更新下载、Terracotta 日志分享、控制器上传等）。若 `fordebug` 下该 resValue 未同步为 `.debug` 后缀，则运行时抛 `IllegalArgumentException`。

关于 `minSdk`，文档描述为 `minSdk 26 ≥ 24`，即实际配置目标不低于 26，这使得 v1 签名可以安全关闭。

**章节来源**
- [FCL/build.gradle.kts:60-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L120)
- [FCL/src/main/AndroidManifest.xml:182-189](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L182-L189)
- [FCL/src/main/res/values/strings.xml:1636](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/res/values/strings.xml#L1636)
- [docs/source-reading/12-build-manifest-jni-res.md:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L1-L58)

### version_map.json 数据结构与同步机制

`version_map.json` 是一个 JSON 数组，每条记录对应一次发布：

| 字段 | 类型 | 含义 |
|---|---|---|
| `type` | string | 发布类型，当前值为 `"release"` |
| `versionCode` | int | 数值版号，与 `defaultConfig.versionCode` 一致 |
| `versionName` | string | 字符串版号（如 `1.3.5.3`），与 `defaultConfig.versionName` 一致 |
| `date` | string | 发布日期，格式 `yyyy.MM.dd` |
| `description[]` | array of `{lang, text}` | 多语言变更说明，`lang` 取 `en` / `zh_CN`，`text` 为换行分隔的正文 |
| `netdiskUrl` | string | 网盘直链备用地址 |
| `url` | string | GitHub Release 中的 APK 下载地址 |

更新时机：`FCL/build.gradle.kts` 注册的 `updateMap` 任务会遍历该行文本，遇到含 `versionCode` 的行用 `android.defaultConfig.versionCode` 正则替换数值，含 `versionName` 的行用 `defaultConfig.versionName` 替换，含 `date` 的行用 `SimpleDateFormat("yyyy.MM.dd").format(Date())` 更新，含 `url` 的行同样把版本号写入 URL 段。注意其实现使用简单正则替换而非 JSON 解析，因此修改 `version_map.json` 时应保持字段顺序不变，否则 `url` 行的匹配可能错位。

同步到镜像仓库由 `.github/workflows/sync-version-map.yml` 负责：它监听 `main` 分支上对 `version_map.json` 的 push 或手动触发的 `workflow_dispatch`，先在 Python 端做 JSON 语法校验，再克隆 `FCL-Team/FCL-Repo` 并把 `version_map.json` 拷贝为 `res/version_map.json`（大陆用户检测更新的镜像数据源）。为防止并发踩踏，脚本使用 `concurrency.group: sync-version-map` 取消进行中实例，仅在 diff 非空时才 commit 并 push。

**章节来源**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [FCL/build.gradle.kts:330-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L330-L373)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)

### 产物位置与多 ABI 合并策略

`splits.abi` 在 `arch != "all"` 时启用并按 `arch` 映射 include 单一 ABI；`androidComponents.onVariants` 中把产物文件名重命名为 `FCL-{buildType}-{versionName}-{abi}.apk`。因此在 `FCL/build/outputs/apk/*/*` 下，产物按 `buildType` 与 ABI 分层，例如 `debug/app-debug-1.3.5.3-arm64-v8a.apk`、`release/app-release-1.3.5.3-all.apk`。

需要注意的两点：

1. **ABI 分割与打包体积**：开启 `splits.abi` 后，只保留指定 ABI 对应的 native 库（`jniLibs/arm64-v8a` 等）与 assets 下的 LWJGL/JNA natives，从而显著减小单包体积。但这也意味着一个用户需要多次分发才能覆盖全平台——通常建议对外提供 `all` 全 ABI 包与 `arm64` 精简包两个渠道。
2. **assets 内非 target ABI 的删除**：LWJGL 与 JNA natives 以 aar assets 形式入包，不走 AGP 的 `abiFilters`，因此构建会在 `mergeAssets` 的 `doLast` 阶段递归扫描 `app_runtime/lwjgl/<版本>/natives` 与 `app_runtime/jna/<版本>/natives`，删除所有名字不等于目标 abi 的子目录，并逐条打印 `删除非目标架构 natives:` 日志。

**资源残留风险**：`filterJreAssets` 使用了自定义 Sync 任务，其 up-to-date 检查不包含 copy spec 的过滤规则，因此脚本显式声明了 `inputs.property("arch", arch)`，使切换架构时任务重跑。同理，`mergeAssets` 也通过 `inputs.property("lwjglArch", arch)` 声明输入。缺少这些声明会导致切换架构后残留上一架构的 JRE/natives 文件。

此外，`packaging.jniLibs.useLegacyPackaging = true` 与 `pickFirsts += listOf("**/libbytehook.so")` 用于解决重复 so 冲突；`externalNativeBuild` 指向 `src/main/jni/CMakeLists.txt`，STL 设为 `c++_shared`，NDK 版本固定为 `27.0.12077973`。

**章节来源**
- [FCL/build.gradle.kts:140-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L140-L200)
- [FCL/build.gradle.kts:201-300](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L201-L300)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)

### 开发者调试技巧

#### logcat 过滤器

推荐按 TAG 分段过滤，常用关键字如下：

| 关键字 | 含义 |
|---|---|
| `com.tungsten.fcl` | FCL 主程序全部日志 |
| `fclauncher` | 启动器层日志 |
| `fcl.core` | 核心引擎日志 |
| `nio.zipfs` | ZipFileSystem（内置 jar 解包）日志 |
| `Crash` / `crash` | 崩溃页与崩溃报告相关输出 |

Android 设备的 logcat 支持多关键词并列查询（如 `*FCL:com.tungsten.fcl fclauncher fcl.core nio.zipfs`），可搭配 `--pid` 限定进程以便区分 `:jvm` 与 `:crash` 子进程。

#### native crash 堆栈读取流程

崩溃处理采用独立进程模型：

```mermaid
sequenceDiagram
    participant JVM as "主进程 (fclauncher)"
    participant CrashProc as ":crash 进程"
    participant Scanner as "CrashesList"
    participant UI as "CrashReportActivity"
    
    Note over JVM: 原生线程出现致命错误(abort/segfault)
    JVM->>CrashProc: 通过 CrashReporterInitProvider 拉起 :crash 进程
    Cras hProc->>Scanner: 扫描日志目录查找 hs_err / native 异常
    Scanner-->>CrashProc: 返回崩溃条目列表
    CrashProc->>UI: 打开崩溃报告页面
    UI->>UI: 流式扫描日志建立行索引，按需读取并按行展示
    UI->>UI: 提取 Fabric 报错区块与 hs_err 路径
    UI-->>User: 显示可滚动长崩溃栈
```

关键设计点：崩溃日志不是整文件读入内存，而是**流式扫描 → 建立行索引 → 虚拟列表按需读取**，这样即使日志体积极大也不会导致二次 OOM 或黑屏闪退。UI 侧同时从扫描结果中抽取 Fabric 错误块与 `hs_err` 路径，方便快速定位。

#### FCL 启动链路的关键日志节点

从启动到游戏运行的关键节点依次是：`Splash` → `Eula/RuntimeFragment` → `enterLauncher` → `RendererManager` → `JavaManager` → `Controllers` → `ConfigHolder.init` → `MainActivity` → `JVMActivity` → `FCLBridge.execute` → `native VMLauncher`。在 logcat 中逐层筛选这些节点，可以快速判断卡死发生在 UI 初始化、渲染层、Java 环境准备还是原生 VM 启动环节。

**章节来源**
- [docs/source-reading/12-build-manifest-jni-res.md:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L1-L58)
- [FCL/src/main/AndroidManifest.xml:172-193](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L172-L193)

## 架构总览

下图把 CI 构建、本地构建、产物产出与版本同步串联起来：

```mermaid
flowchart TD
    Start(["推送 / 触发 workflow"]) --> Decide{"是否 FCL-Team 仓库<br/>且非 pull_request?"}
    Decide -->|是| AssembleRelease["assemblerelease -Darch=<arch>"]
    Decide -->|否| AssembleDebug["assemblefordebug -Darch=<arch>"]
    AssembleRelease --> Artifacts["上传 artifact: app-<arch>"]
    AssembleDebug --> Artifacts
    Artifacts --> Publish{"有 tag 推送到 main?"}
    Publish -->|是| DownloadArtifacts["下载全部 apk"]
    DownloadArtifacts --> Release["softprops/action-gh-release"]
    Release --> Done([发布完成])
    Publish -->|否| End([结束])
    VMapUpdate(["编辑 version_map.json"]) --> ValidateJson["python3 json.tool 校验"]
    ValidateJson --> SyncMirror["cp 到 FCL-Repo/res/version_map.json"]
    SyncMirror --> MirrorDone([镜像更新])
```

**图示来源**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [.github/workflows/release.yml:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml#L1-L38)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)

## 详细组件分析

### 组件一：构建签名与变体矩阵

```mermaid
classDiagram
    class SigningConfigs {
        +FCLKey
        +FCLDebugKey
        +enableV1Signing=false
        +enableV2Signing=true
        +enableV3Signing=true
    }
    class BuildTypes {
        +release
        +debug
        +fordebug
    }
    class Splits {
        +abiEnable
        +archInclude
    }
    class VersionMap {
        +type
        +versionCode
        +versionName
        +date
        +description[]
        +netdiskUrl
        +url
    }
    class FilterTasks {
        +filterJreAssets
        +mergeAssets
        +updateBuiltinJarSha1
    }
    
    BuildTypes --> SigningConfigs : 引用
    Splits --> BuildTypes : 作用于变体
    VersionMap --> FilterTasks : updateMap 回写
    FilterTasks --> BuildTypes : 按 arch 裁剪产物
```

**图示来源**
- [FCL/build.gradle.kts:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L200)
- [FCL/build.gradle.kts:330-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L330-L373)

**章节来源**
- [FCL/build.gradle.kts:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L200)

### 组件二：JRE 资产过滤算法

`filterJreAssets` 是一个继承自 `Sync` 的自定义任务，其核心决策如下：

```mermaid
flowchart TD
    Entry(["filterJreAssets 执行"]) --> ReadArch["读取 System.getProperty('arch','all')"]
    ReadArch --> IsAll{"arch == all ?"}
    IsAll -->|是| CopyAll["copy src/main/jreAssets 原样到 outputDir"]
    IsAll -->|否| ExcludeBin["exclude bin-* 除 bin-<arch>.tar.xz 外的文件"]
    ExcludeBin --> KeepVersion["保留 version 与 universal.tar.xz"]
    KeepVersion --> Output(["输出裁剪后的 assets"])
    CopyAll --> Output
```

该算法的意义在于：运行时需要 `version` 与 `universal.tar.xz`（两者都需要），而仅 `bin-<arch>.tar.xz` 才是当前 CPU 可用；其余架构包属于冗余体积。由于 Sync 的 up-to-date 检查不识别 copy spec 过滤条件，必须显式声明 `inputs.property("arch", arch)`，否则切换架构不会重跑任务，从而导致旧架构文件残留。

**图示来源**
- [FCL/build.gradle.kts:205-235](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L205-L235)

**章节来源**
- [FCL/build.gradle.kts:205-235](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L205-L235)

### 组件三：mergeAssets 后裁剪 natives

`androidComponents.onVariants` 中通过 `afterEvaluate` 获取对应 variant 的 `merge<VariantName>Assets` 任务，并在 `doLast` 中完成两步裁剪：

1. 解析 LWJGL 版本列表：正则扫描 `libs/lwjgl-*-natives-release.aar` 的文件名，动态推导版本集合，避免新增版本忘记同步。
2. 遍历 `app_runtime/lwjgl/<版本>/natives` 与 `app_runtime/jna/<版本>/natives`，删除名字不等于目标 abi 的子目录。

该任务的输入通过 `inputs.property("lwjglArch", arch)` 声明，保证 `arch` 变化时任务重跑。

**章节来源**
- [FCL/build.gradle.kts:245-300](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L245-L300)

### 组件四：版本号同步与更新任务

`updateMap` 任务读取根目录 `version_map.json`，逐行进行正则替换，涉及四个字段：`versionCode`（数字）、`versionName`（点分十进制）、`date`（`yyyy.MM.dd`）、`url`（版本号片段）。由于是纯文本替换而非 JSON 解析，字段顺序一旦改变就可能导致 `url` 行匹配错误，因此在人工维护时必须保持现有键名与排列顺序。

同步流程则由 `sync-version-map.yml` 驱动：push `main` 分支上的 `version_map.json` 或手动触发 → Python 做 `json.tool` 合法校验 → 克隆 `FCL-Team/FCL-Repo` → `cp` 为 `res/version_map.json` → 仅在 diff 非空时 commit 并 push。`concurrency` 组保证了高并发 push 场景下的幂等性。

**章节来源**
- [FCL/build.gradle.kts:330-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L330-L373)
- [.github/workflows/sync-version-map.yml:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/sync-version-map.yml#L1-L51)
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)

### 组件五：CI 本地复现方法

由于 `build.yml` 的分支条件是 `github.repository_owner == 'FCL-Team'`，本地无法直接走 CI 分支判断，但可以用以下等价步骤复现：

| 步骤 | 命令 / 操作 |
|---|---|
| 设置 keystore 密码 | `export FCL_KEYSTORE_PASSWORD=你的密码` |
| 指定架构 | `-Darch=all`（或 `arm`/`arm64`/`x86`/`x86_64`） |
| 正式构建 | `./gradlew assembleRelease -Darch=all --no-daemon` |
| Debug 构建 | `./gradlew assembleFordebug -Darch=all --no-daemon` |
| 查看构建报告 | 构建完成后打开生成的 HTML 报告 |

若要在本地完全模拟 CI 的 `fail-fast: false` 语义，需要逐个 run `./gradlew assemblerelease -Darch=arm --no-daemon` 等五个命令，任一失败都不应中断其余任务。

**章节来源**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)

## 依赖关系分析

构建期依赖主要集中在 `FCL/build.gradle.kts` 的 `dependencies` 与根级 `settings.gradle.kts`：

```mermaid
graph LR
    App[":FCL"] --> KSP["Room KSP 注解处理器"]
    App --> ZipFs[":ZipFileSystem"]
    App --> Terra[":Terracotta"]
    App --> FileTree["FCL/libs/*.jar & *.aar"]
    App --> Desugar["coreLibraryDesugaring (java.time 脱糖)"]
    App --> CMake["externalNativeBuild: jni/CMakeLists.txt"]
    CMake --> NDK["NDK 27.0.12077973"]
```

其中 LoomGL、NG-GL4ES、Kopper-Zink、spirv-cross、openal-soft、SDL 均以 aar 形式存在于 `FCL/libs/`，并通过 `implementation(fileTree(...))` 引入。CMake 使用 `c++_shared` STL，因此 libstdc++ 会随 APK 分发。

**图示来源**
- [FCL/build.gradle.kts:300-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L300-L330)
- [docs/source-reading/12-build-manifest-jni-res.md:50-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L50-L58)

**章节来源**
- [FCL/build.gradle.kts:300-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L300-L330)

## 性能注意事项

- **Gradle 内存上限**：`gradle.properties` 中 `org.gradle.jvmargs=-Xmx2048m`，在 CI 上配合 `--no-daemon` 使用，避免守护进程积累增量缓存膨胀。本地构建较大项目时可适当调大（如 `-Xmx4g`），但仍建议在 `--no-daemon` 模式下执行，以避免 daemon 状态污染。
- **构建缓存**：CI 启用了 `actions/setup-java` 的 gradle cache，相同 commit 第二次构建会复用已安装的依赖，显著缩短时间。
- **ABI 分割收益**：只对目标 ABI 打包 native 库与 LWJGL/JNA natives，体积可减少数倍。若业务需要单包全覆盖，可使用 `arch=all`。
- **R8 混淆开关**：`release` 与 `debug` 均设置了 `isMinifyEnabled = false`，因此产物未经 R8 压缩。生产场景如需启用混淆，需确认 `desugar_jdk_libs` 与 R8/D8 版本的兼容性，参见「常见失败排查清单」。

[本节为通用性能建议，不直接分析具体源文件]

## 故障排查指南

### 常见失败排查清单

| 现象 | 可能原因 | 排查 / 修复方向 |
|---|---|---|
| JDK 17 缺失 | 环境中没有 JDK 17，或 `compileOptions.sourceCompatibility` / `kotlin.jvmTarget` 指向 17 但编译环境不同 | 在 CI 使用 `actions/setup-java@v5` 的 `java-version: 17`；本地用 `jenv` 或 SDKMAN 安装 JDK 17 |
| NDK 27 版本不符 | `ndkVersion` 硬编码为 `27.0.12077973`，与系统已装版本不一致 | 用 NDK manager 安装精确版本，或在 `local.properties` 指定 `ndk.dir` |
| 签名 jar 失效 | `key-store.jks` / `debug-key.jks` 过期或不可信 | 重新生成或修复 keystore；检查 alias 是否与 `FCL-Key` / `FCL-Debug` 一致 |
| 资源过滤残留旧 JRE 包 | `filterJreAssets` 未重跑，切架构后仍保留上一架构文件 | 清理构建目录后重建；确保 `inputs.property("arch", arch)` 生效 |
| R8 / desugar 不匹配 | `NoSuchMethodError` 由 `desugar_jdk_libs` 与 R8 版本不匹配引起 | 升级 D8/R8 至与 Kotlin 编译器匹配的兼容版本（根 buildscript 已强制覆盖 R8） |
| 签名失败（keystore password 为空） | `FCL_KEYSTORE_PASSWORD` 未注入，`local.properties` 也无 `pwd` | CI 配置 secret；本地补 `pwd=` |
| 签名失败（alias 不存在） | keystore 中无 `FCL-Key` 或 `FCL-Debug` | 用 `keytool -list` 核对 alias 名称 |
| 签名失败（v2/v3 证书不一致） | v2 与 v3 使用的证书指纹不同 | 统一 keystore 与密码，保证 `FCLKey` 的 v2/v3 均由同一份 private key 生成 |
| 构建卡死 | Gradle daemon 占用过多内存或磁盘 IO 等待 | 加 `--no-daemon`；适当增大 `org.gradle.jvmargs` 的 `-Xmx`；清理 `.gradle/caches` |
| `IllegalArgumentException` 报 provider authority 不匹配 | `file_browser_provider` 与 FileProvider authority 不一致 | 确认 `fordebug` 下 resValue 的 suffix 与 `${applicationId}.provider` 对齐 |
| `updateMap` 写入破坏 JSON | 字段顺序被改动，`url` 行正则匹配错位 | 保持 `version_map.json` 的键名与先后顺序不变，优先使用脚本更新 |

### 常用命令速查表

| 目的 | 命令 |
|---|---|
| 完整发布构建（全架构） | `./gradlew assembleRelease -Darch=all --no-daemon` |
| 指定 ABI 构建 | `./gradlew assembleRelease -Darch=arm64 --no-daemon` |
| Debug 构建（可安装共存） | `./gradlew assembleFordebug -Darch=all --no-daemon` |
| 清理产物 | 删除 `FCL/build` 与 `.cxx` 目录后重建 |
| 更新内置 jar 校验值 | `./gradlew updateBuiltinJarSha1` |
| 更新 root `version_map.json` | `./gradlew updateMap` |
| 查看构建报告 | 构建结束后浏览器打开生成的 HTML 报告路径 |
| 本地验证签名 | 构建 `fordebug` 后在设备上比对 `ApplicationInfo.packageName` 是否为 `com.tungsten.fcl.debug` |

### CI 本地复现方法

```mermaid
flowchart TD
    A["安装 JDK 17 与 NDK 27.0.12077973"] --> B["导出 FCL_KEYSTORE_PASSWORD"]
    B --> C["在 local.properties 中设置 pwd 等字段"]
    C --> D["逐个执行五个 arch 的 assembleRelease"]
    D --> E{"全部成功?"}
    E -->|是| F["对比产物: ls FCL/build/outputs/apk -R"]
    E -->|否| G["根据失败信息定位: JDK / NDK / keystore / filterJreAssets 重跑"]
    F --> H["验证 APK: zipinfo 观察 jniLibs 与 assets 是否只剩目标 ABI"]
    G --> D
```

**图示来源**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [FCL/build.gradle.kts:60-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L200)

**章节来源**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [FCL/build.gradle.kts:60-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L373)
- [.gitignore:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.gitignore#L1-L38)
- [docs/source-reading/12-build-manifest-jni-res.md:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/12-build-manifest-jni-res.md#L1-L58)

## 结论

FoldCraftLauncher 的发布与调试体系围绕三条主线组织：**构建矩阵 × 签名配置 × 资产过滤**。理解 `build.yml` 的两套分支条件、`FCL/build.gradle.kts` 的 `System.getProperty("arch")` 解析链、`filterJreAssets` / `mergeAssets` 的输入声明义务，以及 `version_map.json` 与 `sync-version-map.yml` 的文本级同步语义，即可独立完成从本地开发到线上发布的完整闭环。调试侧则以独立的 `:crash` 进程、流式日志扫描与按 TAG 分段过滤为主要手段，配合 `Splash → enterLauncher → RendererManager → JavaManager → Controllers → ConfigHolder → MainActivity → JVMActivity → FCLBridge → native VMLauncher` 的启动链路日志节点，能够准确定位从 UI 到原生 VM 的任意一层异常。

[本节为总结性内容，不直接分析具体源文件]