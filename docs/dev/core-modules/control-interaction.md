---
title: "控制与交互系统（com/tungsten/fcl/control）"
sidebar_label: "控制与交互系统（com/tungsten/fcl/control）"
---

# 控制与交互系统（com/tungsten/fcl/control）

<cite>

**本文档引用的文件**
- [AWTInputEvent.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java)
- [LwjglKeycodeMap.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java)
- [MinecraftKeyBindingMapper.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java)
- [AndroidKeycodeMap.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java)
- [GamepadKeycodeMap.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java)
- [EfficientAndroidLWJGLKeycode.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/EfficientAndroidLWJGLKeycode.java)
- [FCLKeycodes.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java)
- [ControlDirectionData.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java)
- [BaseInfoData.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java)
- [ViewManager.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java)
- [TouchPad.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/TouchPad.java)
- [ControlButton.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ControlButton.java)
- [ControlDirection.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ControlDirection.java)
- [GestureMode.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GestureMode.java)

</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [关键组件深度分析](#关键组件深度分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)

## 简介

本章节聚焦 FoldCraftLauncher 的控制与交互体系，覆盖三类能力：一是游戏内悬浮控件系统的类型、布局坐标系、触摸监听与事件转发机制；二是按键映射机制，包括 AWTInputEvent、LwjglKeycodeMap 的键码对照与 MinecraftKeyBindingMapper 的绑定规则；三是 FCL 与 ZL2 之间控制布局的转换逻辑，涉及 JSON 布局字段映射、方向轴互换与翻转、按钮编号到动作名称的转换规则。文档同时记录 `ControlDirectionData.equals` 方法参数类型相关设计、触摸控制器代理客户端的职责边界，以及常见问题的排查思路。

该体系由数据模型层、视图层、输入桥接层和控制布局服务层协同构成。触摸事件从 Android View 进入后，经由 `ViewManager` 定位到具体控件，再由控件依据自身事件数据把输入转换为键盘、鼠标或虚拟摇杆输入，最终通过 LWJGL 通道传入游戏。

## 项目结构

`com.tungsten.fcl.control` 包下的控制子系统按职责分层组织：

- 数据模型位于 `control/data`：描述布局坐标、尺寸、可见性、样式与事件数据。
- 视图位于 `control/view`：把数据模型渲染为屏幕上的悬浮控件，并承接触摸事件。
- 键码映射位于 `fclauncher/keycodes`：在安卓键码、FCL 内部键码、LWJGL/GLFW 键码与 Minecraft 新式绑定字符串之间建立映射。

```mermaid
graph TB
    subgraph "数据模型层"
        B["BaseInfoData<br/>位置与尺寸"]
        CD["ControlDirectionData<br/>方向控件数据"]
        CB["ControlButtonData<br/>按钮控件数据"]
    end
    subgraph "视图层"
        VM["ViewManager<br/>视图管理与触摸分发"]
        CT["ControlButton<br/>按钮视图"]
        CDir["ControlDirection<br/>方向键视图"]
        TP["TouchPad<br/>摇杆视图"]
    end
    subgraph "输入与键码层"
        AKM["AndroidKeycodeMap"]
        LKM["LwjglKeycodeMap"]
        MKM["MinecraftKeyBindingMapper"]
        GKPM["GamepadKeycodeMap"]
        EAK["EfficientAndroidLWJGLKeycode"]
        AWT["AWTInputEvent"]
        FC["FCLKeycodes"]
    end

    B --> VM
    CD --> VM
    CB --> VM
    VM --> CT
    VM --> CDir
    VM --> TP
    VM --> AKM
    VM --> EAK
    AKM --> FC
    LKM --> FC
    MKM --> FC
    GKPM --> FC
```

**图表数据来源**
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)

**节内引用来源**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

## 核心组件

### 悬浮控件与布局坐标系

`ViewManager` 是悬浮控件生命周期与分发的中枢。它负责初始化菜单视图、编辑操作栏，并在控制器、控件组或编辑模式变化时重建控制上下文。视图层级以 `translationZ` 管理叠放顺序：菜单视图使用较高的 z 序值，编辑栏其次，按钮则按所属控件组的排序计算 z 序，避免新增按钮被未更新的其他组遮挡。

