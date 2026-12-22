---
title: "技术栈与依赖"
sidebar_label: "技术栈与依赖"
---

# 技术栈与依赖

<cite>

**本文档引用的文件**
- [build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [gradle/wrapper/gradle-wrapper.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [Terracotta/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts)
- [ZipFileSystem/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts)
- [LWJGL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts)
- [LWJGL/3.3.3/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts)
- [LWJGL/3.4.1/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts)
- [version_map.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json)

</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系矩阵](#依赖关系矩阵)
7. [性能注意事项](#性能注意事项)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)

## 简介

FoldCraftLauncher（FCL）是一个基于 Android 的 Minecraft 启动器，以 Java/Kotlin 为主体语言，通过 Gradle Kotlin DSL + Android Gradle Plugin（AGP）组织多模块构建。它的技术栈由三个层次构成：

- **语言层**：约 889 个 Java 文件 + 约 196 个 Kotlin 文件 + JNI C/C++ 源码（`src/main/jni/CMakeLists.txt`）。
- **框架层**：AndroidX + Material + Core-KTX + Lifecycle + Room 等，统一在 `gradle/libs.versions.toml` 中集中管理版本。
- **业务依赖层**：Glide/Gson/jsoup、压缩库（junrar/xz/lz4-java/commons-compress）、NBT（opennbt）、HTTP（nanohttpd）、输入绑定（Gamepad Remapper / TouchController proxy-client-android）、崩溃捕获（bytehook/bhook）、编码探测（chardet）、ELF 解析（jelf）、常量池扫描（constant-pool-scanner）、Room 数据库，以及内部模块 Terracotta、ZipFileSystem、LWJGL、fclcore/fclibrary/com.mio/fclauncher（通过 `libs/*.jar` 与 `libs/*.aar` 引入）。

本节作为导航入口，后续章节按「语言/框架选型 → AGP 与 R8 覆盖 → AndroidX 生态 → 第三方依赖分类 → 内部依赖 → 版本集中管理 → version_map.json 发布元数据 → 依赖关系矩阵与注意事项」的顺序展开。

## 项目结构

仓库根目录采用 Gradle 多模块布局，各子项目既是独立的库（Library），也被主应用 FCL 引用：

- `FCL/` —— Android 应用模块，入口为 `com.tungsten.fcl`，负责界面、游戏生命周期、资产打包、JNI 外部构建（CMake）等。
- `Terracotta/` —— Android Library，命名空间 `net.burningtnt.terracotta`，提供 Android 端 Terracotta API 及对应 native 库。
- `ZipFileSystem/` —— Android Library，命名空间 `com.sun.nio.zipfs`，内嵌 JDK 的 ZipFileSystemProvider 实现，使 Zip/Jar 可当作文件系统访问。
- `LWJGL/` —— Java 模块聚合器，包含两个按版本号命名的子模块 `3.3.3` 与 `3.4.1`，各自把 LWJGL 的多个模块 Jar 合并成一个带 `version` 文件的 Jar 并输出到 `FCL/src/main/assets/app_runtime/lwjgl/<版本>/`。

```mermaid
graph TB
    Root["Gradle 根工程<br/>settings.gradle.kts"] --> FCL["FCL（应用）<br/>android.application"]
    Root --> TC["Terracotta（Android Library）"]
    Root --> ZFS["ZipFileSystem（Android Library）"]
    Root --> LWJGL["LWJGL（Java 聚合器）"]

    LWJGL --> LW333["lwjgl-3.3.3<br/>java，JDK 8 目标"]
    LWJGL --> LW341["lwjgl-3.4.1<br/>java，JDK 17 目标"]

    FCL --> ZFS
    FCL --> TC
    FCL --> LW333
    FCL --> LW341
```

**图表来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [FCL/build.gradle.kts:260-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L260-L320)

**章节来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [FCL/build.gradle.kts:260-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L260-L320)

## 核心组件

### 语言与框架选型

| 类别 | 内容 | 说明 |
|---|---|---|
| 语言 | Java 约 889 个文件 | `FCL/src/main/java/org/...` 及 `FCL/src/test/java` 中的 Java 源码，承担大量底层逻辑、JNI 桥接、补丁处理、资源解包等职责 |
| 语言 | Kotlin 约 196 个文件 | `FCL/src/main/java/com/tungsten/fcl/**/*.kt` 承载 UI、配置、网络、Room DAO/Database 等现代代码 |
| 原生 | C/C++ | `FCL/src/main/jni/` 下含 GL 适配、awt 头/headless、ctxbridges、driver_helper、environ、flite、jsound、jvm_hooks、native_hooks、virgl、vulkan_check 等子目录，由 `CMakeLists.txt` 统一编译为 `.so` 随 APK 分发 |
| 构建脚本 | Gradle Kotlin DSL | 顶层 `build.gradle.kts` 声明插件，所有子模块均以 `.kts` 配置 |
| Android 工具链 | NDK 27.0.12077973 + cmake | 通过 `externalNativeBuild.cmake.path` 与 `ndkVersion` 指定 |
| Gradle 版本 | 8.14.4 | 由 `gradle/wrapper/gradle-wrapper.properties` 的 `distributionUrl` 固定 |
| AGP | 8.13.2 | 见 `gradle/libs.versions.toml` 的 `agp` 与 `[plugins]` 段 |
| Kotlin | 2.4.10 | 同上 |
| KSP | 2.3.12 | 用于 Room schema 导出（`ksp.arg("room.schemaLocation", ...)`） |
| 描述符 | libs.versions.toml | 版本单一事实源（single source of truth） |

`FCL/build.gradle.kts` 中 `compileOptions.sourceCompatibility/targetCompatibility = JavaVersion.VERSION_17`，Kotlin `compilerOptions.jvmTarget = JVM_17`，因此整体 JVM 目标为 Java 17。

**章节来源**
- [FCL/build.gradle.kts:1-40](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L40)
- [FCL/build.gradle.kts:250-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L250-L260)
- [gradle/libs.versions.toml:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L30)
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)

### AGP 8.13.2 与 R8 覆盖原因

这是本项目最关键的构建约束之一，理解它对排障极为重要。

- AGP 8.13.2 捆绑的 D8/R8 版本是 **8.13.19**。
- 该版 R8 **仅支持到 Kotlin 2.3** 产物；而项目使用 Kotlin **2.4.10**。
- 官方要求 Kotlin 2.4 产物需要 **R8 9.1.29+**。
- 因此根 `build.gradle.kts` 通过 `buildscript { dependencies { classpath("com.android.tools:r8:9.4.17") } }` **覆盖**了 AGP 捆绑的 R8，使其能够正确编译 Kotlin 2.4 的类文件。

```mermaid
flowchart TD
    Start(["AGP 8.13.2 构建"]) --> Bundled["捆绑 R8 8.13.19<br/>最高支持 Kotlin 2.3"]
    Project["项目使用 Kotlin 2.4.10"]
    Bundled --> Check{"能处理 Kotlin 2.4 产物？"}
    Project --> Check
    Check -->|否| Fail["构建失败或混淆异常"]
    Check -->|是| Overwrite["buildscript classpath 覆盖 R8 为 9.4.17"]
    Overwrite --> BuildOK["R8 9.4.17 正确编译 Kotlin 2.4 产物"]
```

**图表来源**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

**章节来源**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)

### AndroidX 生态

所有 AndroidX 依赖的版本都定义在 `gradle/libs.versions.toml` 的 `[versions]` 段，并在 `[libraries]` 段中以 `group/name` 形式暴露给子模块引用：

| 库 | Group/Name | 版本 | 用途 |
|---|---|---|---|
| appcompat | androidx.appcompat:appcompat | 1.7.0 | Android 兼容性基座 |
| core-ktx | androidx.core:core-ktx | 1.13.0 | Android 核心 KTX 扩展 |
| lifecycle-runtime-ktx | androidx.lifecycle:lifecycle-runtime-ktx | 2.6.2 | 生命周期观察（Coroutines 集成） |
| lifecycle-viewmodel | androidx.lifecycle:lifecycle-viewmodel | 2.6.2 | ViewModel 基础能力 |
| lifecycle-viewmodel-ktx | androidx.lifecycle:lifecycle-viewmodel-ktx | 2.6.2 | ViewModel KTX |
| recyclerview | androidx.recyclerview:recyclerview | 1.3.1 | 列表控件 |
| viewpager2 | androidx.viewpager2:viewpager2 | 1.1.0 | 页面滑动容器 |
| datastore | androidx.datastore:datastore | 1.2.1 | 键值对偏好存储 |
| room-runtime | androidx.room:room-runtime | 2.8.5 | Room 运行时 |
| room-ktx | androidx.room:room-ktx | 2.8.5 | Room KTX 协程支持 |
| room-compiler | androidx.room:room-compiler | 2.8.5 | KSP 注解处理器，生成 DAO/实体代码 |
| splashscreen | androidx.core:core-splashscreen | 1.0.1 | 闪屏支持 |
| palette-ktx | androidx.palette:palette-ktx | 1.0.0 | 图片取色 |
| material | com.google.android.material:material | 1.12.0 | Material 样式组件 |
| constraintlayout | androidx.constraintlayout:constraintlayout | 2.2.0 | 约束布局 |

Room Schema 导出位置通过 `ksp.arg("room.schemaLocation", "$projectDir/schemas")` 配置到 `FCL/schemas/com.mio.data.favorite.FavoriteDatabase/`，当前存在 `1.json` 与 `2.json` 两个版本，为将来迁移留底。

**章节来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:250-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L250-L260)
- [FCL/build.gradle.kts:320-325](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L325)

