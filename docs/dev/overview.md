---
title: "项目总览"
sidebar_label: "项目总览"
---

# 项目总览

<cite>

**本文档引用的文件**
- [README.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [FCL/src/main/AndroidManifest.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml)
- [.github/workflows/build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [.github/workflows/release.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml)
- [docs/source-reading/01-fclcore-task-event-launch.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md)

</cite>

## 目录

1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心特性与定位](#核心特性与定位)
4. [目标平台与系统要求](#目标平台与系统要求)
5. [关键术语表](#关键术语表)
6. [开源协议与贡献渠道](#开源协议与贡献渠道)
7. [后续章节导航](#后续章节导航)

## 引言

Fold Craft Launcher 是 FCL-Team 面向 Android 平台开发的 `Minecraft: Java Edition` 启动器。项目公开说明其核心价值是「基于 HMCL 的核心功能，使用 Amethyst-Android 后端」，让用户在移动设备上安装、管理与运行多种版本的 Minecraft Java 版游戏以及模组加载环境。

它同时扮演两个角色：

- **用户应用**：提供版本浏览、资源下载、配置管理、UI 界面、控制布局等启动器能力；
- **Android 应用容器**：通过 Native 层与 JVM 进程配合，把 LWJGL、渲染驱动、输入事件、音频栈等资源桥接到 Android 运行时。

本仓库采用 Gradle 多模块组织，包含 Android 应用模块、LWJGL 本地库适配模块、Terracotta 联机模块封装和 ZipFileSystem 移植模块。Gradle 根项目和子模块共享 Kotlin、AGP、KSP 等插件版本，并在 GitHub Actions 中对多个 CPU ABI 执行构建或发布流程。

**节内来源**
- [README.md:14-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L14-L30)
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [.github/workflows/build.yml:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L20)

## 项目结构

仓库采用「应用模块 + 辅助 Gradle 模块」的扁平组织方式。顶层仅保留通用 Gradle 插件声明，真正的应用逻辑集中在 `FCL` 模块中。LWJGL、Terracotta 和 ZipFileSystem 作为独立 Gradle 模块引入，便于按版本号或职责单独维护。

```mermaid
graph TB
    Root["Gradle 根工程<br/>Fold Craft Launcher"] --> Settings["settings.gradle.kts<br/>模块清单与仓库源"]
    Root --> Build["build.gradle.kts<br/>R8 与插件集中声明"]
    Root --> Properties["gradle.properties<br/>Gradle JVM 参数与 AndroidX 选项"]

    Root --> FCL["FCL<br/>Android 应用模块"]
    Root --> LWJGL["LWJGL<br/>LWJGL 3.3.3 与 3.4.1 本地代码适配"]
    Root --> Terracotta["Terracotta<br/>EasyTier 联机 JNI 封装"]
    Root --> ZipFileSystem["ZipFileSystem<br/>OpenJDK zipfs 移植"]

    FCL --> ComPackage["com.mio 包<br/>应用入口与业务组件"]
    FCL --> CorePackage["tungsten.fclcore<br/>任务、事件与启动核心"]
    FCL --> LibraryPackage["tungsten.fcllauncher<br/>FCLLibrary 能力"]
    FCL --> JNI["jni<br/>C/C++、JNI 接口与原生库"]
    FCL --> Resources["assets / res<br/>资源与多语言"]
```

**图表来源**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

### 主要目录含义

| 路径 | 作用 |
|---|---|
| `FCL/src/main/java` | Kotlin 与 Java 应用源码，包括 `com.mio`、`org.tungsten.fcl`、`org.tungsten.fclcore` 等包 |
| `FCL/src/main/jni` | C/C++ 源码、JNI 头文件和 CMake 构建配置，连接 Android、OpenGL/EGL、虚拟鼠标、JRE 拉起等 |
| `FCL/src/main/jreAssets` | 内置多版本 JRE 压缩资源，构建时按架构过滤 |
| `FCL/src/main/assets` | 应用资源，如控制器、游戏相关资产、法律信息等 |
| `FCL/src/main/res` | Android 资源、主题、布局和多语言资源 |
| `FCL/libs` 与 `schema` | 依赖资源和 Room 数据库迁移定义 |
| `LWJGL` | LWJGL 3.3.3 与 3.4.1 的版本化 Android 适配模块 |
| `Terracotta` | Terracotta 联网方案的 JNI 封装模块 |
| `ZipFileSystem` | OpenJDK `zipfs` 的 `java.nio.file.spi.FileSystemProvider` 移植模块 |
| `docs` | 源码阅读文档、Weblate 翻译说明 |
| `.github/workflows` | GitHub Actions 构建、发布与清理脚本 |

**节内来源**
- [settings.gradle.kts:20-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L20-L29)
- [README.md:90-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L90-L130)

## 核心特性与定位

### 产品定位

FCL 是 Android 平台的 Minecraft Java 版启动器。其公开定位可以概括为三部分：

1. 基于 HMCL 移植而来的核心功能体系；
2. 使用 Amethyst-Android（PojavLauncher 的 Android fork）实现 JVM 启动与渲染后端；
3. 面向 Android 用户的完整 Java 版体验，包括模组加载器和全版本运行。

这意味着用户既不需要在 Android 上直接部署复杂的外部 Java 开发工具链，也不需要为每个游戏版本手动准备运行环境；启动器负责生命周期编排、资源管理和与游戏进程交互的关键流程。

### 已确认核心特性

根据公开文档与构建配置，可归纳为以下能力：

| 类别 | 特性 |
|---|---|
| 游戏版本 | Release、Classic、Snapshot 等全版本支持 |
| 模组生态 | Forge、NeoForge、LiteLoader、OptiFine、Fabric、Quilt、Cleanroom |
| Java 环境 | 内置 Java 8、Java 17、Java 21、Java 25 运行时，并支持导入自定义 Java |
| 输入 | 虚拟鼠标、自定义按键映射、手柄重映射 |
| 控制布局 | FCL 与 ZalithLauncher2 控制布局双向转换 |
| 图形与光影 | VirGL、Zink、MG 等渲染后端与对应光影方案 |
| 资源管理 | 模组、整合包、材质包、光影、存档的动态管理 |
| 外观 | 主题定制与国际化 |
| 扩展机制 | 渲染器插件化与驱动插件化 |

其中，JVM 启动由 Amethyst-Android 侧能力配合本机 JNI 协作完成；FCL 自身更多承担任务编排、资源装配、配置和用户界面职责。

**节内来源**
- [README.md:20-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L20-L40)
- [README.md:41-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L41-L58)
- [FCL/src/main/AndroidManifest.xml:1-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L60)

### 技术能力总览

```mermaid
flowchart TD
    User["用户"] --> App["Fold Craft Launcher 应用"]
    App --> Task["任务与事件系统"]
    App --> Version["版本与资源管理"]
    App --> Config["设置与国际化"]
    App --> Control["控制布局与按键映射"]

    App --> Runtime["JVM 运行时"]
    Runtime --> Game["Minecraft Java 版"]

    Runtime --> Render["渲染后端"]
    Render --> OpenGL["OpenGL 上下文"]
    Input["输入设备"] --> Runtime
    Storage["存储与网络"] --> Version
    Network["网络服务"] --> Version
```

该图用于帮助读者理解应用层、运行时、渲染端与外部资源之间的关系，不是某一行具体实现的精确映射。

## 目标平台与系统要求

### Android 平台要求

| 项目 | 值 | 依据 |
|---|---|---|
| Android 最低 API | minSdk 26 | Gradle 版本目录 |
| 目标 API | targetSdk 34 | Gradle 版本目录 |
| 编译 API | compileSdk 35 | Gradle 版本目录 |
| NDK 版本 | 27.0.12077973 | FCL 应用模块构建脚本 |
| AGP 与 KSP | AGP 8.13.2、KSP 2.3.12 | Gradle 版本目录 |
| JDK 工具链 | JDK 17 | GitHub Actions 工作流 |
| Java 源码兼容级别 | 17 | FCL 应用模块构建脚本 |

GitHub Actions 在 `ubuntu-latest` 上启用 Temurin 发行版的 JDK 17，并对 `all`、`arm`、`arm64`、`x86`、`x86_64` 等架构生成产物。开发者本地可使用 Gradle Wrapper 与 `-Darch` 构建不同 ABI 变体。

### ABI 与二进制分发

应用支持四类 ABI：

- `armeabi-v7a`
- `arm64-v8a`
- `x86`
- `x86_64`

当 `arch` 不为 `all` 时，Gradle 会开启 ABI 拆分，只保留指定 ABI 的 native 资源与对应的 JRE 压缩包。JRE 过滤阶段会显式依赖当前 `arch` 属性，从而在切换架构时正确重新计算产物。

### Android 权限与应用特征

AndroidManifest 声明了 `game` 分类、横屏方向、屏幕配置变更处理、外部存储访问、网络、前台服务、通知、传感器采样、安装与删除包等权限。这说明应用在运行时需要：

- 读取与写入长期存储；
- 下载和管理游戏资源；
- 以前台方式协调耗时任务；
- 连接网络和获取网络状态；
- 对安装与卸载过程做有限参与；
- 支持高精度传感器与音频采集需求。

**节内来源**
- [gradle/libs.versions.toml:1-25](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L25)
- [FCL/build.gradle.kts:60-125](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L60-L125)
- [FCL/build.gradle.kts:160-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L160-L220)
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [FCL/src/main/AndroidManifest.xml:1-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/AndroidManifest.xml#L1-L60)

## 关键术语表

| 术语 | 含义 |
|---|---|
| JVM 同进程拉起 | 启动器与游戏 Java 进程共享同一 JVM 实例，而不是通过外部命令另起 JVM 进程。这种方式能更紧密地注入类加载、调试与内存监控能力，但也意味着错误边界和资源清理需要更谨慎设计 |
| ABI | Application Binary Interface，即应用的二进制接口格式。FCL 支持 arm64-v8a、armeabi-v7a、x86、x86_64 四种 Android ABI |
| LWJGL | Lightweight Java Game Library，Minecraft 使用的底层 Java 图形与输入库。本仓库以 LWJGL 3.3.3 与 3.4.1 形式维护本地适配 |
| RendererPlugin | 渲染器插件扩展点，允许在不修改主程序核心流程的前提下接入新的渲染后端 |
| DriverPlugin | 驱动插件扩展点，用于接入 Turnip 等设备驱动或其他原生显示后端 |
| fclcore | 从 HMCL 移植而来的核心能力，包含任务、事件、启动流程和基础抽象 |
| fclauncher | FCLLibrary 的对外能力层，承载启动器与 Android 宿主之间的桥梁逻辑 |
| com.mio | 应用级 Java/Kotlin 包名空间，承载应用入口、活动、数据、缓存和业务组件 |
| FCL 控制布局 | Fold Craft Launcher 在移动端定义的触控与手柄操控布局语义 |
| ZL2 控制布局 | ZalithLauncher2 的控制布局语义，FCL 与其支持双向转换 |

「JVM 同进程拉起」不仅是启动方式差异，也直接影响异常捕获、日志输出、线程模型和崩溃堆栈分析。结合 `jre_launcher.c`、JNI 入口和 Hook 层可见，启动流程需要同时处理 Java 生命周期、native 资源、GL 上下文及输入转发。

**节内来源**
- [README.md:20-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L20-L58)
- [README.md:70-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L70-L90)
- [FCL/build.gradle.kts:130-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L130-L190)
- [docs/source-reading/01-fclcore-task-event-launch.md:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L30)

## 开源协议与贡献渠道

### 许可证

项目在 README 中明确采用 GPL-3.0 协议。GPL-3.0 要求衍生作品通常也必须以相同协议开源，因此任何二次分发应当尊重源码开放、版权声明和许可证一致性义务。

### 社区渠道

| 渠道 | 用途 |
|---|---|
| GitHub Issues 与 Pull Request | 缺陷反馈、功能讨论与代码贡献 |
| Discord | 社区交流与更新动态 |
| QQ 群 | 中文用户使用与问题交流 |
| Weblate | 无需本地工具，直接在网页上贡献翻译 |
| GitHub Sponsors | 项目赞助支持 |

### 自动化构建与发布

GitHub Actions 提供两条主要流水线：

- **构建**：在所有分支提交、Pull Request 和工作流触发时，针对多个架构编译 release 或 debug 产物，并上传到 Artifact。仓库所有者且非 PR 场景默认使用 release 签名任务；否则生成调试变体。
- **发布**：推送标签后复用构建结果，从 CHANGELOG 提取对应版本说明并发布 GitHub Release 附件。

CI 环境变量包括密钥商店密码、Curse 媒体 Key 和 OAuth Key。这些配置由 secret 注入或 `local.properties` 补充，避免将敏感信息提交到仓库。

**节内来源**
- [README.md:59-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/README.md#L59-L90)
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [.github/workflows/release.yml:1-38](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/release.yml#L1-L38)

## 后续章节导航

本节是项目总览入口，下文各章将从不同角度展开具体细节：

| 后续章节 | 重点 |
|---|---|
| 技术栈与依赖 | Android SDK、NDK、Kotlin、Room、Jackson/Gson、OpenNBT、LWJGL、Terracotta、ZipFileSystem 等依赖关系与许可 |
| 架构总览 | 应用层、`fclcore`、`fclauncher`、`com.mio`、JNI 与 Amethyst-Android 后端之间的分层 |
| 核心模块 | 任务编排、事件总线、启动流程、资源管理、控制布局、主题与国际化 |
| 数据与集成 | 版本元数据、收藏、资源缓存、数据库 schema、外部媒体和网络服务集成 |
| 构建与部署 | Gradle 插件版本管理、ABI 拆分、JRE 资源过滤、Checkstyle、签名与 CI |
| 扩展与维护 | RendererPlugin、DriverPlugin、LWJGL 适配、Terracotta、ZipFileSystem 和测试资源 |

进入下一章前，建议先明确三个层次：

1. **What**：FCL 是什么，解决什么问题；
2. **Where**：各职责位于哪个模块和包；
3. **How to continue**：开发者应该先读构建、还是先读 fclcore 的任务与事件。

如果目标是快速修复 bug，优先查看任务系统与事件总线文档；如果目标是新增模组或版本支持，应关注资源解析与 launch 流程；如果目标是扩展图形能力，则应从 RendererPlugin、DriverPlugin 和 jni 层入手。