布局坐标信息集中在 `BaseInfoData` 中，它提供百分比位置、绝对尺寸和百分比尺寸两种尺寸模式，并通过 `visibilityTypeProperty` 控制控件在“始终显示”“仅在游玩界面显示”“仅菜单界面显示”三种状态下的可见性。坐标值以 10 倍放大存储，便于整数运算减少浮点累积误差。触摸事件最终落在具体控件上，由控件的数据对象决定其位置与大小如何应用到实际 View 上。

| 概念 | 说明 | 主要载体 |
|---|---|---|
| 相对位置 | 左上角相对于父容器宽高的百分比 | `BaseInfoData.xPositionProperty`、`yPositionProperty` |
| 绝对尺寸 | 以 dp 为单位的高和宽 | `BaseInfoData.absoluteWidthProperty`、`absoluteHeightProperty` |
| 百分比尺寸 | 宽高相对父容器的比例 | `BaseInfoData.percentageWidthProperty`、`percentageHeightProperty` |
| 可见性策略 | 在全屏、游玩界面、菜单界面分别是否显示 | `BaseInfoData.visibilityTypeProperty` |
| 尺寸模式 | 百分比或绝对值 | `BaseInfoData.sizeTypeProperty` |

**节内引用来源**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

### 触摸监听与事件转发

`ViewManager` 在设置阶段完成视图初始化、控制器加载与编辑器绑定。它对不同控件组提供统一的添加、删除、跨组复制和移动语义；对撤销恢复流程维护受影响组的旧 id 集合，摘除陈旧视图后按目标重新渲染。控件本身继承统一的 `CustomView` 抽象，因此按钮、方向键与自定义视图都能收到触摸回调。

```mermaid
sequenceDiagram
    participant 用户 as "用户触摸"
    participant 底图层 as "游戏渲染视图"
    participant 管理器 as "ViewManager"
    participant 目标控件 as "对应 CustomView"
    participant 控件数据 as "控件数据模型"
    participant 游戏 as "Minecraft"

    用户->>底图层: 触摸屏幕
    底图层-->>管理器: 根据坐标命中测试选择视图
    alt 命中了悬浮控件
        管理器->>目标控件: 下发触摸事件
        目标控件->>控件数据: 读取基础信息、事件与样式配置
        控件数据-->>目标控件: 返回动作信息
        目标控件-->>游戏: 转换为键盘、鼠标或摇杆输入
    else 未命中任何控件
        管理器-->>游戏: 不拦截触摸
    end
```

**图表数据来源**
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)
- [GestureMode.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GestureMode.java)

**节内引用来源**
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)

### 控件类型与绘制约定

控件类型通过数据模型区分：

- **按钮控件**：承载文本、图片与点击事件。
- **方向控件**：承载上下左右四个方向的独立事件。
- **自定义控件**：通过通用视图接口扩展其他控件形态。

`ViewManager` 在添加控件时，会根据控件实例类型写入按钮列表或方向列表，随后保存控制器配置。渲染时按当前活动控件组输出视图树，跨组复制或移动到非活动组时会触发整体重建。

| 控件类型 | 数据类 | 行为特征 |
|---|---|---|
| 按钮 | `ControlButtonData` | 支持文本、图片和按键事件 |
| 方向 | `ControlDirectionData` | 支持独立的方向事件与方向样式 |
| 自定义 | `CustomControl` | 统一视图与数据生命周期契约 |

**节内引用来源**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)

### 按键映射机制

FoldCraftLauncher 通过多张键码表把不同来源的输入收敛到统一的 FCL 键码空间：