### 第三方依赖分类及其用途

下表汇总 `FCL/build.gradle.kts` 与 `gradle/libs.versions.toml` 中声明的主要第三方库，按业务语义分组：

| 分类 | 库 | Group/Name | 版本 | 用途 |
|---|---|---|---|---|
| 图片 | Glide | com.github.bumptech.glide:glide | 4.16.0 | 缩略图与头像加载 |
| JSON | Gson | com.google.code.gson:gson | 2.10.1 | JSON 序列/反序列化（旧式） |
| JSON | kotlinx-serialization-json | org.jetbrains.kotlinx:kotlinx-serialization-json | 1.10.0 | Kotlin 类型安全的 JSON 编解码 |
| TOML | tomlj | org.tomlj:tomlj | 1.1.1 | 读取 Gradle 风格的 TOML 描述 |
| 网页解析 | jsoup | org.jsoup:jsoup | 1.18.3 | HTML/网页内容抓取 |
| ZIP 压缩 | commons-compress | org.apache.commons:commons-compress | 1.26.0 | 通用归档格式压缩 |
| XZ 压缩 | xz | org.tukaani:xz | 1.9 | 解压 .xz 文件（内置 JRE 包、LWJGL natives 等） |
| LZ4 压缩 | lz4-java | org.glavo:lz4-java | 1.10.4.1 | 高速块压缩 |
| RAR 解压 | junrar | com.github.junrar:junrar | 7.5.5 | 打开 `.rar` 模组包 |
| NBT 读写 | opennbt | com.github.steveice10:opennbt | 1.5 | 读写 Minecraft NBT/Region 文件 |
| HTTP 服务 | nanohttpd | org.nanohttpd:nanohttpd | 2.3.1 | 本地 HTTP 服务器（如 OAuth 回调、调试接口） |
| 游戏手柄 | android_gamepad_remapper | com.github.Mathias-Boulay:android_gamepad_remapper | 2.0.3 | 手柄映射/重映射 |
| 触屏代理 | proxy-client-android | top.fifthlight.touchcontroller:proxy-client-android | 0.0.5 | 触控事件转交（TouchController 客户端） |
| IO 工具 | commons-io | commons-io:commons-io | 2.15.1 | 流/目录/IO 常用操作 |
| 字节码修改 | bytehook | com.bytedance:bytehook | 1.0.10 | 动态符号替换（`.so` 符号劫持），配合 `packaging.pickFirsts += listOf("**/libbytehook.so")` |
| 编码探测 | chardet | org.glavo:chardet | 2.5.0 | 猜测文本文件字符编码 |
| ELF 解析 | jelf | net.fornwall:jelf | 0.9.0 | 解析 Linux ELF 文件头部（native 相关） |
| 常量池扫描 | constant-pool-scanner | org.jenkins-ci:constant-pool-scanner | 1.2 | 扫描 Class 常量池，供补丁注入使用 |
| JS 类型校验 | jspecify | org.jspecify:jspecify | 1.0.0 | LWJGL 3.4.1 编译期 `@Nullable` 等注解 |

