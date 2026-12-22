---
title: "JNI 与原生层与插件扩展"
sidebar_label: "JNI 与原生层与插件扩展"
---

# JNI 与原生层与插件扩展

<cite>

**本文档引用的文件**
- [FCL/src/main/jni/CMakeLists.txt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt)
- [FCL/src/main/jni/fcl/fcl_loader.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/fcl/fcl_loader.c)
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c)
- [FCL/src/main/java/com/mio/plugin/PluginManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt)
- [FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt)
- [FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt)

</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [常见问题排查](#常见问题排查)
9. [结论](#结论)
10. [附录：插件 meta-data key 对照表](#附录插件-meta-data-key-对照表)

## 简介
本章节聚焦 FoldCraftLauncher 的 JNI 原生构建管线、预编译原生库分发策略以及插件化扩展机制。内容覆盖 CMake 构建产物（androidnsbypass、fcl、linkerhook、awt_headless、awt_xaxt、pojavexec_awt、pojavexec、vulkan_check）、四 ABI 下的 so 分发与 ABIT 分割策略、`CUSTOM_VKDRIVER_POSSIBLE` 宏对 vulkan 分支的影响，以及 PluginManager + AbstractPlugin 抽象基类驱动的生命周期（`parse(app)` → `onInit(context)`），并详细说明 NativeLibPlugin、FFmpegPlugin、DriverPlugin 与 RendererPlugin（v1 / v2）的差异和迁移方式。最后给出典型问题的定位思路与排查手段。

## 项目结构
JNI 源码位于 `FCL/src/main/jni`，由顶层 `CMakeLists.txt` 统一组织为多个 SHARED 库模块，Android Gradle 再通过 `jniLibs/{abi}` 将四个 ABI（arm64-v8a、armeabi-v7a、x86、x86_64）的分发产物打包进 APK。插件扩展相关 Java/Kotlin 代码集中在 `com.mio.plugin` 包中。

```mermaid
graph TB
    subgraph "CMake 构建产物"
        A["androidnsbypass"] --> B["fcl"]
        A --> C["linkerhook"]
        A --> D["pojavexec"]
        B --> D
        D --> E["jsound / flite / vkshim / glxshim"]
        C --> F["vulkan_check"]
        G["awt_headless"] --> H["awt_xaxt"]
        I["pojavexec_awt"] --- J["pojavexec"]
    end
    subgraph "Java 插件框架"
        K["PluginManager"] --> L["AbstractPlugin"]
        L --> M["RendererPlugin"]
        L --> N["DriverPlugin"]
        L --> O["NativeLibPlugin"]
        P["FFmpegPlugin"] --- K
    end
```

**图表来源**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)
- [FCL/src/main/java/com/mio/plugin/PluginManager.kt:1-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L288)
- [FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)

**分节引用**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

## 核心组件
本节按 add_library 的顺序逐个说明 CMake 模块及其职责。

| 模块 | 类型 | 主要源文件 | 关键说明 |
| --- | --- | --- | --- |
| androidnsbypass | SHARED | android_linker_ns.cpp, elf_soname_patcher.c, nsbypass.c, nsbypass_dlfcn.c, utils.c | Android linker 命名空间绕过；暴露 `androidnsbypass/include`；依赖 `log` |
| fcl | SHARED | fcl_loader.c | fcl 入口，封装 stdio 重定向、exit trap 与环境变量注入 |
| linkerhook | SHARED | driver_helper/internal_android_dlopen_hook/driver/hook.c | 拦截 libvulkan 加载器以加载自定义 Vulkan 驱动（Turnip/panvk 等），通过 `-z global` 使符号全局化 |
| awt_headless | SHARED | awt_headless/placeholder.c | 占位库，仅满足链接依赖 |
| awt_xaxt | SHARED | awt_xawt/xawt_fake.c | xawt_fake 占位实现，链入 awt_headless |
| pojavexec_awt | SHARED | awt_bridge.c | AWT 桥接输出库 |
| pojavexec | SHARED | egl_bridge.c, ctxbridges/*, environ/environ.c, input_bridge_v3.c, virgl/virgl.c, jre_launcher.c, utils.c, jvm_hooks/*, native_hooks/* | 核心聚合库，包含环境注入、上下文桥接、JVM hook、SDL 钩子等 |
| vulkan_check | SHARED | vulkan_check/vulkan_checker.c | 枚举 Vulkan 物理设备能力；arm64-v8a 额外链接 EGL/GLESv2 |

此外，构建脚本还定义了一组附加模块用于兼容与功能补齐：

| 模块 | 说明 |
| --- | --- |
| vkshim | 当驱动缺失 `VK_EXT_vertex_attribute_divisor` 时，用 `VK_KHR_vertex_attribute_divisor`（或 Vulkan 1.3 核心等价）合成前者 |
| glxshim | 为 LWJGL 3.3.5 之前的版本提供 `glXGetProcAddress` 符号 |
| jsound | OpenJDK libjsound + OpenAL 后端，面向多套 JRE |
| flite | 游戏 text2speech 经 JNA 按名加载的 flite 语音引擎接口桥 |
| fliteWrapper | text2speech 1.13.9 及更早版本的兼容转发 |
| flite_cmu_us_kal16 | 仅提供非空 voice 指针的占位符号 |

**分节引用**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

### CMake 构建要点
- `cmake_minimum_required(VERSION 3.18.1)`，C/C++ 标准设置为 11。
- 通过 `find_package(bytehook REQUIRED CONFIG)` 引入 ByteHook。
- 仅在 `ANDROID_ABI == arm64-v8a` 时定义 `CUSTOM_VKDRIVER_POSSIBLE`，影响 `vulkan_check` 内驱动探测与 GLES 上下文校验逻辑。
- `vulkan_check` 在 arm64-v8a 下额外链接 `EGL` / `GLESv2`，用于 Adreno/Mali GPU 族探测。

**分节引用**
- [FCL/src/main/jni/CMakeLists.txt:1-30](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L30)
- [FCL/src/main/jni/CMakeLists.txt:201-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L201-L230)

## 架构总览
JNI 层与插件框架的组合方式如下图所示：上层 `PluginManager` 扫描已安装应用并通过 `AbstractPlugin` 子类解析各自 meta-data，最终产出 Java 侧模型；运行时通过 `fcl` / `pojavexec` / `linkerhook` / `vulkan_check` 完成 stdio/退出拦截、环境变量注入、Vulkan 驱动劫持与设备能力探测。

```mermaid
sequenceDiagram
    participant PM as "PluginManager"
    participant AP as "AbstractPlugin"
    participant RP as "RendererPlugin"
    participant DP as "DriverPlugin"
    participant NP as "NativeLibPlugin"
    participant FCL as "fcl(fcl_loader)"
    participant PH as "pojavexec"
    participant LH as "linkerhook"
    participant VKC as "vulkan_check"

    PM->>AP: init(context)
    AP->>PM: enabledApps()
    loop 每个已启用插件
        AP->>RP: parse(app)
        AP->>DP: parse(app)
        AP->>NP: parse(app)
    end
    RP-->>AP: items(渲染器列表)
    DP-->>AP: items(驱动列表)
    NP-->>AP: items(原生库插件)
    FCL->>PH: redirectStdio / setenv / setupExitTrap
    PH->>LH: 通过命名空间+符号优先级触发 dlopen_ext 拦截
    PH->>VKC: 枚举物理设备能力 (arm64-v8a 使用 EGL/GLESv2)
```

**图表来源**
- [FCL/src/main/java/com/mio/plugin/PluginManager.kt:1-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L288)
- [FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FCL/src/main/jni/fcl/fcl_loader.c:1-199](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/fcl/fcl_loader.c#L1-L199)
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c#L1-L200)

## 详细组件分析

### CMakeLists.txt 构建管线与模块详解

```mermaid
flowchart TD
    Start(["CMake 配置"]) --> MinVer["设置 cmake_minimum_required 3.18.1<br/>C/C++ standard 11"]
    MinVer --> FindBH["find_package(bytehook REQUIRED CONFIG)"]
    FindBH --> CheckABI{"ANDROID_ABI == arm64-v8a ?"}
    CheckABI -->|是| DefVk["定义 CUSTOM_VKDRIVER_POSSIBLE"]
    CheckABI -->|否| SkipVk["跳过 Vulkan 驱动分支编译"]
    DefVk --> ModA["添加 androidnsbypass"]
    SkipVk --> ModA
    ModA --> ModF["添加 fcl"]
    ModF --> ModL["添加 linkerhook (-z global)"]
    ModL --> ModAH["添加 awt_headless (占位)"]
    ModAH --> ModAX["添加 awt_xaxt"]
    ModAX --> ModPaw["添加 pojavexec_awt"]
    ModPaw --> ModPE["添加 pojavexec (聚合)"]
    ModPE --> ModVC["添加 vulkan_check"]
    ModVC --> End(["生成 so 产物"])
```

**图表来源**
- [FCL/src/main/jni/CMakeLists.txt:1-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L230)

#### androidnsbypass
- 作用：Android linker 命名空间绕过工具，内部含 `elf_soname_patcher` 与 `nsbypass` 等。
- 构建属性：CXX_STANDARD 17，include 目录为 `androidnsbypass/include`，私有链接 `log`。
- 被 `linkerhook`、`pojavexec`、`vulkan_check` 共同依赖。

#### fcl
- 作用：fcl 入口库，负责日志管道重定向、JNI 环境操作、进程退出陷阱。
- 依赖：`bytehook::bytehook`、`log`、`dl`、`android`。

#### linkerhook
- 作用：拦截系统 `libvulkan` 加载路径，供 Turnip/panvk 等自定义 Vulkan 驱动使用。
- 构建特性：使用 `-z global` 保证符号全局化；私有依赖 `androidnsbypass`。

#### awt_headless 与 awt_xaxt
- awt_headless：占位库，避免缺失 AWT 导致的链接失败。
- awt_xaxt：`xawt_fake`，依赖 awt_headless。

#### pojavexec_awt
- 只导出 `awt_bridge.c`，作为 AWT 桥接共享库单独存在。

#### pojavexec（核心聚合库）
- 源文件集合：`egl_bridge.c`、`ctxbridges/*`（loader/gl/osm/egl_loader/osmesa_loader/swap_interval_no_egl）、`environ/environ.c`、`input_bridge_v3.c`、`virgl/virgl.c`、`jre_launcher.c`、`utils.c`、`jvm_hooks/*`、`native_hooks/*`。
- include：自身根目录、`ctxbridges`、`environ`、`virgl`。
- 依赖：`fcl`、`androidnsbypass`、`log`、`dl`、`android`、`bytehook::bytehook`；arm64-v8a 额外链接 `EGL`/`GLESv2`。

#### vulkan_check
- 作用：dlopen 系统 `libvulkan` 或通过 `liblinkerhook` 加载自定义驱动后枚举物理设备，读取 `apiVersion`/扩展/特性，回传 Kotlin 评估 MC 的 Vulkan 后端支持。
- 在 arm64-v8a 下额外链接 `EGL`/`GLESv2` 用于 Adreno 探测。

**分节引用**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

### 预编译 so 分发与 ABIT 分割策略
- 产物输出位置：`FCL/src/main/jniLibs/{arm64-v8a,armeabi-v7a,x86,x86_64}`，对应四个 ABI。
- ABIT 分割：每个 ABI 目录独立存放对应 ABI 的原生库，Gradle 构建时按 ABI 裁剪 APK，确保运行时匹配当前 CPU 架构。
- `CUSTOM_VKDRIVER_POSSIBLE`：仅在 arm64-v8a 下定义，用于让 `vulkan_check` 内联 GPU 族探测（EGL/GLESv2）与自定义 Vulkan 驱动加载链路；其他 ABI 不参与该分支，从而避免不必要的依赖。

[此小节为概念性总结，未直接引用具体代码行]

### 插件扩展机制

#### 生命周期：parse(app) → onInit(context)
- `AbstractPlugin<T>` 提供懒初始化 `items` 与 `init(context)`。`init` 会调用 `onInit(context)`，随后遍历 `PluginManager.enabledApps` 对每个插件应用执行 `parse(app)`。
- `refresh(context)` 清空 `items` 并重新初始化。
- 各插件以 Kotlin `object` 形式暴露静态访问器，方便 Java/Kotlin 侧通过 `@JvmStatic` 调用。

```mermaid
classDiagram
    class AbstractPlugin~T~ {
        -MutableList~T~ items
        -boolean isInit
        +init(context) void
        +refresh(context) void
        #onInit(context) void
        #parse(app) T
    }
    class PluginManager {
        +scan() void
        +enabledApps() List
        +allApps() List
    }
    class RendererPlugin
    class DriverPlugin
    class NativeLibPlugin
    class FFmpegPlugin

    RendererPlugin --|> AbstractPlugin
    DriverPlugin --|> AbstractPlugin
    NativeLibPlugin --|> AbstractPlugin
    PluginManager --> RendererPlugin : "刷新列表"
    PluginManager --> DriverPlugin : "刷新列表"
    PluginManager --> NativeLibPlugin : "刷新列表"
```

**图表来源**
- [FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/AbstractPlugin.kt#L1-L42)
- [FCL/src/main/java/com/mio/plugin/PluginManager.kt:1-288](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/PluginManager.kt#L1-L288)

#### NativeLibPlugin
- 扫描条件：meta-data 中 `FCLNativePlugin` 为 true。
- 元数据键：`environment`（空格分隔 `KEY=VALUE` 列表）、`des`、`minMCVer`、`maxMCVer`。
- 路径占位符：`{nativeLibraryDir}` 会被替换为插件 APK 的 `nativeLibraryDir`；安全校验防止路径穿越。
- 对外 API：`pluginList`、`getPaths(split)`、`getJVMEnv()`。

#### FFmpegPlugin
- 固定包名：`net.kdt.pojavlaunch.ffmpeg`，不在 `meta-data` 中声明。
- 动作：将插件内的 `libffmpeg.so`、`libffprobe.so` 映射为标准命令名到 `FCLPath.FFMPEG_BIN_DIR`（符号链接），并向进程注入 `FFMPEG_PATH` 环境变量。
- 可用性状态：`isAvailable`、`libraryPath`、`binPath`。

#### DriverPlugin
- 内置兜底：默认驱动为 `Turnip`，其路径为启动器自身的 `nativeLibraryDir`。
- meta-data 解析：
  - `driver`：驱动显示名称。
  - `driver_lib`：驱动库文件名（为空时取 `DEFAULT_DRIVER_LIB = libvulkan_freedreno.so`）。
  - `driver_gpu`：GPU 家族，取值 `adreno`/`mali`/`any`（默认 `adreno`）。
- 对外 API：`selected`、`driverList`。

#### RendererPlugin（v1 与 v2）
- v1：依赖 meta-data `fclPlugin=true` 与 `renderer:des:boatEnv:pojavEnv:minMCVer:maxMCVer`（冒号分隔字符串）。若 `eglName`/`glName` 以 `/` 开头，则按约定拼接插件 `nativeLibraryDir`。
- v2：meta-data `fclPlugin_V2` 值为资源 id，指向插件 APK 中 JSON 配置文件；结构体为 `RendererConfigV2`，包含 `displayName`、`rendererId`、`rendererGLPath`、`rendererEGLPath`、`dlopenLibPaths`、`env`、`minMCVer`、`maxMCVer`。
- EnvSpec：v2 可配置环境变量统一建模为 `EnvSpec`，`EnvType` 有 `SELECTABLE`、`CUSTOMIZABLE`、`TOGGLEABLE`、`ORDERED`。
- `OrderedSpec` 校验：`options` 非空且去重；`defaultOrder` 必须精确覆盖所有选项；继承时必须提供 `nativeValue`。
- 路径前缀：v2 使用 `NATIVE_PREFIX = "**|"`，启动期将其替换为插件 `nativeLibraryDir`；转换到 v1 语义时变为 `/` 前缀，运行时再拼接。

```mermaid
flowchart TD
    Scan["扫描插件应用"] --> TypeCheck{"是否声明 fclPlugin / META_PLUGIN_V2 / FCLNativePlugin ?"}
    TypeCheck -->|否| Skip["跳过"]
    TypeCheck -->|是| RP["RendererPlugin.parse(app)"]
    RP --> HasV2{"存在 META_PLUGIN_V2 ?"}
    HasV2 -->|是| ParseV2["解析 RendererConfigV2 资源 JSON"]
    HasV2 -->|否| ParseV1["解析 renderer:des:boatEnv:pojavEnv:minMCVer:maxMCVer"]
    ParseV2 --> AddR["addRenderer(renderer)"]
    ParseV1 --> AddR
    RP2["DriverPlugin.parse(app)"] --> DAdd["add(Driver)"]
    RP3["NativeLibPlugin.parse(app)"] --> NAdd["add(NativePlugin)"]
```

**图表来源**
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)

**分节引用**
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
- [FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt:1-105](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererConfigV2.kt#L1-L105)

### FCLDriverPlugin/Turnip 的实际接入流程
- 内置驱动以 `Turnip` 形式插入驱动列表首位（`path` 为空，表示使用启动器自身 `nativeLibraryDir`），并由 `DriverPlugin.selected` 初始化为首个条目。
- 当用户选择外部插件驱动的 `driver_lib`（如 `libvulkan_panfrost.so`）时：
  1. `linkerhook` 借助 `-z global` 与 `androidnsbypass` 获取更高符号优先级，拦截系统 `libvulkan` 的加载请求。
  2. `vulkan_check`（arm64-v8a 下）创建隔离命名空间并预载 `liblinkerhook.so`，然后尝试加载自定义驱动；通过 `check_driver_gpu_family`/`check_driver_gpu` 判断是否为目标 GPU 族（Adreno/MALI/Any）。
  3. 成功时返回驱动加载状态；失败时回退到系统驱动。

```mermaid
sequenceDiagram
    participant DL as "驱动选择"
    participant DP as "DriverPlugin"
    participant LH as "linkerhook"
    participant NS as "android_namespace_t"
    participant VKC as "vulkan_check"
    participant DRV as "自定义 Vulkan 驱动"

    DL->>DP: selected = 插件驱动
    VKC->>NS: private_create_namespace("vulkan-check-loader-NS")
    VKC->>LH: linker_ns_dlopen("liblinkerhook.so")
    VKC->>NS: link_namespaces_all_libs(ns)
    VKC->>DRV: dlopen(VULKAN_LOADER_PATH)
    DRV-->>VKC: 驱动句柄/状态
    VKC-->>DL: 设备能力结果
```

**图表来源**
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c#L1-L200)

**分节引用**
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c#L1-L200)
- [FCL/src/main/jni/CMakeLists.txt:201-230](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L201-L230)

## 依赖关系分析

```mermaid
graph LR
    BH["bytehook"] --> F["fcl"]
    L["log"] --> A["androidnsbypass"]
    L --> F
    L --> D["pojavexec"]
    L --> VC["vulkan_check"]
    DLP["dl"] --> F
    DLP --> D
    DLP --> VC
    AND["android"] --> F
    AND --> D
    E["EGL/GLESv2 (arm64-v8a)"] --> PE["pojavexec"]
    E --> VC["vulkan_check"]
    ANS["androidnsbypass"] --> LH["linkerhook"]
    ANS --> PE
    ANS --> VC
```

**图表来源**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

**分节引用**
- [FCL/src/main/jni/CMakeLists.txt:1-335](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/CMakeLists.txt#L1-L335)

## 性能考量
- 插件扫描采用包名缓存（`launcher` SharedPreferences）以减少每次全量查询的成本；当检测到变化时延迟后台校验并重扫，避免阻塞启动主线程。
- `vulkan_check` 在创建 EGL/GLES 上下文进行 GPU 族探测时会临时建/销毁上下文，因此仅在 arm64-v8a 下生效。
- JSound/flite 系列模块按需求提供兼容层，关闭不需要的端口以减少占用。

[此小节为通用优化讨论]

## 常见问题排查

| 问题现象 | 可能原因 | 定位方式 |
| --- | --- | --- |
| `UnsatisfiedLinkError` | 当前 ABI 的 `jniLibs` 目录缺少对应 so，或 nativeLibraryDir 下 ABI 不匹配 | 检查 `FCL/src/main/jniLibs/{abi}` 是否存在对应库；核对设备 ABI 与所编译 ABI 是否一致 |
| 自定义 Vulkan 驱动未被加载 | `linkerhook` 未生效（符号优先级不足）或 GPU 族不符 | 检查 `linkerhook` 是否被提前加载、符号是否全局化（`-z global`）；查看 `vulkan_check` 中 GPU 族判定分支与 log |
| `UNSUPPORTED_VK` 或无可用 Vulkan 设备 | `CUSTOM_VKDRIVER_POSSIBLE` 未在编译期定义（非 arm64-v8a） | 确认构建参数中 `ANDROID_ABI == arm64-v8a`；arm64-v8a 应链接 EGL/GLESv2 |
| v2 插件 `OrderedSpec` 校验失败 | `options` 为空或含重复值；`defaultOrder` 没有恰好覆盖所有选项；继承但缺 `nativeValue` | 检查插件 JSON 中 `ordered.options`/`defaultOrder`/`inheritFrom`/`nativeValue` 的一致性 |
| v2 插件环境变量不可见 | 未声明 `META_PLUGIN_V2` 或对应的 `title.key` 资源 id 为 0 | 检查 meta-data 资源 id 是否配置；确认 env 列表中是否全部为 `NormalEnvV2` |
| FFmpeg 未进入 PATH | 插件未启用或缺少 `libffmpeg.so` | 查看 `FFmpegPlugin.isAvailable` 与 `binPath`；确认符号链接是否建立 |

**分节引用**
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)
- [FCL/src/main/jni/vulkan_check/vulkan_checker.c:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/jni/vulkan_check/vulkan_checker.c#L1-L200)

## 结论
FoldCraftLauncher 通过清晰的 CMake 构建管线将原生能力模块化，并以 `PluginManager` + `AbstractPlugin` 的统一抽象承接插件生态。v1/v2 渲染器声明的双轨并存保障了向后兼容，同时以 `NATIVE_PREFIX = "**|"` 前缀实现启动期的路径透明替换。搭配 `linkerhook` 与 `vulkan_check`，项目在 arm64-v8a 上实现了完整的自定义 Vulkan 驱动接入与能力检测闭环。

## 附录：插件 meta-data key 对照表

| 插件类型 | Meta-data Key | 含义 | 说明 |
| --- | --- | --- | --- |
| 渲染器 v1 | `fclPlugin` | 开关 | 值为 true 表示启用渲染器插件 |
| 渲染器 v1 | `renderer` | 渲染器声明 | 冒号分隔：`id:eglName:glName` |
| 渲染器 v1 | `des` | 描述 | 渲染器名称/描述 |
| 渲染器 v1 | `boatEnv` | Boat 环境变量 | 冒号分隔键值对 |
| 渲染器 v1 | `pojavEnv` | Pojav 环境变量 | 冒号分隔键值对 |
| 渲染器 v1 | `minMCVer` / `maxMCVer` | Minecraft 版本范围 | 可选边界 |
| 渲染器 v2 | `fclPlugin_V2` | 渲染器配置资源 id | 整数资源 id，指向 JSON 配置 |
| 驱动插件 | `fclPlugin` | 开关 | 值为 true 表示启用驱动插件 |
| 驱动插件 | `driver` | 驱动名称 | 展示用名称 |
| 驱动插件 | `driver_lib` | 驱动库文件名 | 可为空，默认为 `libvulkan_freedreno.so` |
| 驱动插件 | `driver_gpu` | GPU 家族 | `adreno`/`mali`/`any`，默认 `adreno` |
| 原生库插件 | `FCLNativePlugin` | 开关 | 值为 true 表示原生库插件 |
| 原生库插件 | `environment` | 环境变量键值对 | 空格分隔 `KEY=VALUE`，支持 `{nativeLibraryDir}` 占位 |
| 原生库插件 | `des` / `minMCVer` / `maxMCVer` | 描述与版本范围 | 同渲染器 v1 |
| FFmpeg 插件 | （无 meta-data） | 固定包名 | 包名 `net.kdt.pojavlaunch.ffmpeg` |

**分节引用**
- [FCL/src/main/java/com/mio/plugin/RendererPlugin.kt:1-450](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/RendererPlugin.kt#L1-L450)
- [FCL/src/main/java/com/mio/plugin/DriverPlugin.kt:1-54](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/DriverPlugin.kt#L1-L54)
- [FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt:1-114](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/NativeLibPlugin.kt#L1-L114)
- [FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt:1-122](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/mio/plugin/FFmpegPlugin.kt#L1-L122)