- **安卓键码到 FCL 键码**：`AndroidKeycodeMap` 维护有序数组并使用二分查找进行快速匹配，将安卓物理键如数字键、字母键、方向键、功能键、组合修饰键和数字小键盘映射为 `FCLKeycodes`。
- **安卓键码到 LWJGL 键码**：`EfficientAndroidLWJGLKeycode` 同样基于有序映射表，把 Android `KeyEvent` 直接转换为 LWJGL 对应的 GLFW 键码常量，用于原生输入通道。
- **LWJGL 键码到 FCL 键码**：`LwjglKeycodeMap` 用静态 Map 实现反向查找，找不到映射时使用未知键码。
- **手柄键位**：`GamepadKeycodeMap` 定义手柄按键、左摇杆方向与鼠标模拟值的固定编号区间，并把常用手柄键映射为空格、Q、E、F、ESC、Tab 等。
- **Minecraft 键绑定字符串**：`MinecraftKeyBindingMapper` 支持新版绑定键名和旧版直接存储的 LWJGL2 整型两种格式，并内置鼠标和键盘绑定到 GLFW 键号的 switch 映射。

```mermaid
flowchart TD
    A["外部输入"] --> B{"安卓物理键？"}
    B -->|是| C["AndroidKeycodeMap.convertKeycode"]
    B -->|否| D{"已解析为 LWJGL 键码？"}
    D -->|是| E["LwjglKeycodeMap.convertKeycode"]
    D -->|否| F{"手柄按键？"}
    F -->|是| G["GamepadKeycodeMap.convert"]
    F -->|否| H{"Minecraft 绑定字符串？"}
    H -->|是| I["MinecraftKeyBindingMapper.mapBindingToKeycode"]
    H -->|否| J["保留默认键码或未知键码"]
    C --> K["FCLKeycodes"]
    E --> K
    G --> K
    I --> K
    J --> K
```

**图表数据来源**
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [EfficientAndroidLWJGLKeycode.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/EfficientAndroidLWJGLKeycode.java#L1-L120)
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)

**节内引用来源**
- [AWTInputEvent.java:1-913](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L913)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)

#### AWTInputEvent 的角色

`AWTInputEvent` 保留了 AWT 输入事件常量集合，包括修饰符掩码、按键事件类型和虚拟键码。FoldCraftLauncher 将其作为与 AWT 事件模型对齐的兼容层，避免后续处理代码依赖外部 JDK 实现细节。触摸与键盘事件的修饰位可以在这一层做初步规范化，再由上层键码表转换为 FCL 键码。

**节内引用来源**
- [AWTInputEvent.java:1-913](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L913)

#### MinecraftKeyBindingMapper 的绑定规则

`MinecraftKeyBindingMapper` 承担 Minecraft 键绑定字符串到 GLFW 键码的翻译职责。对于形如 `key.` 的新式绑定，它调用 `getGlfwKeycode` 执行 case 匹配；否则尝试把原字符串解析为 LWJGL2 整型键值。找不到对应项时返回传入的默认键码，确保旧存档或异常配置不会导致运行时崩溃。

| 输入形式 | 处理方式 | 结果 |
|---|---|---|
| `null` | 返回默认值 | 默认键码 |
| `key.mouse.*` | 映射到鼠标 GLFW 键号 | 左、右、中及侧键 |
| `key.keyboard.*` | 映射到对应按键 GLFW 键号 | 字母、数字、功能键、组合键、方向键、数字小键盘 |
| LWJGL2 整数 | 直接解析 | 旧版本 MC 键绑定 |
| 未识别绑定 | 返回默认值 | 保持安全回退 |

**节内引用来源**
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)

### FCL 与 ZL2 控制布局转换

FCL 与 ZL2 的布局通过 JSON 序列化传输。两者的数据结构都遵循 `ControlViewGroup` 描述的组级布局，组内包含按钮列表与方向列表；每个条目由基础信息、样式和事件组成。转换时需关注以下问题：

1. **字段名称与数值精度差异**：新旧实现可能对 `xPosition`、`yPosition`、`absoluteWidth`、`percentageHeight` 等字段的命名或小数精度不一致，造成导入后位置偏移。
2. **方向轴映射**：ZL2 的方向键坐标系可能与 FCL 不一致，需要检查上下左右四向事件是否发生 X/Y 轴互换或正反翻转。若同一方向触发多个方向事件，应先确认 `ControlDirectionData.eventProperty` 各方向的编码是否一致。
3. **按钮编号与动作名称**：按钮的可视化编号与底层动作名称可能来自不同来源。动作字符串应走 `MinecraftKeyBindingMapper` 或 `LwjglKeycodeMap` 的标准键码路径，不应直接拼接无意义编号。
4. **分组归属与 id 一致性**：复制操作会生成新的控件 id，移动操作应保持原 id。如果导入布局后出现重复 id，通常是因为视图重建前源组未先删除目标。
5. **布局不可见或不生效**：需检查控件可见性是否被限制为 `IN_GAME`、`MENU` 等模式，以及所在组数据是否已完成加载。