此外还有 `androidx-test-runner` 与 `androidx.test.ext:junit` 用于 instrumented 测试，`desugar_jdk_libs` 用于脱糖。

**章节来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:320-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L365)

### 内部依赖

除了上述公开仓库依赖，FCL 还直接依赖一批「内部模块」，它们在仓库中以源代码或预打包 Jar/AAR 的形式存在：

| 内部依赖 | 载体 | 说明 |
|---|---|---|
| Terracotta | `implementation(project(":Terracotta"))` | Android Library，含 native 库，提供 `net.burningtnt.terracotta.TerracottaAndroidAPI` |
| ZipFileSystem | `implementation(project(":ZipFileSystem"))` | 内嵌 `com.sun.nio.zipfs`，让 Zip 被视为 `java.nio.file` 文件系统 |
| LWJGL 3.3.3 / 3.4.1 | `implementation(fileTree(... "libs" "*.jar", "*.aar"))` | 两个版本的 LWJGL 合并 Jar 均输出到 `FCL/src/main/assets/app_runtime/lwjgl/<ver>/` |
| fclcore（移植自 hmcl） | `libs/` 下的 Jar | 移植自 `org.jackhuang.hmcl` 的核心逻辑（任务/事件、FakeFX、模组管理等） |
| fclibrary | `libs/` 下的 AAR | 公共组件库（主题等） |
| com.mio | `libs/` 下的 AAR | Mio 相关功能（如 MioLibPatcher、Favorite 等） |
| fclauncher | `libs/` 下的 AAR | SDL 后端（参见文档 `09-com-mio.md`、`10-fclauncher-sdl.md`） |

