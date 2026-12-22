---
title: "Control and interaction system (com/tungsten/fcl/control)"
sidebar_label: "Control and interaction system (com/tungsten/fcl/control)"
---

# Control and interaction system (com/tungsten/fcl/control)

<cite>

**Files referenced in this document**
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

## Contents
1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Architecture overview](#architecture-overview)
5. [In-depth analysis of key components](#in-depth-analysis-of-key-components)
6. [Dependency analysis](#dependency-analysis)
7. [Performance considerations](#performance-considerations)
8. [Troubleshooting guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction

This section focuses on the control and interaction system of FoldCraftLauncher and covers three capabilities: first, the types, layout coordinate system, touch listening and event forwarding mechanism of the in-game floating control system; second, the key mapping mechanism, including the keycode correspondence of AWTInputEvent and LwjglKeycodeMap and the binding rules of MinecraftKeyBindingMapper; third, the conversion logic of control layouts between FCL and ZL2, involving JSON layout field mapping, direction axis swapping and flipping, and the rules for converting button numbers to action names. The document also records the design related to the parameter type of the `ControlDirectionData.equals` method, the responsibility boundary of the touch controller proxy client, and troubleshooting ideas for common problems.

The system is composed of the data model layer, the view layer, the input bridging layer and the control layout service layer working together. After a touch event enters from an Android View, `ViewManager` locates the specific control, and the control then converts the input into keyboard, mouse or virtual joystick input according to its own event data, which is finally passed into the game through the LWJGL channel.

## Project structure

The control subsystem under the `com.tungsten.fcl.control` package is organized in layers by responsibility:

- The data model lives in `control/data`: it describes layout coordinates, size, visibility, style and event data.
- The views live in `control/view`: they render the data model as floating controls on screen and receive touch events.
- Keycode mapping lives in `fclauncher/keycodes`: it establishes mappings among Android keycodes, FCL internal keycodes, LWJGL/GLFW keycodes and the new-style Minecraft binding strings.

```mermaid
graph TB
    subgraph "Data model layer"
        B["BaseInfoData<br/>position and size"]
        CD["ControlDirectionData<br/>direction control data"]
        CB["ControlButtonData<br/>button control data"]
    end
    subgraph "View layer"
        VM["ViewManager<br/>view management and touch dispatch"]
        CT["ControlButton<br/>button view"]
        CDir["ControlDirection<br/>direction key view"]
        TP["TouchPad<br/>joystick view"]
    end
    subgraph "Input and keycode layer"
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

**Diagram sources**
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)

**Section sources**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

## Core components

### Floating controls and the layout coordinate system

`ViewManager` is the hub for the lifecycle and dispatch of floating controls. It initializes the menu view and the editing action bar, and rebuilds the control context when the controller, the control group or the editing mode changes. The view hierarchy manages stacking order with `translationZ`: the menu view uses a higher z-order value, the editing bar comes next, and buttons compute their z-order from the ordering of the control group they belong to, so that newly added buttons are not occluded by other groups that have not been updated.

Layout coordinate information is centralized in `BaseInfoData`. It provides percentage positions and two size modes, absolute size and percentage size, and controls the visibility of a control in the three states "always shown", "shown only on the in-game screen" and "shown only on the menu screen" through `visibilityTypeProperty`. Coordinate values are stored scaled by 10, which makes integer arithmetic possible and reduces floating-point accumulation error. Touch events finally land on a specific control, and the data object of that control determines how its position and size are applied to the actual View.

| Concept | Description | Main carrier |
|---|---|---|
| Relative position | Percentage of the top-left corner relative to the width and height of the parent container | `BaseInfoData.xPositionProperty`, `yPositionProperty` |
| Absolute size | Height and width in dp | `BaseInfoData.absoluteWidthProperty`, `absoluteHeightProperty` |
| Percentage size | Ratio of width and height relative to the parent container | `BaseInfoData.percentageWidthProperty`, `percentageHeightProperty` |
| Visibility policy | Whether it is shown in full screen, on the in-game screen and on the menu screen respectively | `BaseInfoData.visibilityTypeProperty` |
| Size mode | Percentage or absolute value | `BaseInfoData.sizeTypeProperty` |

**Section sources**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

### Touch listening and event forwarding

During the setup phase, `ViewManager` completes view initialization, controller loading and editor binding. It provides unified add, delete, cross-group copy and move semantics for different control groups; for the undo and redo flow it maintains the set of old ids of the affected groups, removes stale views and then re-renders according to the target. The controls themselves inherit the unified `CustomView` abstraction, so buttons, direction keys and custom views can all receive touch callbacks.

```mermaid
sequenceDiagram
    participant User as "User touch"
    participant BaseLayer as "Game render view"
    participant Manager as "ViewManager"
    participant TargetControl as "Corresponding CustomView"
    participant ControlData as "Control data model"
    participant Game as "Minecraft"

    User->>BaseLayer: Touch the screen
    BaseLayer-->>Manager: Select the view by hit testing with the coordinates
    alt A floating control is hit
        Manager->>TargetControl: Dispatch the touch event
        TargetControl->>ControlData: Read base info, event and style configuration
        ControlData-->>TargetControl: Return action information
        TargetControl-->>Game: Convert to keyboard, mouse or joystick input
    else No control is hit
        Manager-->>Game: Do not intercept the touch
    end
```

**Diagram sources**
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)
- [GestureMode.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GestureMode.java)

**Section sources**
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)

### Control types and drawing conventions

Control types are distinguished by the data model:

- **Button control**: carries text, images and click events.
- **Direction control**: carries independent events for the up, down, left and right directions.
- **Custom control**: extends other control shapes through the generic view interface.

When adding a control, `ViewManager` writes it into the button list or the direction list according to the type of the control instance, and then saves the controller configuration. During rendering it outputs the view tree for the currently active control group; copying or moving across groups to a non-active group triggers a full rebuild.

| Control type | Data class | Behavior |
|---|---|---|
| Button | `ControlButtonData` | Supports text, images and key events |
| Direction | `ControlDirectionData` | Supports independent direction events and direction styles |
| Custom | `CustomControl` | Unified view and data lifecycle contract |

**Section sources**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)

### Key mapping mechanism

FoldCraftLauncher converges inputs from different sources into the unified FCL keycode space through several keycode tables:

- **Android keycode to FCL keycode**: `AndroidKeycodeMap` maintains a sorted array and uses binary search for fast matching, mapping Android physical keys such as number keys, letter keys, arrow keys, function keys, combination modifier keys and the numeric keypad to `FCLKeycodes`.
- **Android keycode to LWJGL keycode**: `EfficientAndroidLWJGLKeycode` is likewise based on a sorted mapping table and converts an Android `KeyEvent` directly into the corresponding LWJGL GLFW keycode constants, for the native input channel.
- **LWJGL keycode to FCL keycode**: `LwjglKeycodeMap` implements the reverse lookup with a static Map, and uses the unknown keycode when no mapping is found.
- **Gamepad keys**: `GamepadKeycodeMap` defines fixed number ranges for gamepad buttons, left stick directions and mouse emulation values, and maps common gamepad keys to Space, Q, E, F, ESC, Tab and so on.
- **Minecraft key binding strings**: `MinecraftKeyBindingMapper` supports both the new-style binding key names and the old-style directly stored LWJGL2 integers, and has a built-in switch mapping from mouse and keyboard bindings to GLFW key numbers.

```mermaid
flowchart TD
    A["External input"] --> B{"Android physical key?"}
    B -->|Yes| C["AndroidKeycodeMap.convertKeycode"]
    B -->|No| D{"Already resolved to an LWJGL keycode?"}
    D -->|Yes| E["LwjglKeycodeMap.convertKeycode"]
    D -->|No| F{"Gamepad button?"}
    F -->|Yes| G["GamepadKeycodeMap.convert"]
    F -->|No| H{"Minecraft binding string?"}
    H -->|Yes| I["MinecraftKeyBindingMapper.mapBindingToKeycode"]
    H -->|No| J["Keep the default keycode or the unknown keycode"]
    C --> K["FCLKeycodes"]
    E --> K
    G --> K
    I --> K
    J --> K
```

**Diagram sources**
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [EfficientAndroidLWJGLKeycode.java:1-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/EfficientAndroidLWJGLKeycode.java#L1-L120)
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)

**Section sources**
- [AWTInputEvent.java:1-913](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L913)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)

#### The role of AWTInputEvent

`AWTInputEvent` preserves the set of AWT input event constants, including modifier masks, key event types and virtual keycodes. FoldCraftLauncher uses it as a compatibility layer aligned with the AWT event model, so that subsequent processing code does not depend on external JDK implementation details. The modifier bits of touch and keyboard events can be normalized preliminarily at this layer, and then converted to FCL keycodes by the upper keycode tables.

**Section sources**
- [AWTInputEvent.java:1-913](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L913)

#### Binding rules of MinecraftKeyBindingMapper

`MinecraftKeyBindingMapper` is responsible for translating Minecraft key binding strings into GLFW keycodes. For new-style bindings of the form `key.`, it calls `getGlfwKeycode` to perform case matching; otherwise it tries to parse the original string as an LWJGL2 integer key value. When no matching entry is found it returns the passed-in default keycode, ensuring that old saves or abnormal configurations do not cause a runtime crash.

| Input form | Handling | Result |
|---|---|---|
| `null` | Returns the default value | Default keycode |
| `key.mouse.*` | Maps to a mouse GLFW key number | Left, right, middle and side buttons |
| `key.keyboard.*` | Maps to the GLFW key number of the corresponding key | Letters, digits, function keys, combination keys, arrow keys, numeric keypad |
| LWJGL2 integer | Parsed directly | Old-version MC key bindings |
| Unrecognized binding | Returns the default value | Keeps a safe fallback |

**Section sources**
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)

### Control layout conversion between FCL and ZL2

Layouts of FCL and ZL2 are transferred through JSON serialization. The data structures of both follow the group-level layout described by `ControlViewGroup`; a group contains a button list and a direction list, and each entry consists of base info, style and event. The following issues need attention during conversion:

1. **Field name and numeric precision differences**: the old and new implementations may differ in the naming or decimal precision of fields such as `xPosition`, `yPosition`, `absoluteWidth` and `percentageHeight`, causing position offsets after import.
2. **Direction axis mapping**: the direction key coordinate system of ZL2 may differ from that of FCL, so it is necessary to check whether the up, down, left and right events have undergone an X/Y axis swap or a forward and backward flip. If the same direction triggers multiple direction events, first confirm whether the encoding of each direction in `ControlDirectionData.eventProperty` is consistent.
3. **Button numbers and action names**: the visual number of a button and its underlying action name may come from different sources. Action strings should go through the standard keycode path of `MinecraftKeyBindingMapper` or `LwjglKeycodeMap`, and should not be built by directly concatenating meaningless numbers.
4. **Group membership and id consistency**: a copy operation generates a new control id, while a move operation should keep the original id. If duplicate ids appear after importing a layout, it is usually because the source group was not removed from the target before the view was rebuilt.
5. **Layout invisible or not taking effect**: check whether the control visibility is restricted to modes such as `IN_GAME` and `MENU`, and whether the data of the group it belongs to has finished loading.

**Section sources**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)

### Background of the ControlDirectionData.equals parameter type typo fix

The equality method exposed by `ControlDirectionData` accepts another `ControlDirectionData` reference rather than the standard Java `Object` parameter. This form writes "comparing two data objects of the same type" as a strongly constrained method signature; although it is safer at compile time, it easily produces signature mismatches with generic collections, reflection adaptation or historical utility methods. In addition, the class also implements `CustomControl` and `Observable`, so external frameworks are more likely to call it through the unified interface type.

The fix approach is:

- Expose a stable same-type `equals(ControlDirectionData)` method for business comparisons.
- Also provide an `equals(Object)` overload that conforms to the Java convention, falling back safely when the parameter is not of the expected type, avoiding null pointer and cast exceptions.
- The equality semantics should stay "the same unique id means the same direction control", so that it works stably in scenarios such as undo, cloning, cross-group operations and deduplication checks.

**Section sources**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)

### How the TouchController proxy client works

In the evidence retrieved from this repository, no Java class named `TouchController` was found. The implementations closer to the touch control responsibility are:

- `TouchPad` represents the touch joystick view and takes on geometric parameters such as the size, center point and slide-out distance of the joystick area.
- `ControlDirection` represents the direction key view and converts touch displacement into up, down, left and four-direction combination events.
- `ControlButton` represents the button view and converts the touch lifecycle of press, release and long press into button actions.
- `GestureMode` describes gesture modes, such as the differences between tap, long press and swipe modes.

These views are added above the game base layer through `ViewManager`, so they can either respond to touches and stop propagation, or continue passing touches to the game when no floating control is hit. If a proxy client named `TouchController` is introduced in the future, its responsibility boundary should be limited to "passing events between the touch layer and the control data model", and it should not replace the group management and undo history responsibilities of `ViewManager`.

**Section sources**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [GestureMode.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/GestureMode.java)

## Architecture overview

```mermaid
graph TB
    UI["Touch input<br/>Android View"] --> VM["ViewManager"]
    VM --> Views["ControlButton / ControlDirection / TouchPad"]
    Views --> Data["Control data model<br/>base info, style, event"]
    Data --> Maps["Keycode mapping tables<br/>Android, LWJGL, MC, gamepad"]
    Maps --> Game["LWJGL game input channel"]
    VM --> History["Undo and redo history"]
    VM --> Layout["Control groups and layout cache"]
    History --> Layout
```

**Diagram sources**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)

## In-depth analysis of key components

### State and rendering path of ViewManager

`ViewManager` holds the selected control, the editing bar, the set of ids of layouts being loaded and the loading progress of the current round. Its `setup` flow creates the menu view and the action bar in turn and initializes the controller; it re-initializes when the controller, the control group or the editing mode changes. When adding a control it uses a lightweight rendering path and adds a view directly for the active group; cross-group operations modify the data first and then trigger a full rebuild.

```mermaid
flowchart TD
    S["setup"] --> M["Create the menu view"]
    M --> E["Create the editing bar"]
    E --> C["Initialize the controller"]
    C --> A["Listen for controller, control group and editing mode changes"]
    A --> R["Render the current group"]
    R --> T{"Does the touch hit a floating control?"}
    T -->|Yes| P["Hand it to the specific view"]
    T -->|No| G["Pass it through to the game"]
    P --> W["Write back to the data"]
    W --> H["Record undo history"]
    H --> R
```

**Diagram sources**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)

**Section sources**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)

### The BaseInfoData layout coordinate system

`BaseInfoData` expresses both layout dimensions of position and size. The position is stored as a percentage and multiplied by 10 to obtain the integer property value; the size switches between absolute size and percentage size according to `sizeType`. The visibility type allows a control to appear only on the in-game screen or only on the menu screen, reducing visual interference during debugging and at runtime.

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

**Diagram sources**
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

**Section sources**
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

### Structure of ControlDirectionData

`ControlDirectionData` holds the unique id, style property, base info and direction event of a direction control. It also provides a method for detaching the style listener, so that the reference to the old style object is released in time when the control is deleted or the layout is replaced.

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

    ControlDirectionData --> BaseInfoData : "contains"
    ControlDirectionData --> ControlDirectionStyle : "references"
    ControlDirectionData --> DirectionEventData : "triggers"
```

**Diagram sources**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

**Section sources**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)

### JSON schema reference and common fields of layout files

A JSON layout takes the control group as its top-level unit, and may contain two kinds of child elements: buttons and directions. The following fields are already used directly in FCL and can serve as a reference for layout files:

| Field path | Type | Meaning | Notes |
|---|---|---|---|
| `id` | String | Unique identifier of the control | Regenerated on copy; kept unchanged on move |
| `baseInfo.xPosition` | Number | Horizontal position | The actual value is stored as a 1/10 pixel ratio |
| `baseInfo.yPosition` | Number | Vertical position | Same as above |
| `baseInfo.sizeType` | Enum | Percentage or absolute | Determines whether percentage size or absolute size is used |
| `baseInfo.absoluteWidth` | Number | Absolute width | Unit: dp |
| `baseInfo.absoluteHeight` | Number | Absolute height | Unit: dp |
| `baseInfo.percentageWidth` | Object | Relative percentage width and height | Used by the size mode |
| `baseInfo.percentageHeight` | Object | Relative percentage width and height | Used by the size mode |
| `baseInfo.visibilityType` | Enum | ALWAYS, IN_GAME, MENU | Controls the visible scope |
| `style` | Object | Appearance style of the control | The style listener must be detached on deletion or replacement |
| `event` | Object | Key, joystick or text event | Action names should follow the standard keycode mapping |

When the field names of a ZL2 layout do not match the naming above, the converter should align the names, unify the numeric precision, and fill in the missing `baseInfo` fields to avoid controls being squeezed to position 0,0.

**Section sources**
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)

## Dependency analysis

The dependencies of the keycode system show a clear one-way convergence: all external keycodes finally fall back to `FCLKeycodes`, and are then uniformly forwarded by the upper layer to the LWJGL game layer.

```mermaid
graph LR
    AWT["AWTInputEvent"] --> FC["FCLKeycodes"]
    AKM["AndroidKeycodeMap"] --> FC
    LKM["LwjglKeycodeMap"] --> FC
    MKM["MinecraftKeyBindingMapper"] --> FC
    GKPM["GamepadKeycodeMap"] --> FC
    EAK["EfficientAndroidLWJGLKeycode"] --> FC
    Views["View layer"] --> AC["Input and keycode layer"]
    AC --> FC
```

**Diagram sources**
- [AWTInputEvent.java:1-913](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AWTInputEvent.java#L1-L913)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)

**Section sources**
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [LwjglKeycodeMap.java:1-130](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/LwjglKeycodeMap.java#L1-L130)

## Performance considerations

Keycode mapping generally uses fixed-length parallel arrays or static HashMaps, avoiding object construction on every touch. `AndroidKeycodeMap` uses a sorted array combined with binary search, which suits pure numeric index scenarios with a fixed number of keys; `LwjglKeycodeMap` uses a hash table, which suits reverse lookups from arbitrary FCL keycodes to GLFW keycodes. In the view layer, `ViewManager` sets a minimum display duration and duplicate-request protection for layouts being loaded, avoiding flickering prompts when layout parsing takes a short time; at the same time, during undo and redo it only removes the affected views instead of unconditionally rebuilding the whole screen, reducing the redraw cost under high-frequency editing.

## Troubleshooting guide

### Keys mapped to the wrong action

Typical causes include:

- Android DPAD or other navigation keys are mistakenly mapped to letter keys other than the arrow keys.
- The virtual joystick mapping values in `GamepadKeycodeMap` do not match the actual key values produced by the gamepad device driver.
- `MinecraftKeyBindingMapper` returns the default value directly when it encounters a binding string it cannot parse, making the player think the key does not respond.

Troubleshooting steps:

1. Open the log and confirm which mapping table the raw input key value belongs to.
2. Check whether the Android physical key went through `AndroidKeycodeMap`; if it is a gamepad key, confirm whether it entered `GamepadKeycodeMap`.
3. If the binding value is a string of the form `key.`, it enters `MinecraftKeyBindingMapper.getGlfwKeycode`; if it is an old integer, it enters the integer branch.
4. If the result is still an unknown keycode, check whether `FCLKeycodes.KEY_UNKNOWN` was mistakenly written back to the controller.

**Section sources**
- [AndroidKeycodeMap.java:1-143](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/AndroidKeycodeMap.java#L1-L143)
- [GamepadKeycodeMap.java:1-51](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/GamepadKeycodeMap.java#L1-L51)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [FCLKeycodes.java:1-133](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/FCLKeycodes.java#L1-L133)

### Floating controls obscure game content

Possible causes and countermeasures:

- The control z-order is too high and covers game screens other than the menu. Adjust the z-order calculation logic in `ViewManager` to ensure that buttons are ordered only by group order, and that the menu and the editing bar stay at a higher and more controllable level.
- The control visibility is set to ALWAYS, but the coordinates or size are too large and block the main view area. Check the position, size and `visibilityType` of `BaseInfoData`.
- The touch hit a transparent control hidden above the game screen. You can view the actual game content by temporarily shrinking the control or turning off floating controls.
- The percentage coordinates are not rebuilt after a landscape or portrait switch, causing the control to deviate from the expected position. Trigger a view rebuild so that the layout is recalculated against the width and height of the parent container.

**Section sources**
- [ViewManager.java:1-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L1-L260)
- [BaseInfoData.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/BaseInfoData.java#L1-L200)

### ZL2 layout stops working after import

Common root causes are as follows:

- JSON field naming does not match what FCL expects, so position, size or visibility is parsed as null or as a default value.
- The X/Y axes of direction events are swapped or the flip direction is inconsistent, which shows up as up becoming down, or left and right being reversed.
- The action name of a button is not a standard key binding string, so it falls into the default fallback branch of `MinecraftKeyBindingMapper`.
- The control group is operated on before loading finishes, triggering the "data is loading" protection prompt.
- During a cross-group move, deletion and addition are not performed in order, resulting in duplicate ids or leftover views.

Troubleshooting suggestions:

1. Verify whether `baseInfo` exists in the layout file and whether its value range is reasonable.
2. Open the button and direction lists of the corresponding group and check the event names item by item.
3. Compare the direction axis encoding of the original ZL2 layout with that of the imported layout.
4. After switching the controller or the control group, confirm that the list rebuild has finished, and then verify that the buttons are clickable.

**Section sources**
- [ControlDirectionData.java:1-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/data/ControlDirectionData.java#L1-L140)
- [MinecraftKeyBindingMapper.java:1-166](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclauncher/keycodes/MinecraftKeyBindingMapper.java#L1-L166)
- [ViewManager.java:261-520](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/control/view/ViewManager.java#L261-L520)

## Conclusion

The control and interaction system of FoldCraftLauncher expresses layout geometry with `BaseInfoData`, unifies view lifecycle and touch dispatch with `ViewManager`, and converges Android, LWJGL, gamepad and Minecraft binding inputs through several keycode mapping tables, finally normalizing them stably to `FCLKeycodes`. The core of ZL2 layout conversion lies in name alignment, direction axis verification, action name standardization and id consistency for cross-group operations. The typed comparison method of `ControlDirectionData` and the undo and redo mechanism of the view layer provide predictable data and view states for complex editing scenarios. When troubleshooting common problems, locate the break point along the chain "input source → mapping table → FCL keycode → control event → game input channel" first, which makes it faster to find the real cause of layout misalignment, wrong keys or a layout import that does not take effect.