**节内引用来源**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)

### ControlDirectionData.equals 参数类型笔误的修复背景

`ControlDirectionData` 暴露的相等判断方法接收的是另一个 `ControlDirectionData` 引用，而不是 Java 标准 `Object` 参数。这种写法把“比较两个同类型数据对象”写成强约束方法签名，虽然编译期更安全，但容易与泛型集合、反射适配或历史工具方法产生签名不匹配。此外，该类还实现了 `CustomControl` 与 `Observable`，因此外部框架更可能通过统一接口类型进行调用。

修复思路是：

- 对外暴露稳定的同类型 `equals(ControlDirectionData)` 方法用于业务比较。
- 同时提供符合 Java 约定的 `equals(Object)` 重载，在参数非预期类型时安全回退，避免空指针与强制转换异常。
- 相等语义应保持“唯一 id 相同即视为同一方向控件”，以便在撤销、克隆、跨组操作、去重校验等场景中稳定工作。

**节内引用来源**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)

### TouchController 代理客户端工作原理

在本仓库的已检索证据中，并未发现名为 `TouchController` 的 Java 类。与触摸控制职责更接近的实现是：

- `TouchPad` 表示触摸摇杆视图，承担摇杆区域的大小、中心点和滑出距离等几何参数。
- `ControlDirection` 表示方向键视图，把触摸位移转化为上、下、左、四向组合事件。
- `ControlButton` 表示按钮视图，把按下、抬起、长按等触摸生命周期转换为按钮动作。
- `GestureMode` 描述手势模式，例如点击、长按或滑动模式差异。

这些视图通过 `ViewManager` 添加到游戏底图层之上，因此它们既可以响应触摸并阻止冒泡，也可以在不命中悬浮控件时继续把触摸传给游戏。若未来引入名为 `TouchController` 的代理客户端，其职责边界应限定为“在触摸层与控制数据模型之间传递事件”，不应替代 `ViewManager` 的组管理和撤销历史记录职责。

**节内引用来源**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [GestureMode.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GestureMode.java)

## 架构总览

```mermaid
graph TB
    UI["触控触摸<br/>Android View"] --> VM["ViewManager"]
    VM --> Views["ControlButton / ControlDirection / TouchPad"]
    Views --> Data["控件数据模型<br/>基础信息、样式、事件"]
    Data --> Maps["键码映射表<br/>Android、LWJGL、MC、手柄"]
    Maps --> Game["LWJGL 游戏输入通道"]
    VM --> History["撤销与恢复历史"]
    VM --> Layout["控件组与布局缓存"]
    History --> Layout
```

**图表数据来源**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)

## 关键组件深度分析

### ViewManager 的状态与渲染路径

`ViewManager` 保存选中控件、编辑栏、加载中布局 id 集合与本轮加载进度。其 `setup` 流程依次创建菜单视图、操作栏并初始化控制器；在控制器、控件组和编辑模式发生变化时重新初始化。添加控件时采用轻量渲染路径，直接为活动组新增视图；跨组操作则先修改数据再触发整体重建。

```mermaid
flowchart TD
    S["setup"] --> M["创建菜单视图"]
    M --> E["创建编辑栏"]
    E --> C["初始化控制器"]
    C --> A["监听控制器、控件组与编辑模式变化"]
    A --> R["渲染当前组"]
    R --> T{"触摸命中悬浮控件？"}
    T -->|是| P["交给具体视图处理"]
    T -->|否| G["透传给游戏"]
    P --> W["写回数据"]
    W --> H["记录撤销历史"]
    H --> R
```

**图表数据来源**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)

**节内引用来源**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)

### BaseInfoData 布局坐标系