这些依赖通过 `implementation(fileTree(mapOf("dir" to "libs", "include" to listOf("*.jar", "*.aar"))))` 一次性引入，避免逐个手写坐标。其中 LWJGL 的合并过程会在每个 `:jar` 任务中把被排除的模块（`lwjgl.jar`、`lwjgl-openal.jar`、`lwjgl-vulkan.jar` 等）**单独复制**到输出目录而非合并进 Jar，以保证最终产物包含所有必要类且避免 `InvalidModuleDescriptorException`。

```mermaid
classDiagram
    class FCL_App {
        +namespace com.tungsten.fcl
        +minSdk 26 targetSdk 34
        +Java 17 JVM 目标
    }
    class Terracotta_Lib {
        +namespace net.burningtnt.terracotta
        +appcompat
    }
    class ZipFileSystem_Lib {
        +namespace com.sun.nio.zipfs
    }
    class LWJGL_333 {
        +Java 8 目标
        +合并 lwjgl-* 模块
    }
    class LWJGL_341 {
        +Java 17 目标
        +jspecify
    }
    class Internal_Jars {
        +fclcore
        +fclibrary
        +com.mio
        +fclauncher
    }

    FCL_App --> Terracotta_Lib : "引用"
    FCL_App --> ZipFileSystem_Lib : "引用"
    FCL_App --> LWJGL_333 : "引用"
    FCL_App --> LWJGL_341 : "引用"
    FCL_App --> Internal_Jars : "fileTree 引入"
```

