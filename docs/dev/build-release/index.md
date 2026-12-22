---
title: "构建、测试与发布"
sidebar_label: "构建、测试与发布"
---

# 构建、测试与发布

<cite>

**本文档引用的文件**
- [settings.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts)
- [build.gradle.kts（根）](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts)
- [gradle.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties)
- [version_map.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json)
- [gradle/libs.versions.toml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml)
- [gradle/wrapper/gradle-wrapper.properties](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties)
- [.github/workflows/build.yml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml)
- [FCL/build.gradle.kts](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts)
- [config/checkstyle/checkstyle.xml](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml)
- [FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt)
- [FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/ControlConverterTest.kt)
- [FCL/src/test/java/com/mio/controlconverter/RealLayoutStressTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/java/com/mio/controlconverter/RealLayoutStressTest.kt)
- [FCL/src/test/resources/controlconverter/zl2_default_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/zl2_default_layout.json)
- [FCL/src/test/resources/controlconverter/output_go.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/output_go.json)
- [FCL/src/test/resources/controlconverter/test_fcl_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/test_fcl_layout.json)

</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录：常用命令速查表](#附录常用命令速查表)

## 简介
本章面向「构建、测试与发布」，围绕 Gradle 构建系统、AGP/R8/KSP 版本覆盖、ABI 拆分与 JRE 资产裁剪、校验文件生成、checkstyle 检查、Gradle Wrapper 与全局 JVM 参数配置展开；随后说明 androidTest / junit 测试策略与控制转换器资源含义；最后给出 CI 发布管线、签名产物输出位置以及开发者调试技巧与常见问题排查。

## 项目结构
仓库采用多模块 Gradle 工程：`settings.gradle.kts` 中声明主应用模块 `:FCL` 与若干库模块 `:Terracotta`、`:ZipFileSystem`、`:LWJGL` 及其按版本号命名的子模块。根 `build.gradle.kts` 集中声明插件并覆盖 R8 版本，`gradle/libs.versions.toml` 提供统一版本编排，`gradle.properties` 设置全局 JVM 参数与 AndroidX 开关。

```mermaid
graph TB
    subgraph "根工程"
        Settings["settings.gradle.kts"]
        RootBuild["build.gradle.kts（根）"]
        Props["gradle.properties"]
        Versions["gradle/libs.versions.toml"]
        Wrapper["gradle-wrapper.properties"]
        VersionMap["version_map.json"]
        CI[".github/workflows/build.yml"]
    end

    subgraph "模块"
        FCL[":FCL（应用）"]
        Terracotta[":Terracotta"]
        ZipFS[":ZipFileSystem"]
        LWJGL[":LWJGL 父模块"]
        LW333[":LWJGL:lwjgl-3.3.3"]
        LW341[":LWJGL:lwjgl-3.4.1"]
    end

    Settings --> FCL
    Settings --> Terracotta
    Settings --> ZipFS
    Settings --> LWJGL
    LWJGL --> LW333
    LWJGL --> LW341
    RootBuild --> FCL
    Versions --> RootBuild
    RootBuild --> FCL
    CI --> FCL
    VersionMap --> FCL
```

**图表来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts（根）:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

**章节来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts（根）:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)

## 核心组件

### 构建系统与 AGP / R8 / KSP 版本覆盖
- AGP 8.13.2 由 `gradle/libs.versions.toml` 的 `agp` 项统一管理，并通过 `libs.plugins.android.application` 等 alias 分发到各模块。
- Kotlin 编译器版本为 2.4.10；KSP 版本 2.3.12 定义在 `gradle/libs.versions.toml` 的 `ksp` 项。
- 由于 AGP 8.13 捆绑的 D8/R8 8.13.19 只支持到 Kotlin 2.3，而本项目使用 Kotlin 2.4，根 `build.gradle.kts` 通过 `buildscript { dependencies { classpath("com.android.tools:r8:9.4.17") } }` 显式覆盖 R8 至 9.4.17，以兼容 Kotlin 2.4 产物。