`BaseInfoData` 同时表达位置和尺寸两种布局维度。位置以百分比存储，乘以 10 得到整数属性值；尺寸则按 `sizeType` 在绝对尺寸与百分比尺寸之间切换。可见性类型允许控件只在游玩界面或菜单界面出现，从而降低调试期与运行期的视觉干扰。

```mermaid
classDiagram
    class BaseInfoData {
        +VisibilityType visibilityType
        +int xPosition
        +int yPosition
        +SizeType sizeType
        +int absoluteWidth
        +int absoluteHeight
        +PercentageSize percentageWidth
        +PercentageSize percentageHeight
        +setXPosition(value)
        +setYPosition(value)
        +setSizeType(type)
        +isVisible(context)
    }
```

**图表数据来源**
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

**节内引用来源**
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

### ControlDirectionData 的结构

`ControlDirectionData` 持有方向控件的唯一 id、样式属性、基础信息和方向事件。它还提供断开样式监听的方法，以便控件被删除或布局替换时及时释放旧样式对象的引用。

```mermaid
classDiagram
    class ControlDirectionData {
        +String id
        +ObjectProperty~ControlDirectionStyle~ styleProperty
        +ObjectProperty~BaseInfoData~ baseInfoProperty
        +ObjectProperty~DirectionEventData~ eventProperty
        +setStyle(style)
        +setBaseInfo(info)
        +setEvent(event)
        +detachStyleListener()
    }
    class BaseInfoData
    class ControlDirectionStyle
    class DirectionEventData

    ControlDirectionData --> BaseInfoData : "包含"
    ControlDirectionData --> ControlDirectionStyle : "引用"
    ControlDirectionData --> DirectionEventData : "触发"
```

**图表数据来源**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

**节内引用来源**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)

### 布局文件 JSON Schema 参考与常用字段

JSON 布局以控件组为顶层单元，内部可包含按钮与方向两类子元素。以下字段在 FCL 中已被直接使用，可作为布局文件参考：

| 字段路径 | 类型 | 含义 | 备注 |
|---|---|---|---|
| `id` | 字符串 | 控件唯一标识 | 复制时会重新生成；移动时保持不变 |
| `baseInfo.xPosition` | 数值 | 横向位置 | 实际值为 1/10 像素比存储 |
| `baseInfo.yPosition` | 数值 | 纵向位置 | 同上 |
| `baseInfo.sizeType` | 枚举 | 百分比或绝对 | 决定使用百分比尺寸还是绝对尺寸 |
| `baseInfo.absoluteWidth` | 数值 | 绝对宽度 | 单位 dp |
| `baseInfo.absoluteHeight` | 数值 | 绝对高度 | 单位 dp |
| `baseInfo.percentageWidth` | 对象 | 相对百分比宽高 | 供尺寸模式使用 |
| `baseInfo.percentageHeight` | 对象 | 相对百分比宽高 | 供尺寸模式使用 |
| `baseInfo.visibilityType` | 枚举 | ALWAYS、IN_GAME、MENU | 控制可见域 |
| `style` | 对象 | 控件外观样式 | 删除或替换时需要断开样式监听 |
| `event` | 对象 | 按键、摇杆或文本事件 | 动作名称应遵循标准键码映射 |

当 ZL2 布局字段名称与上述命名不一致时，应在转换器中对齐名称、统一数值精度，并补齐缺失的 `baseInfo` 字段以避免控件被挤到 0,0 位置。

**节内引用来源**
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)

## 依赖关系分析

键码体系的依赖呈现清晰的单向收敛：所有外部键码最终都落回 `FCLKeycodes`，再由上层统一转发至 LWJGL 游戏层。

```mermaid
graph LR
    AWT["AWTInputEvent"] --> FC["FCLKeycodes"]
    AKM["AndroidKeycodeMap"] --> FC
    LKM["LwjglKeycodeMap"] --> FC
    MKM["MinecraftKeyBindingMapper"] --> FC
    GKPM["GamepadKeycodeMap"] --> FC
    EAK["EfficientAndroidLWJGLKeycode"] --> FC
    Views["视图层"] --> AC["输入与键码层"]
    AC --> FC
```

**图表数据来源**
- [AWTInputEvent.java:1-913](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L913)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)