**图表来源**
- [FCL/build.gradle.kts:320-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L365)
- [Terracotta/build.gradle.kts:1-34](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/Terracotta/build.gradle.kts#L1-L34)
- [ZipFileSystem/build.gradle.kts:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/ZipFileSystem/build.gradle.kts#L1-L30)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

**章节来源**
- [FCL/build.gradle.kts:320-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L365)
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)

### gradle/libs.versions.toml 的版本集中管理机制

`gradle/libs.versions.toml` 是本项目的「版本单一事实源」。它包含三段：

- `[versions]`：集中声明所有版本号（`agp`、`kotlin`、`ksp`、`appcompat`、`gson`、`lz4`、`junrar`……共约 40 项）。
- `[libraries]`：把坐标拆成 `group/name/version.ref = <key>` 形式的别名，例如 `glide = { group = "com.github.bumptech.glide", name = "glide", version.ref = "glide" }`。
- `[plugins]`：把插件 ID 与版本绑定，例如 `android-application = { id = "com.android.application", version.ref = "agp" }`。

这种设计带来的好处：

1. **一次改版本，处处生效**——升级 `gson` 只需改一处 `versions`。
2. **`alias(libs.plugins.*) apply false`**：根 `build.gradle.kts` 用 `alias` 引用插件并以 `apply false` 延迟应用，真正的应用在 `FCL/build.gradle.kts` 中用 `id("...")` 启用，避免提前解析。
3. **跨模块共享**：`FCL`、`Terracotta`、`ZipFileSystem` 共用同一份版本表，保证一致性。
4. **repository 集中管理**：`settings.gradle.kts` 中通过 `dependencyResolutionManagement.repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)` 禁止子项目自行声明仓库，强制使用根级 `google()`/`mavenCentral()`/`jitpack.io`。

```mermaid
flowchart LR
    Toml["gradle/libs.versions.toml<br/>[versions] / [libraries] / [plugins]"] --> Root["根 build.gradle.kts<br/>alias(libs.plugins.*)"]
    Root --> FCL["FCL/build.gradle.kts<br/>alias(libs.plugins*) + alias(libs.*)"]
    Root --> Terracotta["Terracotta/build.gradle.kts"]
    Root --> ZFS["ZipFileSystem/build.gradle.kts"]
    Settings["settings.gradle.kts<br/>FAIL_ON_PROJECT_REPOS + repositories"] --> FCL
    Settings --> Terracotta
    Settings --> ZFS
```

**图表来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

**章节来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)

### version_map.json 的发布元数据角色

`version_map.json` 是一个 JSON 数组，每条记录代表一个发行版本，字段包括 `type`、`versionCode`、`versionName`、`date`、`description`（多语言数组）、`netdiskUrl`、`url`。其关键机制：

- `FCL/build.gradle.kts` 注册了名为 `updateMap` 的任务，构建时依据 `android.defaultConfig.versionCode` / `versionName` 和当前日期，**正则替换**模板文件中的占位片段，写入最终版本信息。
- `release` 与 `debug` 构建类型的 `versionCode = 1353`、`versionName = "1.3.5.3"` 与 `version_map.json` 的首条记录保持一致。
- 这意味着 `version_map.json` 不是手动维护的双写清单，而是由 Gradle 任务从构建配置自动派生的发布元数据来源。

```mermaid
sequenceDiagram
    participant Dev as "开发者"
    participant Gradle as "Gradle 构建"
    participant VersionMap as "version_map.json"

    Dev->>Gradle: 运行 updateMap 任务
    Gradle->>Gradle: 读取 defaultConfig.versionCode / versionName
    Gradle->>Gradle: 读取系统日期 yyyy.MM.dd
    Gradle->>VersionMap: 正则替换 versionCode / versionName / date / url
    Gradle-->>Dev: 写出新的 version_map.json
```

**图表来源**
- [FCL/build.gradle.kts:366-400](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L366-L400)
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)

**章节来源**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [FCL/build.gradle.kts:366-400](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L366-L400)

## 架构总览

下图从依赖角度展示 FCL 如何把 AndroidX 生态、第三方业务库与内部模块组合起来：