**章节来源**
- [build.gradle.kts（根）:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

### ABI 拆分与 `-Parch=` / `-Darch=` 参数控制
- `FCL/build.gradle.kts` 中的 `splits` 块读取 `System.getProperty("arch", "all")`，仅在非 `all` 时启用 `abi {}` 切片，并将输入名映射为对应 CPU 变体：`arm`→`armeabi-v7a`、`arm64`→`arm64-v8a`、`x86`→`x86`、`x86_64`→`x86_64`。
- Gradle 参数优先使用命令行传入的 `-Darch=<value>`；否则回退到 `local.properties` 中的 `arch=arm64` 分支（该分支会写回 JVM system property），再默认为 `all`。因此实际生效顺序为：命令行 `-Darch` → `local.properties arch` → 默认 `all`。
- `androidTest` 中的 `testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"` 与 `testBuildType = "fordebug"` 配合 `fordebug` 构建类型，使安装器带 `.debug` 后缀避免与原包冲突。

**章节来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### `filterJreAssets` 按架构裁剪 JRE 资产
- `FilterJreAssets` 自定义同步任务，源目录为 `src/main/jreAssets`，输出目录作为生成源被注入到 `variant.sources.assets`。
- 当 `arch != "all"` 时，任务会执行 `exclude { it.name.startsWith("bin-") && it.name != "bin-$arch.tar.xz" }`，仅保留与目标架构对应的 `bin-<arch>.tar.xz`，减少 APK 体积。
- 任务通过 `inputs.property("arch", arch)` 显式声明输入，确保切换架构时任务重跑，避免上一架构产物残留（注释明确指出 Sync 的 up-to-date 检查不包含 copy spec 过滤规则）。

```mermaid
flowchart TD
    Start(["构建开始"]) --> ReadArch["读取 System.getProperty('arch', 'all')"]
    ReadArch --> IsAll{"arch == 'all' ?"}
    IsAll -->|是| StaticAssets["将 src/main/jreAssets 作为静态 source 注入"]
    IsAll -->|否| RegisterSync["注册 filterJreAssets（Sync 任务）"]
    RegisterSync --> ExcludeBin["按 bin-<arch>.tar.xz 过滤 JRE 压缩包"]
    ExcludeBin --> AddGenDir["把 outputDir 作为生成源注入 variant.sources.assets"]
    StaticAssets --> MergeAssets["mergeAssets 合并资源"]
    AddGenDir --> MergeAssets
    MergeAssets --> End(["进入后续打包流程"])
```

**图表来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### `updateBuiltinJarSha1` 校验文件生成
- `updateBuiltinJarSha1` 任务遍历 `src/main/assets/game` 下的 `MioLibPatcher.jar` 与 `MioLaunchWrapper.jar`，用 `MessageDigest.getInstance("SHA-1")` 计算小写十六进制哈希，写入同名 `.sha1` 文件；若内容与已存在文件一致则跳过落盘。
- 该任务通过 `tasks.matching { it.name.matches(Regex("merge.*Assets")) }.configureEach { dependsOn(updateBuiltinJarSha1) }` 绑定所有 `merge*Assets` 任务，保证内置 jar 更新后自动续期 `.sha1`，从而避免运行时因校验值过期导致重复解包。

**章节来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### checkstyle 代码风格检查
- 应用了标准 `checkstyle` 插件，`toolVersion = "10.12.5"`，规则集指向 `config/checkstyle/checkstyle.xml`。
- 由于 AGP 未提供 Java 的 SourceSetContainer，手动注册 `checkstyle` 任务，`source(layout.projectDirectory.dir("src/main/java"))`，`include("**/*.java")`，`maxErrors = 0`、`maxWarnings = 0`。
- 规则集设计原则：以 HMCL 上游规则为骨架，不查行长、不强制 javadoc、不禁星号导入；移植/第三方代码（`lwjgl`、`libsdl`、`fakefx`）通过 `BeforeExecutionExclusionFileFilter` 排除；新代码建议遵循 Android Studio 默认格式化。

**章节来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [config/checkstyle/checkstyle.xml:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/config/checkstyle/checkstyle.xml#L1-L30)

### Gradle Wrapper 与 `gradle.properties`
- Gradle Wrapper 版本为 8.14.4（二进制发行版），下载地址来自官方服务，启用 distribution URL 校验。
- `gradle.properties` 设置 `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8`；同时启用 `android.useAndroidX=true`、`android.nonTransitiveRClass=true`，并关闭注入的 testOnly 标记以避免混淆安装与真机。

**章节来源**
- [gradle/wrapper/gradle-wrapper.properties:1-8](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/wrapper/gradle-wrapper.properties#L1-L8)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)

## 架构总览
下图展示从触发构建、环境注入、构建变体到产物输出的完整链路。

```mermaid
sequenceDiagram
    participant Dev as "开发者 / CI"
    participant Gradle as "Gradle 构建"
    participant AGP as "Android Gradle Plugin"
    participant R8 as "R8 压缩/优化"
    participant Sign as "签名工具"
    participant Output as "产物目录"

    Dev->>Gradle: ./gradlew assembleRelease -Darch=all
    Gradle->>AGP: 解析 settings + build scripts
    AGP->>Gradle: 读取 gradle.properties（JVM 参数）
    Gradle->>Gradle: 读取 FCL_KEYSTORE_PASSWORD 等环境变量
    Gradle->>AGP: 创建 fordebug/release/debug 变体
    AGP->>R8: 编译字节码并走 R8（被根脚本覆盖为 9.4.17）
    R8-->>AGP: 压缩后字节码
    AGP->>Sign: 使用 key-store.jks / debug-key.jks 签名
    Sign-->>Output: 生成 FCL-*-versionName-abi.apk
    Output-->>Dev: 上传/安装产物
```

**图表来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)

## 详细组件分析

### 发布管线与 version_map.json
- `version_map.json` 是一个 JSON 数组，每个条目含 `type`、`versionCode`、`versionName`、`date`、`description`（多语言文本列表）、`netdiskUrl`、`url` 字段。CI 工作流中通过路径忽略 `version_map.json` 变更不触发构建。
- `FCL/build.gradle.kts` 提供了 `updateMap` 任务，会将 map 文件中的 `versionCode`、`versionName`、`date`、`url` 字段按当前 `defaultConfig` 与系统日期进行替换，保持清单与应用内版本一致。
- `versionCode`/`versionName` 默认值在 `defaultConfig` 中设置为 `1353`/`1.3.5.3`。

```mermaid
erDiagram
  VERSION_MAP {
    string type
    int versionCode
    string versionName
    string date
    array description
    string netdiskUrl
    string url
  }
```

**图表来源**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

**章节来源**
- [version_map.json:1-20](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/version_map.json#L1-L20)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### CI 工作流 `.github/workflows/build.yml`
- 触发条件：`pull_request`、任意分支 `push`（忽略 workflows、md、version_map.json）、`workflow_dispatch`、`workflow_call`。
- 矩阵变量 `arch: ["all", "arm", "arm64", "x86", "x86_64"]`，开启 `fail-fast: false`。
- 环境变量注入：`FCL_KEYSTORE_PASSWORD`、`CURSE_API_KEY`、`OAUTH_API_KEY` 来自 GitHub Secrets，供 `FCL/build.gradle.kts` 读取。
- 构建步骤：仓库 checkout（depth 0、submodules recursive）、Setup JDK 17（Temurin，cache Gradle）、根据仓库所有者与事件选择 `assembleRelease`（`if: repository_owner == 'FCL-Team' && event_name != 'pull_request'`）或 `assemblefordebug`，均带上 `-Darch=${{ matrix.arch }} --no-daemon`。
- 上传阶段：`actions/upload-artifact@v6`，名称 `app-${matrix.arch}`，路径 `FCL/build/outputs/apk/*/*`。

**章节来源**
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

### `fordebug` 构建类型与 applicationIdSuffix
- `fordebug` 继承自 `debug`，额外设置 `applicationIdSuffix = ".debug"`，并使用独立的 `FCLDebugKey` 签名配置（`debug-key.jks`，密码 `FCL-Debug`，别名 `FCL-Debug`）。
- 同时通过 `resValue("string", "file_browser_provider", "com.tungsten.fcl.debug.provider")` 覆盖 FileProvider authority，避免与主包冲突。
- `release` 与 `debug` 均禁用混淆（`isMinifyEnabled = false`），签名分别对应 `FCLKey` 与 `FCLDebugKey`；`configureEach` 统一注入 `app_version`、`curse_api_key`、`oauth_api_key` 资源项。

**章节来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)

### 多 ABI APK 合并与 natives 清理注意事项
- 非 `all` 模式下，`merge${variant}Assets` 任务之后会按目标 ABI 删除 `assets/app_runtime/lwjgl/<版本>/natives` 和 `assets/app_runtime/jna/<版本>/natives` 下其他 ABI 的子目录，防止体积膨胀。任务通过 `inputs.property("lwjglArch", arch)` 声明输入以确保 arch 变化时重跑。
- LWJGL Natives 位于 aar 的 `assets/app_runtime/lwjgl/<版本>/natives/<abi>`，JNA Natives 位于 `assets/app_runtime/jna/<版本>/natives/<abi>`，两者都不走 AGP 的 `abiFilters`，需要在此处手动裁剪。
- 最终 APK 文件名通过 `variant.outputs.forEach` 改写为 `FCL-${buildType}-${versionName}-${abi}.apk`，便于识别 ABI。

**章节来源**
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

### 测试策略

#### androidTest：VersionCacheTest
- 使用 `AndroidJUnit4` 运行器，验证 `VersionCache` 的全量派生数据填充、指纹增量复用（未变条目跨 `refresh` 复用同一实例）、来源变化后仅重算该版本、`invalidate` 冷加载、并发 `refresh` 的 Mutex 合并行为。
- 测试前置在临时缓存目录下创建 Profile，后置调用 `VersionCache.invalidate(profile)` 并递归删除临时目录。

**章节来源**
- [FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt:1-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/mio/cache/VersionCacheTest.kt#L1-L135)

#### junit test（com.mio / com.tungsten）
- `testImplementation("junit:junit:4.13.2")` 引入 JUnit 4；`FCL/build.gradle.kts` 的 `dependencies` 中列出相关测试实现。
- 测试源码分布在 `FCL/src/test/java/com/mio/...` 与 `FCL/src/test/java/com/tungsten/...`，例如 `mio/controlconverter/ControlConverterTest.kt`、`mio/controlconverter/RealLayoutStressTest.kt`、`tungsten/fcl/game/FCLGameLauncherTest.java`、`tungsten/fcl/setting/LayoutMetadataScannerTest.kt` 等。

**章节来源**
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

#### controlconverter 测试资源含义
- `output_go.json`：Go 侧生成的期望布局参考，用于对比转换结果。
- `zl2_default_layout.json`：ZL 第二版默认布局基线。
- `test_fcl_layout.json`：FCL 自身测试布局样例，参与控制转换器双向比对。
- 这些资源作为输入/断言基准，帮助验证布局文件格式兼容性（FCL ↔ Go ↔ ZL2）不随重构回归。

**章节来源**
- [FCL/src/test/resources/controlconverter/zl2_default_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/zl2_default_layout.json)
- [FCL/src/test/resources/controlconverter/output_go.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/output_go.json)
- [FCL/src/test/resources/controlconverter/test_fcl_layout.json](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/test/resources/controlconverter/test_fcl_layout.json)

## 依赖分析

```mermaid
graph LR
    subgraph "版本清单"
        VLT["gradle/libs.versions.toml"]
    end

    subgraph "Gradle 层"
        SETTINGS["settings.gradle.kts"]
        ROOTBUILD["build.gradle.kts（根）"]
        FCLBUILD["FCL/build.gradle.kts"]
        PROPS["gradle.properties"]
    end

    subgraph "模块"
        FCL[":FCL"]
        TERRA[":Terracotta"]
        ZIPFS[":ZipFileSystem"]
        LW[":LWJGL 父模块"]
        LW333[":LWJGL:lwjgl-3.3.3"]
        LW341[":LWJGL:lwjgl-3.4.1"]
    end

    VLT --> ROOTBUILD
    VLT --> FCLBUILD
    SETTINGS --> ROOTBUILD
    SETTINGS --> FCL
    SETTINGS --> TERRA
    SETTINGS --> ZIPFS
    SETTINGS --> LW
    LW --> LW333
    LW --> LW341
    PROPS --> ROOTBUILD
    ROOTBUILD --> FCLBUILD
    FCLBUILD --> FCL
```

**图表来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [build.gradle.kts（根）:1-16](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/build.gradle.kts#L1-L16)
- [gradle/libs.versions.toml:1-88](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle/libs.versions.toml#L1-L88)

**章节来源**
- [settings.gradle.kts:1-29](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/settings.gradle.kts#L1-L29)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)

## 性能考量
- `gradle.properties` 中 `org.gradle.jvmargs=-Xmx2048m` 给 Gradle Daemon 分配内存，避免大型多模块构建 OOM。
- `filterJreAssets` 与 `mergeAssets` 后按 ABI 删除多余 natives，显著减小非全量 ABI APK 体积。
- `updateBuiltinJarSha1` 只在内容变化时落盘（`if sha1File.takeIf { it.isFile }?.readText() != sha1`），降低磁盘 IO；且其输出不显式声明，避免 lintVitalAnalyze 等消费方触发包依赖校验错误。
- `nonTransitiveRClass=true` 限制 library 的 R 类命名空间，减少 R 类体积。
- Room schema 导出到 `schemas` 目录，便于将来迁移而无需重新生成数据库。

[本节为通用指导，不直接分析具体文件]

## 故障排查指南

### 常见问题速查

| 问题 | 可能原因 | 排查与解决 |
| --- | --- | --- |
| 构建失败（Kotlin 2.4 与 R8 不兼容） | AGP 8.13 捆绑 R8 8.13.19 不支持 Kotlin 2.4 | 确认根 `build.gradle.kts` 中已声明 `classpath("com.android.tools:r8:9.4.17")`；升级 AGP/Kotlin 时需同步核对 R8 最低要求 |
| 资源过滤错误（旧架构 JRE 残留） | `filterJreAssets` 未显式声明 `arch` 输入 | 确保 `inputs.property("arch", arch)` 存在；切换 `-Darch` 后重新构建一次 |
| R8 混淆问题（符号缺失 / 启动异常） | 混入了第三方 native 库或误删 natives | 检查 `packaging.pickFirsts += listOf("**/libbytehook.so")`；不要在 `mergeAssets` 钩子里删除被动态加载的目标 ABI 目录 |
| 签名失败（keystore 不存在/密码为空） | `local.properties` 无 `pwd` 或环境变量未注入 | 本地需 `pwd=FCL-xxx`；CI 需配置 Secrets `FCL_KEYSTORE_PASSWORD`、`CURSE_API_KEY`、`OAUTH_API_KEY` |
| fordebug 与 release 安装冲突 | `applicationIdSuffix` 未生效 | 确认 `fordebug` 构建类型中设置了 `.debug` 后缀 |
| CI 未触发构建 | PR/push 的路径过滤忽略 | 注意 `paths-ignore` 排除了 `.github/workflows/**`、`**.md`、`version_map.json`；修改其他文件即可触发 |

### 环境变量与密钥注入
- `FCL_KEYSTORE_PASSWORD`：签名 keystore 密码，优先级高于 `local.properties.pwd`。
- `CURSE_API_KEY` / `OAUTH_API_KEY`：通过 `resValue` 注入为 `curse_api_key` / `oauth_api_key` 字符串资源，同样支持 `local.properties` 中的 `curse.api.key` / `oauth.api.key` 回退。

### logcat 过滤器与 native crash 堆栈
- 调试时可按包名 `com.tungsten.fcl`（release/debug）或 `com.tungsten.fcl.debug`（fordebug）过滤 logcat，同时加上 tag 过滤（如 `fcl`、`c++`）精确定位 native 侧日志。
- Native crash 堆栈通常位于 `/data/tombstones/` 或应用崩溃报告；结合 `logcat -b all` 与崩溃日志中的 JNI 帧定位到 `jni` 目录对应模块。

### 签名与产物输出
- 签名配置 `FCLKey`（`../key-store.jks`）与 `FCLDebugKey`（`../debug-key.jks`）位于工程上级目录；`minSdk` 26 及以上统一启用 v2+v3 签名方案（v1 已关闭）。
- 产物输出位置：`FCL/build/outputs/apk/<buildType>/<variant>/*`；`mergeAssets` 之后的 natives 裁剪与 ABI 文件名重写都在该流程内完成。

**章节来源**
- [FCL/build.gradle.kts:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L1-L200)
- [FCL/build.gradle.kts:200-373](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/build.gradle.kts#L200-L373)
- [.github/workflows/build.yml:1-58](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/.github/workflows/build.yml#L1-L58)
- [gradle.properties:1-22](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/gradle.properties#L1-L22)

## 结论
FoldCraftLauncher 的构建体系以 Gradle 为中心，通过 `settings.gradle.kts` 注册模块、`gradle/libs.versions.toml` 统一版本、根 `build.gradle.kts` 覆盖 R8 版本，支撑 AGP 8.13.2、Kotlin 2.4.10 与 KSP 2.3.12 的组合。`filterJreAssets` 与 `mergeAssets` 钩子共同完成 JRE 压缩包与 LWJGL/JNA natives 的按 ABI 裁剪；`updateBuiltinJarSha1` 保障内置 jar 校验稳定；`updateMap` 与 `version_map.json` 维持发布清单一致。测试覆盖 androidTest 的 `VersionCache` 关键行为与 junit 的控制转换器资源比对；CI 工作流通过矩阵化 `-Darch` 一次性产出多 ABI 产物。开发者可通过环境变量注入密钥、logcat 过滤与 tombstone 堆栈快速定位问题。

[本节为总结，不直接分析具体文件]

## 附录：常用命令速查表

| 场景 | 命令 |
| --- | --- |
| 构建 release APK（全 ABI） | `./gradlew assembleRelease` |
| 构建指定 ABI 的 release APK | `./gradlew assembleRelease -Darch=arm64` |
| 构建 fordebug APK（调试） | `./gradlew assembleFordebug` |
| 仅执行 checkstyle 检查 | `./gradlew :FCL:checkstyle` |
| 执行单元测试 | `./gradlew :FCL:test` |
| 执行仪器测试（基于 fordebug） | `./gradlew connectedAndroidTest` |
| 更新 `version_map.json` | `./gradlew :FCL:updateMap` |
| 生成 `*.sha1` 校验文件 | `./gradlew updateBuiltinJarSha1` |
| 清理构建缓存 | `./gradlew clean` |

[本节为通用指引，不直接分析具体文件]