**节内引用来源**
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)

## 性能考量

键码映射普遍采用定长并行数组或静态 HashMap，避免每次触摸都构造对象。`AndroidKeycodeMap` 使用有序数组配合二分查找，适合键量固定的纯数字索引场景；`LwjglKeycodeMap` 使用哈希表，适合任意 FCL 键码到 GLFW 键码的反查。视图层的 `ViewManager` 对加载中布局设置了最短显示时长与重复申请保护，避免短耗时布局解析时的闪烁提示；同时在撤销恢复时只摘除受影响的视图，而非无条件重建整个屏幕，以降低高频编辑下的重绘成本。

## 故障排查指南

### 按键错位

典型原因包括：

- 把安卓 DPAD 或其他导航键错误映射到了方向键以外的字母键。
- `GamepadKeycodeMap` 中虚拟摇杆映射值与手柄设备驱动产生的实际键值不一致。
- `MinecraftKeyBindingMapper` 遇到无法解析的绑定字符串，直接返回默认值，导致玩家认为按键没有反应。

排查步骤：

1. 打开日志，确认原始输入键值属于哪一张映射表。
2. 检查安卓物理键是否走了 `AndroidKeycodeMap`；如果是手柄键，确认是否进入 `GamepadKeycodeMap`。
3. 若绑定值形如 `key.` 字符串，进入 `MinecraftKeyBindingMapper.getGlfwKeycode`；若是旧整数，进入整型分支。
4. 若最终仍是未知键码，检查 `FCLKeycodes.KEY_UNKNOWN` 是否被误写回控制器。

**节内引用来源**
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)

### 悬浮控件遮挡游戏内容

可能的原因与对策：

- 控件 z 序过高，覆盖了菜单以外的游戏界面。应调整 `ViewManager` 中的 z 序计算逻辑，确保按钮只按组序排序，菜单和编辑栏保持在更高、更可控的层级。
- 控件可见性设置为 ALWAYS，但坐标或尺寸过大，挡住了主视角区域。应检查 `BaseInfoData` 的位置、尺寸与 `visibilityType`。
- 触摸命中了隐藏在游戏画面之上的透明控件。可通过临时缩小控件或关闭悬浮控件查看游戏实际内容。
- 横竖屏切换后百分比坐标未重建，导致控件偏离预期。应触发视图重建并使布局重新依据父容器宽高计算。

**节内引用来源**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

### ZL2 布局导入后失效

常见根因如下：

- JSON 字段命名与 FCL 期望不一致，导致位置、尺寸或可见性解析为空或默认值。
- 方向事件 X/Y 轴互换或翻转方向不一致，表现为向上变成向下，或左右颠倒。
- 按钮的动作名称不是标准键绑定字符串，因而落入 `MinecraftKeyBindingMapper` 的默认回退分支。
- 控件组尚未加载完成就被操作，触发“数据正在加载”的保护提示。
- 跨组移动时未按顺序先删后加，导致重复 id 或视图残留。

排查建议：

1. 核对布局文件中的 `baseInfo` 是否存在且数值范围合理。
2. 打开对应组的按钮与方向列表，逐项检查事件名称。
3. 对比 ZL2 原始布局与导入后布局的方向轴编码。
4. 切换控制器或控件组后确认列表重建完成，再验证按钮可点击。

**节内引用来源**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)

## 结论

FoldCraftLauncher 的控制与交互体系以 `BaseInfoData` 表达布局几何，以 `ViewManager` 统一视图生命周期与触摸分发，以多张键码映射表收敛安卓、LWJGL、手柄和 Minecraft 绑定输入，最终稳定归一到 `FCLKeycodes`。ZL2 布局转换的核心在于名称对齐、方向轴校验、动作名称标准化与跨组操作的 id 一致性。`ControlDirectionData` 的类型化比较方法和视图层的撤销恢复机制，为复杂编辑场景提供了可预测的数据与视图状态。排查常见问题时，优先沿“输入来源 → 映射表 → FCL 键码 → 控件事件 → 游戏输入通道”这条链路定位断点，可以较快找出布局错位、按键错误或布局导入失效的真正原因。