```mermaid
graph TB
    subgraph "应用层"
        FCL["FCL App<br/>com.tungsten.fcl"]
    end

    subgraph "AndroidX 生态"
        AC["appcompat 1.7.0"]
        CK["core-ktx 1.13.0"]
        LM["lifecycle 2.6.2"]
        RV["recyclerview 1.3.1"]
        VP["viewpager2 1.1.0"]
        DS["datastore 1.2.1"]
        RM["room 2.8.5"]
        SP["splashscreen 1.0.1"]
        PL["palette-ktx 1.0.0"]
        MT["material 1.12.0"]
        CL["constraintlayout 2.2.0"]
    end

    subgraph "业务依赖"
        GD["Glide 4.16.0"]
        GS["Gson 2.10.1"]
        KS["kotlinx-serialization-json 1.10.0"]
        JP["jsoup 1.18.3"]
        CC["commons-compress 1.26.0"]
        XZ["xz 1.9"]
        LZ["lz4-java 1.10.4.1"]
        JR["junrar 7.5.5"]
        NB["opennbt 1.5"]
        NH["nanohttpd 2.3.1"]
        GP["gamepad-remapper 2.0.3"]
        TC["touchcontroller-proxy 0.0.5"]
        BH["bytehook 1.0.10"]
        CD["chardet 2.5.0"]
        JE["jelf 0.9.0"]
        CP["constant-pool-scanner 1.2"]
        TM["tomlj 1.1.1"]
        CO["commons-io 2.15.1"]
    end

    subgraph "内部模块"
        TERR["Terracotta"]
        ZFS["ZipFileSystem"]
        LW["LWJGL 3.3.3 / 3.4.1"]
        INT["fclcore / fclibrary / com.mio / fclauncher"]
    end

    FCL --> AC
    FCL --> CK
    FCL --> LM
    FCL --> RV
    FCL --> VP
    FCL --> DS
    FCL --> RM
    FCL --> SP
    FCL --> PL
    FCL --> MT
    FCL --> CL
    FCL --> GD
    FCL --> GS
    FCL --> KS
    FCL --> JP
    FCL --> CC
    FCL --> XZ
    FCL --> LZ
    FCL --> JR
    FCL --> NB
    FCL --> NH
    FCL --> GP
    FCL --> TC
    FCL --> BH
    FCL --> CD
    FCL --> JE
    FCL --> CP
    FCL --> TM
    FCL --> CO
    FCL --> TERR
    FCL --> ZFS
    FCL --> LW
    FCL --> INT
```

[此图为概念性依赖总览，不直接映射具体源码文件，故不附加图表来源]

## 详细组件分析

### 构建系统与打包细节

#### desugar_jdk_libs 2.1.5 的作用

`FCL/build.gradle.kts` 中启用了 `isCoreLibraryDesugaringEnabled = true` 并依赖 `libs.desugar.jdk.libs`（即 `com.android.tools:desugar_jdk_libs:2.1.5`）。注释明确说明：**java.time / java.util.stream / Optional 等 API 会被脱糖到 minSdk 26 可用的形式**。由于 `minSdk = 26`，若不启用脱糖，直接使用 `java.time.*` 会导致 `NoSuchMethodError`。

**章节来源**
- [FCL/build.gradle.kts:230-235](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L230-L235)
- [gradle/libs.versions.toml:20-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L20-L30)

#### LWJGL 双版本合并策略

LWJGL 3.3.3 与 3.4.1 是两个独立的 Java 模块，差异如下：

| 特性 | LWJGL 3.3.3 | LWJGL 3.4.1 |
|---|---|---|
| Java 目标 | 1.8 | 17 |
| JSound 共享源码 | `../shared/src/main/java` | `../shared/src/main/java` |
| 是否引入 `jsr305` | 否（需显式排除） | 否，改为引入 `libs.jspecify` |
| 排除模块 | `lwjgl.jar`, `lwjgl-lwjglx.jar`, `lwjgl-jemalloc.jar`, `lwjgl-nanovg.jar`, `lwjgl-openal.jar`, `lwjgl-sdl.jar`, `lwjgl-shaderc.jar`, `lwjgl-spng.jar`, `lwjgl-spvc.jar`, `lwjgl-stb.jar`, `lwjgl-tinyfd.jar`, `lwjgl-vma.jar`, `lwjgl-vulkan.jar` | `lwjgl-lwjglx.jar`, `lwjgl.jar`, `jsr305.jar`, `lwjgl-freetype.jar`, `lwjgl-jemalloc.jar`, `lwjgl-nanovg.jar`, `lwjgl-openal.jar`, `lwjgl-stb.jar`, `lwjgl-tinyfd.jar`, `lwjgl-shaderc.jar`, `lwjgl-spvc.jar`, `lwjgl-vma.jar`, `lwjgl-vulkan.jar`, `lwjgl-spng.jar` |
| 输出 Jar | `lwjgl-${version}-merged-modules` | 同上 |
| 输出目录 | `FCL/src/main/assets/app_runtime/lwjgl/${version}` | 同上 |

两者的 `jar` 任务都会先按 `coreJar`（`lwjgl.jar`）优先顺序合并，再用 `duplicatesStrategy = EXCLUDE` 去重；被排除的模块在 `doLast` 阶段单独复制到输出目录，而不是被合并进 Jar。这避免了 `META-INF/module-info.class` 冲突导致的 `InvalidModuleDescriptorException`。

