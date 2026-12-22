---
title: "UI layer (com/tungsten/fcl/ui)"
sidebar_label: "UI layer (com/tungsten/fcl/ui)"
---

# UI layer (com/tungsten/fcl/ui)

<cite>

**Files referenced in this document**
- [UIManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt)
- [MainActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt)
- [DownloadUI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java)
- [VersionListPage.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt)
- [TaskDialog.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java)
- [DownloadUITempPageTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/tungsten/fcl/ui/download/DownloadUITempPageTest.kt)
- [06-fcl-ui.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md)

</cite>

## Contents
1. [Introduction](#introduction)
2. [Project structure](#project-structure)
3. [Core components](#core-components)
4. [Architecture overview](#architecture-overview)
5. [Detailed component analysis](#detailed-component-analysis)
6. [Dependency analysis](#dependency-analysis)
7. [Performance and user experience considerations](#performance-and-user-experience-considerations)
8. [FAQ troubleshooting guide](#faq-troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction

`com.tungsten.fcl.ui` is the Android user interface layer of FoldCraft Launcher, responsible for the eight top-level pages of the main UI, page navigation, the temporary overlay page stack, task progress display and the page organization of each functional area. The UI layer holds no business data; instead it accesses specific pages through the global `uiManager` entry point and cooperates with the Fragment/page lifecycle through `ViewLifecycle`, working with the `FCLCommonUI`, `FCLPage` and `FCLMultiPageUI` base classes provided by `fcllibrary` to manage resources.

This chapter focuses on the following questions: how `UIManager` uniformly manages the page stack, lifecycle and theme; the structure of `FCLMultiPageUI`, which is based on `ViewPager2` plus the overlay temp page stack, and its "destroyed on recycle, no state retained" behavior; the names and responsibilities of the eight main pages; the calling differences caused by `DownloadUI` maintaining its own temp page stack alongside the unified stack; the conventions for page navigation and going back; how the Activity/Fragment lifecycle cooperates; and debugging methods for page state loss, overlay layering disorder, switching stutter and similar problems.

## Project structure

The UI package is divided by "page responsibility":

| Group | Representative files | Responsibility |
|---|---|---|
| Page container and manager | `UIManager.kt`, `TaskDialog.java`, `TaskListPane.java` | `ViewPager2` eight-page container, lazy instance creation and recycling, unified transition animation, default back event dispatch |
| Main page panels | `download/DownloadUI.java`, `main/*`, `manage/*`, `version/*`, `controller/*`, `account/*`, `setting/*` | Their own tab/list/form content |
| Download subsystem | `download/common/*`, `download/favorite/*`, `download/modpack/*`, `download/version/*` | Aggregated search, favorites, modpack installation, version installation |
| Settings and about | `setting/LauncherSettingAdapter.kt`, `setting/PluginManagePage.kt`, `setting/AboutPage.kt` | Launcher settings, plugin management, version notes |

```mermaid
graph TB
    MainActivity["MainActivity<br/>lifecycle bridging"] --> UIManager["UIManager<br/>vertical ViewPager2 container"]
    UIManager --> MainUI["MainUI<br/>announcements and skin preview"]
    UIManager --> ManageUI["ManageUI<br/>version settings and resource management"]
    UIManager --> DownloadUI["DownloadUI<br/>download and install (self-maintained temp page stack)"]
    UIManager --> ControllerUI["ControllerUI<br/>gamepad configuration"]
    UIManager --> MultiplayerUI["MultiplayerUI<br/>multiplayer"]
    UIManager --> SettingUI["SettingUI<br/>launcher settings and about"]
    UIManager --> AccountUI["AccountUI<br/>account login and skin"]
    UIManager --> VersionUI["VersionUI<br/>version list"]
    DownloadUI --> TempOverlay["Overlay temp page stack<br/>showTempPage / dismissCurrentTempPage"]
```

**Diagram sources**
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)
- [DownloadUI.java:1-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L1-L279)

`UIManager` internally holds an instance table `uiRegistry` of length 8 together with the corresponding factory list: `MainUI → ManageUI → DownloadUI → ControllerUI → MultiplayerUI → SettingUI → AccountUI → VersionUI`. Each element is created lazily on the first `getUI(position)` call, which also runs `onCreate()`; when `UIAdapter.onViewRecycled` recycles a ViewHolder it calls `destroyUI(position)` to null the entry, so the UI instance is released together with ViewPager recycling.

**Section sources**
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)
- [06-fcl-ui.md:1-10](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L10)

## Core components

### UIManager: unified main UI manager

`UIManager` is the skeleton controller of the UI layer. Its responsibilities include:

1. **Page registration and lazy creation**. `uiRegistry` holds up to 8 `FCLCommonUI` instances; if `getUI(position)` finds no instance, it takes the corresponding factory from `factories` by position, constructs it and then runs `onCreate()`.
2. **Vertical one-way paging**. `pager.orientation = VERTICAL` and `isUserInputEnabled = false` disable swipe gestures, so switching happens only through the menu or a code call to `switchUI()`; `offscreenPageLimit` keeps its default value to avoid inflating adjacent pages early.
3. **Unified cross-page transition**. `OnPageChangeCallback` runs a 250ms fade-in plus 30dp upward shift animation in `onPageSelected`, and uses `lastSelectedPosition` to filter out repeated `dispatch` calls caused by layout changes such as the soft keyboard popping up.
4. **Current UI synchronization**. `currentUI` is updated by `onPageSelected`, which also calls back `pageSelectedListener` so that `MainActivity` can sync the menu highlight and the title.
5. **Convenient property access**. `mainUI`, `manageUI`, `downloadUI`, `controllerUI`, `multiplayerUI`, `settingUI`, `accountUI` and `versionUI` all go through `getUI()`, so any call site can trigger lazy creation.
6. **Lifecycle broadcast**. `onPause()`/`onResume()` traverse `uiRegistry` and dispatch page by page, ensuring that already-created pages respond to the Activity moving between background and foreground.
7. **Back event delegation**. `registerDefaultBackEvent(runnable)` sets the global default back handler, and `onBackPressed()` then forwards to `currentUI.onBackPressed()`.
8. **Adapter view-reuse protection**. `onBindViewHolder` first detaches the old parent, avoiding "child already has a parent" caused by `GapWorker` prefetch races.

`UIManager` also exposes the companion object `instance` as the static entry point for almost every page and dialog; this means any location can obtain the target page through it and call `showTempPage(...)` or `dismissAllTempPages()`.

**Section sources**
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)

### FCLMultiPageUI: ViewPager2 + overlay temp page stack

`FCLMultiPageUI` provides two capabilities: multiple sub-pages and temporary overlay pages:

- The paging capability consists of `setupPages(container, tabLayout)`, `getPage(position)` and `showPage(pos)`; each UI overrides `createPage(position)` and `getPageCount()` to provide the concrete implementation.
- The temp page stack capability consists of `showTempPage(page)`, `dismissCurrentTempPage()`, `dismissAllTempPages()` and `canReturn()`. Page ids are uniformly in the `150xx` range for easy identification.

Its design point is: **a temp page is always mounted in the overlay above the current page rather than replacing the current page content**; therefore the lower page on the overlay must still exist when switching back, which is why `dismissCurrentTempPage()` has to restore the visibility of the lower page and play the slideIn transition.

**Section sources**
- [06-fcl-ui.md:11-25](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L11-L25)

### Differences between DownloadUI and the unified stack

`DownloadUI` also follows the page id style of `FCLCommonUI` (`PAGE_ID_DOWNLOAD_GAME=15010` through `PAGE_ID_DOWNLOAD_FAVORITE=15016`), but its body area is not driven by the paging framework of `FCLMultiPageUI`; instead it maintains its own three-view content container:

| View | Instance shared | Behavior |
|---|---|---|
| `VersionInstallPage` | Not shared | A standalone game installation page |
| `DownloadPage` | Single instance | The mod / modpack / resource pack / world / shader modes share the same instance, switching the repository source and the loading state through `switchType(pageId)` |
| `FavoritePage` | Not shared | Two-dimensional filtering by favorite category and group, plus batch operations |

In addition, `DownloadUI` holds its own `tempPageStack` and overlay FrameLayout to host the detail page, version page and download page chain. It and the temp page stack of `FCLMultiPageUI` are two coexisting mechanisms:

- `DownloadUI.showTempPage(...)` hides the other temp pages and `contentContainer`, and the new page fades into the overlay.
- `dismissCurrentTempPage()` **immediately** removes the page from the overlay with no fade-out animation, because an old page left in the overlay would still receive touch events and might trigger wrong operations through callbacks in the old mode.
- `DismissAllTempPages()` pops the stack in a loop, clearing the temp pages before a tab switch so that the overlay does not cover the content of the new tab.
- `onBackPressed()` consumes its own temp page stack first; only when the stack is empty does it hand over to the parent `super.onBackPressed()`.
- `canReturn()` reports whether any temp page exists and is the basis for the upper layer to decide whether to keep exiting.

The test case `[DownloadUITempPageTest]` explicitly asserts: **a popped temp page view must leave the overlay immediately**, otherwise the defect appears where "the old page is still clickable, so mods get downloaded into the shader pack directory and favorites are stored in the wrong category". This contract is an important prerequisite that callers must respect.

**Section sources**
- [DownloadUI.java:1-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L1-L279)
- [DownloadUITempPageTest.kt:1-87](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/tungsten/fcl/ui/download/DownloadUITempPageTest.kt#L1-L87)

### Names and responsibilities of the eight main pages

| Position | Page | Type | Main responsibility |
|---|---|---|---|
| 0 | `MainUI` | Directly mounted `FCLCommonUI` | Shows the announcement card and the 3D skin preview (`SkinViewer` + `SkinRenderer`), and exposes `refreshSkin(account)`; the actual launch entry point is `Versions.launch()` |
| 1 | `ManageUI` | `FCLMultiPageUI` + TabLayout, 7 sub-pages (`15000~15006`) | Version settings, local file browsing, installer list, mod list, world list, resource pack and shader pack lists, implementing the unified "version dispatch" interface |
| 2 | `DownloadUI` | Self-maintained three views + a page shared by 5 modes | Game installation, mod/modpack/resource pack/world/shader downloads and the favorites system, plus aggregated search |
| 3 | `ControllerUI` | Gamepad-related page | Browsing and editing the gamepad library |
| 4 | `MultiplayerUI` | Multiplayer | LAN/server list and connection |
| 5 | `SettingUI` | `FCLMultiPageUI` + TabLayout, 4 sub-pages (`15030~15034`) | Global version settings, launcher settings, plugin management, about page |
| 6 | `AccountUI` | Directly mounted `FCLCommonUI` | Offline / Microsoft / external server account login, avatar and skin upload |
| 7 | `VersionUI` | `FCLMultiPageUI` | Version list, including search, loader classification and Profile switching |

Here `VersionListPage` only renders the state of `VersionListViewModel`: the loading state, the entry collection, the pinned list and the selected version. The search text and the category tab belong to the page's own filter state and are not reset when data refreshes, so returning to the list after installing a new version still keeps the filter results. Selecting an entry completes a two-way refresh through the selectedVersion highlight callback of the profile.

**Section sources**
- [UIManager.kt:30-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L30-L60)
- [06-fcl-ui.md:11-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L11-L53)
- [VersionListPage.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L1-L190)

## Architecture overview

The diagram below shows the call relationships among the main UI container, the main pages and the temp page stack.

```mermaid
sequenceDiagram
    participant User as "User"
    participant Menu as "MainActivity menu"
    participant Manager as "UIManager"
    participant Page as "Current main page"
    participant Stack as "DownloadUI temp page stack"

    User->>Menu: Click a menu item
    Menu->>Manager: switchUI(targetUI)
    alt Same page
        Manager->>Manager: currentUI = ui
    else Different page
        Manager->>Manager: pager.setCurrentItem(position, false)
        Manager->>Manager: onPageSelected plays the fade-in upward animation
    end
    Note over Manager: No intermediate pages are traversed during the animation, avoiding creating heavy UIs one by one
    User->>Page: Open detail page / download page
    Page->>Manager: getDownloadUI() / getManageUI()
    Manager-->>Page: DownloadUI or ManageUI instance
    Page->>Stack: showTempPage(FCLPage)
    Stack->>Stack: Hide the lower layer and the old temp pages, the new page fades into the overlay
    User->>Stack: Back key
    Stack->>Stack: dismissCurrentTempPage()
    Stack-->>Stack: Remove the view immediately, the lower layer is restored with slideIn
```

**Diagram sources**
- [UIManager.kt:60-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L60-L140)
- [DownloadUI.java:213-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L213-L279)

Navigation between pages usually follows the convention of "target UI + target position":

- Obtain the target page instance through `UIManager.getInstance().getXXXUI()`.
- To change pages inside the same UI, call `showPage(position)`.
- To temporarily cover the current page, call `showTempPage(page)`.
- To go back one level, call `dismissCurrentTempPage()`; when no further back navigation is possible, hand it to the host Activity.
- If existing temp pages must be closed during a cross-page jump, call `dismissAllTempPages()` first and then switch tab or position, so that the overlay does not obscure anything.

For passing data back, the UI layer prefers observable ViewModel + StateFlow streams (such as `Profile.selectedVersion` and `VersionListViewModel.state`) over method return values. This way a rebuilt page can still get the latest value through rebind, which is also consistent with the attach lifecycle binding of `observeWhileAttached`.

**Section sources**
- [UIManager.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L60-L160)
- [VersionListPage.kt:40-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L40-L90)

## Detailed component analysis

### 1. Main page container: the UIAdapter and lifecycle of UIManager

`UIManager.UIAdapter` implements a `RecyclerView.Adapter` with 8 items:

- `getItemCount()` always returns 8; `getItemViewType` uses position directly, so a recycled view can restore its bound position directly.
- `onCreateViewHolder` creates a `MATCH_PARENT` `FrameLayout` as the container, because ViewPager2 requires page child views to fill the whole area.
- `onBindViewHolder` first calls `removeAllViews()`, then takes the already-created or newly created view through `getUI(position).contentView`; defensively it detaches the old parent first and then adds it to the holder container.
- `onViewRecycled` calls `destroyUI(holder.boundPosition)`, clearing the corresponding slot of `uiRegistry`; the UI instance is no longer held, and entering it again later recreates it from the factory.

`init()` completes all initial configuration: records `instance`, sets the adapter, disables the mouse wheel, sets offscreenPageLimit to its default value, sets the vertical orientation, disables gestures, turns off page position persistence and registers the PageChangeCallback.

Note `isSaveEnabled = false`: after the Activity is recreated it does not restore the last position but starts from the main page, avoiding exceptions caused by ViewPager2 restoring a page whose initialization has not finished.

```mermaid
flowchart TD
    Start(["UIManager.init"]) --> SetInstance["Save the instance reference"]
    SetInstance --> SetAdapter["Set UIAdapter"]
    SetAdapter --> DisableScroll["Disable mouse wheel"]
    DisableScroll --> ConfigurePager["orientation=vertical / isUserInputEnabled=false<br/>isSaveEnabled=false<br/>offscreenPageLimit=DEFAULT"]
    ConfigurePager --> RegisterCallback["Register onPageChangeCallback"]
    RegisterCallback --> Ready(["Container ready"])

    subgraph PageSwitch["Page switching flow"]
      Switch(["switchUI(ui)"]) --> FindPos{"uiRegistry.indexOf(ui) >= 0 ?"}
      FindPos -->|No| Ignore["Ignore the invalid call"]
      FindPos -->|Yes| Same{"position == currentItem ?"}
      Same -->|Yes| UpdateCurrent["Update currentUI without switching page"]
      Same -->|No| Jump["setCurrentItem(position, false)"]
      Jump --> Selected["onPageSelected plays the fade-in upward slide"]
    end
```

**Diagram sources**
- [UIManager.kt:120-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L120-L190)

**Section sources**
- [UIManager.kt:120-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L120-L190)

### 2. Page instance lifecycle: creation, destruction and no state retention

| Stage | When it happens | Behavior |
|---|---|---|
| First access | The cache of `getUI(position)` is empty | Call the factory to construct the `FCLCommonUI`, write it into `uiRegistry` and run `onCreate()` |
| Switching back to this page | `onPageSelected(position)` | Update `currentUI` and play the unified transition animation |
| ViewHolder recycled | `onViewRecycled` | `destroyUI(position)` clears the corresponding slot |
| Activity paused | `onPause()` | Traverse `uiRegistry` and call `onPause()` on each page |
| Activity resumed | `onResume()` | Traverse `uiRegistry` and call `onResume()` on each page |
| Back event | `onBackPressed()` | Forward to `currentUI.onBackPressed()` |

The key conclusion is: **the lifecycle of a UI instance is bound to the ViewHolder of the ViewPager, not to the lifecycle of the business logic**. After a page is recycled and destroyed it retains no field state; entering it again creates it from scratch. Transient data that must be passed between pages should live in an external ViewModel, Profile, Accounts, ConfigHolder or similar place, and no code may assume that a Page field still exists after reconstruction.

**Section sources**
- [UIManager.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L60-L160)

### 3. The temp page stack and overlay layering of DownloadUI

The execution order of `DownloadUI.onCreate()` determines the final drawing layers:

1. Initialize `tabLayout`, and make both the whole layout and all indicators unfocusable.
2. Add an `OnLayoutChangeListener`: when a tab width changes, call `scrollSelectedTabIntoView()` so that the selected tab scrolls back into view.
3. Create `contentContainer` and add the three views `versionInstallPage`, `downloadPage` and `favoritePage` in order, with later additions drawn on top; then set the visibility of `downloadPage` and `favoritePage` to `GONE`.
4. Create `overlay` and add it at the end of `container` as the topmost overlay layer.

The flow of `showTempPage(page)`:

```mermaid
flowchart TD
    Enter(["showTempPage(page)"]) --> CheckOverlay{"Is overlay null?"}
    CheckOverlay -->|Yes| ReturnEarly["Return directly"]
    CheckOverlay -->|No| HideTop{"Is the stack non-empty?"}
    HideTop -->|Yes| HidePrev["Hide the contentView of the top temp page"]
    HideTop -->|No| Next1["Nothing to hide"]
    HidePrev --> HideContent["Hide contentContainer"]
    Next1 --> HideContent
    HideContent --> AddView["Create a view.animate fade-in and add it to overlay"]
    AddView --> Push["tempPageStack.add(page)"]
    Push --> Done(["The new temp page owns the overlay"])
```

**Diagram sources**
- [DownloadUI.java:220-240](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L220-L240)

The flow of `dismissCurrentTempPage()`:

```mermaid
flowchart TD
    Enter2(["dismissCurrentTempPage()"]) --> Empty{"Is tempPageStack empty?"}
    Empty -->|Yes| ReturnEarly2["Return directly"]
    Empty -->|No| Pop["Remove the top page"]
    Pop --> RemoveView["overlay.removeView(view)"]
    RemoveView --> HasLower{"Is the stack still non-empty?"}
    HasLower -->|Yes| ShowLower["Show the lower page, restore it with a slideIn upward slide"]
    HasLower -->|No| Restore["Show contentContainer, restore it with a slideIn upward slide, hide overlay"]
    ShowLower --> End2(["The lower layer gains focus and input"])
    Restore --> End2
```

**Diagram sources**
- [DownloadUI.java:244-270](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L244-L270)

These two functions form the temp page contract of DownloadUI:

| Operation | Keeps fade-out animation | Restores the lower layer | Typical consequence |
|---|---|---|---|
| `showTempPage` | Has fade-in | Yes | The new temp page covers the original content |
| `dismissCurrentTempPage` | No | Yes | The popped view leaves the overlay **immediately** |
| `dismissAllTempPages` | No | Yes | Clears all temp pages and restores `contentContainer` |

Because `dismissCurrentTempPage` plays no fade-out animation, the "lower layer slides up" on return is handled by `slideIn` rather than triggered by the `withEndAction` of the pop animation. This is a design trade-off that both page stacks must understand.

**Section sources**
- [DownloadUI.java:80-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L80-L170)
- [DownloadUI.java:213-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L213-L279)

### 4. TaskDialog: unified presentation of tasks, logs and the task list

`TaskDialog` extends `FCLDialog` and encapsulates the progress bar, speed label, cancel button and scrolling log area, supporting two working modes:

1. **Task execution mode**. `setExecutor(executor, autoClose)` takes over a `TaskExecutor`; it automatically closes the dialog when the task stops, tracks task messages and writes them into the log area in real time, and builds a `TaskListPane` to show the task rows.
2. **Display-only mode**. `setStages(stages)` pre-builds the list with known stage names, and `beginStage`, `succeedStage` and `failStage` then drive the stage states, which suits scenarios where an external coroutine/flow advances them actively.

Its leak-prevention focus is:

- Every `setExecutor` call first removes the auto-close listener and the message update listener from the old executor, so repeated attachments leave no residual listeners.
- On entering onRunning a listener is added to the message property of the task, and it is removed on leaving finished.
- When the dialog is dismissed, all message listeners are removed, the executor listeners are cleaned up and `taskListPane` is released.
- The log area is shown only when a task writes to it, and it is cleared and hidden again once the task that writes logs finishes.

**Section sources**
- [TaskDialog.java:40-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L40-L200)

### 5. Data rendering of the version list page

`VersionListPage` shows the typical "VM-driven + page keeps filter state" style:

- In `onCreate` the VM is obtained through `ViewModelProvider(getActivity()).get(VersionListViewModel::class.java)`; `observeWhileAttached(viewModel.state)` keeps the subscription tied to the attach/detach lifecycle.
- The search box `TextWatcher` only updates the local `searchText` and re-runs `applyFilter()`; it triggers no remote request.
- After the category tab updates `currentTab` it likewise only filters locally.
- `render(state)` initializes the adapter, `LinearLayoutManager` and `itemTouchHelper` on first render; it also disables the default itemAnimator so that a partial refresh of the selected version is not turned into a whole-column jump.
- Scrolling the selected item into position runs only when the entry collection changes and the selected item is outside the visible range, avoiding viewport jitter while dragging.
- `refreshProfile()` rebuilds the Profile list on the right; `onClick` handles refresh, creating a new Profile and the renderer override dialog respectively.

**Section sources**
- [VersionListPage.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L1-L190)

### 6. Activity/Fragment lifecycle cooperation

`MainActivity` holds `uiManager` and acts as the bridge between the UI layer and the system. The UI layer itself does not hold a strong Activity reference to schedule most operations, but accesses specific pages indirectly through `UIManager.instance` — this satisfies the need for pages to navigate to each other while avoiding circular strong references.

The lifecycle cooperation points are as follows:

| System callback | Corresponding UIManager action | Purpose |
|---|---|---|
| Page selection | `onPageSelected` | Update `currentUI`, play the transition animation and call back the menu highlight |
| `onPause` | Traverse `uiRegistry` and call `onPause` | Stop video, players and background refresh |
| `onResume` | Traverse `uiRegistry` and call `onResume` | Restore the resources needed in the foreground |
| Back key | `onBackPressed` | Forward to the current page; if the current page is DownloadUI and it has temp pages, pop the stack first |

Note that `onPause`/`onResume` only traverse the **already created** elements of `uiRegistry`, so pages that have not been visited are never called by mistake. This also means that while the user stays on the home page for a long time, the lifecycle of the other pages is not disturbed frequently.

**Section sources**
- [UIManager.kt:145-165](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L145-L165)
- [MainActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L1-L200)

## Dependency analysis

The main dependency direction of the UI layer is top-down, with no self-references:

```mermaid
graph LR
    MainActivity["MainActivity"] --> UIManager["UIManager"]
    UIManager --> Pages["Eight main pages FCLCommonUI"]
    Pages --> Base["fcllibrary: FCLCommonUI / FCLPage / FCLMultiPageUI"]
    Pages --> Data["Profiles / Accounts / Profiles.selectedVersion"]
    Pages --> Repo["RemoteModRepository / VersionCache / FavoriteManager"]
    Pages --> Task["TaskExecutor / TaskDialog / TaskListPane"]
    Pages --> Dialog["FCLDialog / AlertDialog / WebView"]
```

The coupling is concentrated in the two static/singleton entry points `UIManager.instance` and `getXXXUI()`. The advantage is simple implementation; the disadvantage is that adding a page requires updating the factory list, the `uiRegistry` length, the convenience properties and the documentation at the same time.

The most common form of cross-module call is:

```text
Some page → UIManager.getInstance().getDownloadUI().showTempPage(page)
            UIManager.getInstance().getManageUI().showTempPage(page)
            UIManager.getInstance().getVersionUI()
            UIManager.getInstance().getSettingUI()
```

Such calls have no return-value contract, so "confirm / cancel / complete" between pages can only go through:

- Updating external mutable state (Profile, ConfigHolder, FavoriteManager).
- Publishing events or notifying through EventBus.
- Explicitly calling a method on the target page (for example `downloadPage.switchType(...)` or `dismissCurrentTempPage()`).
- Letting the caller decide the next step from the state after returning.

**Section sources**
- [UIManager.kt:25-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L25-L60)
- [DownloadUI.java:200-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L200-L279)

## Performance and user experience considerations

The UI layer applies explicit optimizations for several high-frequency experience problems:

| Problem | Handling | Files involved |
|---|---|---|
| Distant cross-page jumps create too many UIs | `pager.setCurrentItem(position, false)` jumps instantly without smooth scrolling | [UIManager.kt:95-115](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L95-L115) |
| Page flicker and repeated animations | `lastSelectedPosition` filters repeated dispatches; the animation runs only when the position really changes | [UIManager.kt:65-95](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L65-L95) |
| Prefetch races | Remove the old parent before binding, then call addView | [UIManager.kt:165-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L165-L180) |
| Preloading cost of adjacent pages | `offscreenPageLimit` stays at DEFAULT, with no extra preloading | [UIManager.kt:125-145](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L125-L145) |
| List jumping | Disable itemAnimator; restrict the scroll condition of the selected item to items outside the visible range | [VersionListPage.kt:110-150](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L110-L150) |
| TabLayout width jitter | Listen for layout changes and re-scroll the selected tab when the width changes | [DownloadUI.java:40-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L40-L70) |
| Leftovers in the UI after a task completes | `TaskDialog` cleans up all task listeners and executor listeners on dismiss | [TaskDialog.java:60-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L60-L120) |

Together these optimizations form one rule of thumb: the UI layer should avoid network requests and heavy initialization during page switches, put time-consuming work into the task model and let `TaskExecutor` schedule it, and then refresh the UI through observers or VM state.

[This section gives general guidance and does not analyze the concrete implementation of any single file, so no "Section sources" are provided]

## FAQ troubleshooting guide

### Page state loss

**Symptom**: after returning from the settings page to the version list, the search term is still there but the list was not refreshed; or after switching Profile the selected version highlight is wrong.

**Cause**: the UI instance is destroyed along with ViewPager recycling, and page fields are not a stable place to store state.

**Investigation method**:

1. Confirm whether the data source lives in `VersionListViewModel`, `Profiles`, `Accounts` or `SharedPreferences`.
2. Check that subscriptions use `observeWhileAttached` so that attach/detach pair up correctly.
3. Check that `applyFilter` runs only after `children` has been initialized, avoiding null pointers caused by uninitialized state.
4. If a short-lived selection result really must be carried, prefer putting it in the state of the VM rather than in a Page member variable.

**Section sources**
- [VersionListPage.kt:40-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L40-L90)
- [UIManager.kt:135-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L135-L160)

### Overlay layering disorder

**Symptom**: after a temp page pops up, the covered page still responds to touch; or after going back a translucent shadow appears and the lower content shows through.

**Cause**:

- The custom temp page added a new page without hiding the underlying temp page.
- `contentContainer` was not set to `setVisibility(GONE)` when the new temp page was shown.
- `dismissCurrentTempPage()` was not called when the page closed, or the stack top was not cleared.

**Investigation method**:

1. Confirm whether `DownloadUI.showTempPage` or `ManageUI.showTempPage` is being called; the two maintain different stacks.
2. Use the Android View Hierarchy Inspector to confirm the view layer order: `contentContainer` at the bottom and the temp page views above `overlay`.
3. Verify against the requirements of the `DownloadUITempPageTest` test case: after popping, `contentView.parent` should be null.
4. If the overlay visibility was adjusted manually, `hideContentContainer` or the corresponding wrapper method must be called in sync; never leave both layers visible at once.

**Section sources**
- [DownloadUI.java:220-270](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L220-L270)
- [DownloadUITempPageTest.kt:60-87](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/tungsten/fcl/ui/download/DownloadUITempPageTest.kt#L60-L87)

### ViewPager switching stutter

**Symptom**: jumping from the home page to the settings page visibly drops frames and may even create several UI instances.

**Cause**:

- `setCurrentItem(position, true)` was used for a smooth jump, which traverses the intermediate pages on the way.
- Network requests or a large amount of I/O were performed in `onCreate`.
- An excessively large offscreenPageLimit was set, causing adjacent pages to be created early.

**Investigation method**:

1. All cross-page switches should use `UIManager.switchUI`, which internally calls `setCurrentItem(position, false)`.
2. Do not fetch large lists directly in `onCreate`; use `VersionCache.refresh` and then refresh through the VM.
3. Check whether heavy adapters are being constructed on several pages at once.
4. If the list is long, follow the approach of `LocalModListAdapter`: notify in batches, query on attachToWindow, cancel the Job on detach.

**Section sources**
- [UIManager.kt:90-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L90-L135)

### Abnormal back key behavior

**Symptom**: pressing the back key on the download page exits the app directly, or the temp page has already closed but a blank layer is still shown.

**Cause**:

- The caller invoked `dismissAllTempPages()` directly without first checking `canReturn()`.
- Stacks were popped across two different UI temp stacks, for example DownloadUI popping a page managed by ManageUI.

**Investigation method**:

1. Prefer letting the page's own `onBackPressed` consume the back event: `DownloadUI.onBackPressed()` pops the stack first and then delegates to the parent class.
2. Call `dismissAllTempPages()` before jumping into another UI to make sure the current stack is empty.
3. When using `dismissAllTempPages()`, confirm that closing the whole temp page chain is really intended rather than going back one level.
4. If there are outer windows or menus, check `canReturn()` first and bubble up to MainActivity when necessary.

**Section sources**
- [DownloadUI.java:272-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L272-L279)
- [UIManager.kt:145-155](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L145-L155)

### Task dialog does not close properly

**Symptom**: the dialog is still present after installation finishes; or duplicated logs appear after re-attaching a task.

**Cause**:

- `setExecutor` was called several times without cleaning up the old listeners before rebinding.
- A task was still running before the dialog was dismissed.

**Investigation method**:

1. Confirm that every `setExecutor` call removes the previous `autoCloseListener` and `messageUpdateListener`.
2. If `setExecutor(executor, false)` is used to enter display mode, the external flow must be responsible for `dismiss()`.
3. Check through the logs whether the task listener of the executor was added successfully in `TaskDialog.setExecutor`.
4. If the task list comes from `setStages`, make sure the caller invokes `beginStage/succeedStage/failStage` correctly, otherwise the list will not update.

**Section sources**
- [TaskDialog.java:90-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L90-L170)

## Conclusion

The core design of `com.tungsten/fcl/ui` can be summarized in three main lines:

1. **Unified container and lifecycle**. `UIManager` hosts the eight main pages uniformly through the length-8 `uiRegistry` and `ViewPager2`, and guarantees that UI instances retain no state by "create means `onCreate`, recycle means null out".
2. **Two coexisting temp page stacks**. `DownloadUI` builds its own `tempPageStack` + overlay, suited to the three-level detail/version/download navigation in the download chain; `FCLMultiPageUI` provides the same semantics but scopes them to the current page. Callers must know which UI the current temp page belongs to, otherwise the back stack is broken.
3. **Predictable back and transition conventions**. A uniform fade-in plus 250ms upward shift transition is used, back depth is uniformly controlled through `canReturn()`, and stack consistency is uniformly maintained through `dismissCurrentTempPage()/dismissAllTempPages()`.

Once these conventions are followed, page navigation, data passing and lifecycle management in the UI layer all get stable behavioral boundaries, which reduces the risk of state loss, overlay residue and switching stutter.