**章节来源**
- [LWJGL/3.3.3/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L1-L110)
- [LWJGL/3.4.1/build.gradle.kts:1-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L1-L110)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

#### JNI 与原生库打包

`FCL/build.gradle.kts` 配置了：

- `externalNativeBuild.cmake { path = file("src/main/jni/CMakeLists.txt") }`
- `ndkVersion = "27.0.12077973"`
- `cmake.arguments("-DANDROID_STL=c++_shared")`
- `splits.abi` 根据 `-Darch` 属性裁剪 ABI（armeabi-v7a / arm64-v8a / x86 / x86_64）
- `packaging.jniLibs.useLegacyPackaging = true` 并 `pickFirsts += listOf("**/libbytehook.so")`

注意 `useLegacyPackaging = true` 意味着原生库不会走新版 `ABI filters` 路径，而是以传统方式打包，这也是为什么 LWNGL/JNA natives 要手动在 `mergeAssets` 后删除非目标 ABI 目录。

**章节来源**
- [FCL/build.gradle.kts:180-250](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L180-L250)

#### 资产过滤与 SHA1 校验

- `filterJreAssets` 任务把 `src/main/jreAssets` 同步到生成源目录；当 `arch != "all"` 时排除 `bin-<arch>.tar.xz`，只保留 `bin-$arch.tar.xz`，从而减小 APK 体积。该任务的 `inputs.property("arch", arch)` 保证切换架构时重新执行。
- `updateBuiltinJarSha1` 任务为 `MioLibPatcher.jar` 与 `MioLaunchWrapper.jar` 生成同名的 `.sha1` 校验文件（小写十六进制哈希）。若本地已释放文件与压缩包内一致则跳过重复解包，从而提升重启速度。
- 通过 `tasks.matching { it.name.matches(Regex("merge.*Assets")) }.configureEach { dependsOn(updateBuiltinJarSha1) }` 确保任何 asset 合并任务之前都会刷新 SHA1。
- `afterEvaluate` 阶段遍历 `libs/lwjgl-*-natives-release.aar`，按 `arch` 清理非目标 ABI 的 natives 目录。

**章节来源**
- [FCL/build.gradle.kts:120-210](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L120-L210)
- [FCL/build.gradle.kts:210-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L210-L260)

### 依赖关系矩阵

| 模块 | 外部依赖数量 | 内部依赖 | 原生/自定义脚本 |
|---|---|---|---|
| FCL | ~25 个（Gson、jsoup、lz4、junrar、opennbt、nanohttpd、bytehook、chardet、jelf、constant-pool-scanner、room、glide 等） | ZipFileSystem、Terracotta、LWJGL:lwjgl-3.3.3、LWJGL:lwjgl-3.4.1 | CMake + SHA1 校验 + assets 过滤 |
| Terracotta | 1（appcompat） | — | 预置 `jniLibs/arm64-v8a, armeabi-v7a, x86, x86_64` |
| ZipFileSystem | 0 | — | 无 |
| LWJGL 聚合器 | 0 | LWJGL:lwjgl-3.3.3、LWJGL:lwjgl-3.4.1 | `buildLwjgl` 任务 |
| LWJGL:lwjgl-3.3.3 | 若干（`libs/3.3.3/*.jar` + compileOnly） | — | 合并 + 复制 excluded 模块 |
| LWJGL:lwjgl-3.4.1 | 若干（`libs/3.4.1/*.jar` + jspecify） | — | 合并 + 复制 excluded 模块 |

**章节来源**
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [FCL/build.gradle.kts:320-365](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L320-L365)
- [LWJGL/build.gradle.kts:1-9](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/build.gradle.kts#L1-L9)

## 性能注意事项

- **R8 覆盖是必要的成本**：虽然覆盖了 AGP 捆绑的 R8 增加了构建期复杂度，但这是 Kotlin 2.4 产物的唯一合法途径，忽略会导致构建期异常。
- **ZIP/XZ/LZ4 压缩链**：内置 JRE 包、LWJGL/JNA natives、模组包等多处使用 `.tar.xz`，解压开销较高，因此 `filterJreAssets` 按架构裁剪并禁用不必要的 ABI，`updateBuiltinJarSha1` 跳过重复解包，二者共同降低 I/O 压力。
- **assets 合并任务**：`mergeAssets` 的 `doLast` 会递归遍历 `app_runtime/lwjgl` 与 `app_runtime/jna` 下的所有版本目录并删目录，新增 LWNGL 版本时需保证文件名与 `libs/lwjgl-*-natives-release.aar` 约定一致，否则扫描不出版本。
- **`useLegacyPackaging = true`**：关闭新版 ABI filters 路径会使 ABI 选择回到旧行为，需在 `packaging.jniLibs.pickFirsts` 中显式处理 `libbytehook.so` 等重名资源。
- **JUnit 测试依赖**：`testImplementation("junit:junit:4.13.2")`，instrumented 测试用 `androidxTestRunner` 与 `androidxTestExtJunit`，未混用导致测试运行失败。

**章节来源**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [FCL/build.gradle.kts:120-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L120-L260)
- [FCL/build.gradle.kts:366-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L366-L373)

## 故障排查指南

| 现象 | 可能原因 | 排查方向 |
|---|---|---|
| 构建报 R8 无法处理 Kotlin 2.4 类 | 使用了 AGP 捆绑的 R8 | 确认根 `build.gradle.kts` 中 `buildscript { classpath("com.android.tools:r8:9.4.17") }` 存在 |
| LWJGL 构建出 `InvalidModuleDescriptorException` | `lwjgl.jar` 未被优先处理 | 检查 jar 任务中 coreJar 排序与 excluded 模块复制逻辑 |
| 启动时报 `NoSuchMethodError: java.time.*` | 未启用 desugaring | 确认 `isCoreLibraryDesugaringEnabled = true` 且 `desugar_jdk_libs` 已声明 |
| `module-info.class` 冲突 | 模块 descriptor 重叠 | 保持 coreJar 优先合并、excluded 模块走复制分支 |
| 打包 APK 体积异常大 | 未裁剪 LWJGL/JNA natives ABI | 检查 `splits.abi` 与 `mergeAssets.doLast` 中的 abi 判断 |
| 构建时找不到 `Terracotta`/`ZipFileSystem` | settings 未 include | 确认 `settings.gradle.kts` 中的 `include(":Terracotta")`、`include(":ZipFileSystem")` 与 LWJGL 子模块名称 |
| 单元测试运行失败 | 缺少 junit-test 依赖 | 添加 `testImplementation("junit:junit:4.13.2")` |
| version_map.json 版本未更新 | 未执行 `updateMap` | 运行 Gradle 的 `updateMap` 任务 |

**章节来源**
- [build.gradle.kts:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [FCL/build.gradle.kts:366-400](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L366-L400)
- [LWJGL/3.3.3/build.gradle.kts:30-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.3.3/build.gradle.kts#L30-L110)
- [LWJGL/3.4.1/build.gradle.kts:30-110](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/LWJGL/3.4.1/build.gradle.kts#L30-L110)

## 结论

FoldCraftLauncher 的技术栈体现为一个清晰的三层结构：语言层（Java + Kotlin + JNI）、框架层（AndroidX 全家桶 + AGP 8.13.2 + Kotlin 2.4.10 + KSP 2.3.12）、业务依赖层（Gson/jsoup/lz4/xz/junrar/opennbt/nanohttpd/bytehook/chardet/jelf/constant-pool-scanner 等）。版本集中在 `gradle/libs.versions.toml` 中统一管理，并通过 `alias(libs.plugins.*)` 和 `RepositoriesMode.FAIL_ON_PROJECT_REPOS` 强制全局一致；发布元数据则由 `version_map.json` + Gradle `updateMap` 任务自动生成。

最值得注意的两点：一是必须用 `buildscript classpath("com.android.tools:r8:9.4.17")` 覆盖 AGP 捆绑的 R8 以支持 Kotlin 2.4；二是 LWJGL 双版本合并策略与 JNI 原生库的 legacy packaging + ABI 手工裁剪，它们共同决定了最终 APK 能否正确启动且不携带多余 ABI。

[本节为总结性内容，不直接分析具体源码文件，故不附加章节来源]