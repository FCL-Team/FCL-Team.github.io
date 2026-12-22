---
title: "UI 层（com/tungsten/fcl/ui）"
sidebar_label: "UI 层（com/tungsten/fcl/ui）"
---

# UI 层（com/tungsten/fcl/ui）

<cite>

**本文档引用的文件**
- [UIManager.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt)
- [MainActivity.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt)
- [DownloadUI.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java)
- [VersionListPage.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt)
- [TaskDialog.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java)
- [DownloadUITempPageTest.kt](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/tungsten/fcl/ui/download/DownloadUITempPageTest.kt)
- [06-fcl-ui.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md)

</cite>

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能与用户体验考量](#性能与用户体验考量)
8. [常见问题排查指南](#常见问题排查指南)
9. [结论](#结论)

## 引言

`com.tungsten.fcl.ui` 是 FoldCraft Launcher 的 Android 用户界面层，负责主界面的八个一级页面、页面导航、临时覆盖页栈、任务进度展示以及各功能区的页面组织。UI 层不持有业务数据，而是通过 `uiManager` 全局入口访问具体页面，并通过 `ViewLifecycle` 与 Fragment/页面生命周期协作，配合 `fcllibrary` 提供的 `FCLCommonUI`、`FCLPage` 与 `FCLMultiPageUI` 基类完成资源管理。

本章节聚焦以下问题：`UIManager` 如何统一管理页面栈、生命周期与主题；`FCLMultiPageUI` 基于 `ViewPager2` + overlay 临时页栈的结构与“随回收销毁、不保留状态”的行为；八个主页页面的名称与职责；`DownloadUI` 自建临时页栈与统一栈并存带来的调用差异；页面跳转与返回约定；Activity/Fragment 生命周期的配合方式；以及页面状态丢失、overlay 层级错乱、切换卡顿等调试方法。

## 项目结构

UI 包内以“页面职责”为维度划分：

| 分组 | 代表文件 | 职责 |
|---|---|---|
| 页面容器与管理器 | `UIManager.kt`、`TaskDialog.java`、`TaskListPane.java` | `ViewPager2` 八页容器、实例惰性创建与回收、统一过渡动画、默认返回事件派发 |
| 主页面板 | `download/DownloadUI.java`、`main/*`、`manage/*`、`version/*`、`controller/*`、`account/*`、`setting/*` | 各自 tab/列表/表单内容 |
| 下载子系统 | `download/common/*`、`download/favorite/*`、`download/modpack/*`、`download/version/*` | 聚合搜索、收藏夹、整合包安装、版本安装 |
| 设置与关于 | `setting/LauncherSettingAdapter.kt`、`setting/PluginManagePage.kt`、`setting/AboutPage.kt` | 启动器设置、插件管理、版本说明 |

```mermaid
graph TB
    MainActivity["MainActivity<br/>生命周期桥接"] --> UIManager["UIManager<br/>垂直 ViewPager2 容器"]
    UIManager --> MainUI["MainUI<br/>公告与皮肤预览"]
    UIManager --> ManageUI["ManageUI<br/>版本设置与资源管理"]
    UIManager --> DownloadUI["DownloadUI<br/>下载与安装（自维护临时页栈）"]
    UIManager --> ControllerUI["ControllerUI<br/>手柄配置"]
    UIManager --> MultiplayerUI["MultiplayerUI<br/>多人游戏"]
    UIManager --> SettingUI["SettingUI<br/>启动器设置与关于"]
    UIManager --> AccountUI["AccountUI<br/>账户登录与皮肤"]
    UIManager --> VersionUI["VersionUI<br/>版本列表"]
    DownloadUI --> TempOverlay["Overlay 临时页栈<br/>showTempPage / dismissCurrentTempPage"]
```

**图表来源**
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)
- [DownloadUI.java:1-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L1-L279)

`UIManager` 内部持有一个长度为 8 的 `uiRegistry` 实例表与对应的工厂列表：`MainUI → ManageUI → DownloadUI → ControllerUI → MultiplayerUI → SettingUI → AccountUI → VersionUI`。每个元素在首次 `getUI(position)` 时惰性创建并调用 `onCreate()`；当 `UIAdapter.onViewRecycled` 回收 ViewHolder 时调用 `destroyUI(position)` 将其置空，从而让 UI 实例随 ViewPager 回收而释放。

**本节来源**
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)
- [06-fcl-ui.md:1-10](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L1-L10)

## 核心组件

### UIManager：主界面统一管理器

`UIManager` 是 UI 层的骨架控制器，其职责包括：

1. **页面注册与惰性创建**。`uiRegistry` 保存最多 8 个 `FCLCommonUI` 实例；`getUI(position)` 不存在则按位置从 `factories` 获取对应工厂构造后执行 `onCreate()`。
2. **垂直单向翻页**。`pager.orientation = VERTICAL`，`isUserInputEnabled = false` 禁用滑动手势，仅通过菜单或代码调用 `switchUI()` 切换；`offscreenPageLimit` 保持默认值以避免相邻页面提前 inflate。
3. **统一跨页过渡**。`OnPageChangeCallback` 在 `onPageSelected` 中执行淡入 + 上移 30dp 的 250ms 动画，并用 `lastSelectedPosition` 过滤软键盘弹出等布局变化引起的重复 `dispatch`。
4. **当前 UI 同步**。`currentUI` 由 `onPageSelected` 更新，同时回调 `pageSelectedListener`，供 `MainActivity` 同步菜单高亮与标题。
5. **便捷属性访问**。`mainUI`、`manageUI`、`downloadUI`、`controllerUI`、`multiplayerUI`、`settingUI`、`accountUI`、`versionUI` 均走 `getUI()`，使任意调用点可触发惰性创建。
6. **生命周期广播**。`onPause()`/`onResume()` 遍历 `uiRegistry` 逐页派发，保证已创建的页面响应 Activity 前后台。
7. **返回事件委派**。`registerDefaultBackEvent(runnable)` 设置全局默认返回处理器，`onBackPressed()` 再转发给 `currentUI.onBackPressed()`。
8. **适配器的视图复用防护**。`onBindViewHolder` 会先把旧 parent 移除，避免 `GapWorker` 预取竞争造成“child already has a parent”。

`UIManager` 还暴露伴生对象 `instance`，作为几乎全部页面/对话框的静态入口；这意味着任何位置都可通过它获取目标页面并调用 `showTempPage(...)` 或 `dismissAllTempPages()`。

**本节来源**
- [UIManager.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L1-L190)

### FCLMultiPageUI：ViewPager2 + overlay 临时页栈

`FCLMultiPageUI` 提供多子页面与临时覆盖页两种能力：

- 分页能力由 `setupPages(container, tabLayout)`、`getPage(position)`、`showPage(pos)` 组成，各 UI 覆写 `createPage(position)` 和 `getPageCount()` 提供具体实现。
- 临时页栈能力由 `showTempPage(page)`、`dismissCurrentTempPage()`、`dismissAllTempPages()` 与 `canReturn()` 组成。页面 id 统一为 `150xx` 段，便于识别。

其设计要点是：**临时页始终挂载在当前页面之上的 overlay 中，而非替换当前 page 内容**；因此切回页面时 overlay 上的下层页面仍需存在，这也是为何 `dismissCurrentTempPage()` 需要恢复下层页面可见性并播放 slideIn 过渡。

**本节来源**
- [06-fcl-ui.md:11-25](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L11-L25)

### DownloadUI 与统一栈的差异

`DownloadUI` 虽然也遵循 `FCLCommonUI` 的页面 id 风格（`PAGE_ID_DOWNLOAD_GAME=15010` 至 `PAGE_ID_DOWNLOAD_FAVORITE=15016`），但它的正文区域并非由 `FCLMultiPageUI` 的分页框架驱动，而是自己维护一个三视图内容容器：

| 视图 | 是否共享实例 | 行为 |
|---|---|---|
| `VersionInstallPage` | 不共享 | 独立的游戏安装页 |
| `DownloadPage` | 唯一实例 | Mod / 整合包 / 资源包 / 世界 / 光影五种模式共用同一个实例，通过 `switchType(pageId)` 切换仓库源与加载状态 |
| `FavoritePage` | 不共享 | 收藏分类 × 分组双维筛选与批量操作 |

此外，`DownloadUI` 内部持有一个独立的 `tempPageStack` 与 overlay FrameLayout，用于承载详情页、版本页与下载页链。它与 `FCLMultiPageUI` 的临时页栈是两套并存机制：

- `DownloadUI.showTempPage(...)` 会隐藏其他临时页与 `contentContainer`，新页面淡入进入 overlay。
- `dismissCurrentTempPage()` **立即**把页面从 overlay 移除，不做淡出动画，原因是留在 overlay 的旧页仍会接收触摸事件，可能用旧模式下回调发起错误操作。
- `DismissAllTempPages()` 循环弹栈，tab 切换前先清空临时页，避免覆盖层遮挡新 tab 的内容。
- `onBackPressed()` 优先消费自身临时页栈；只有栈空时才交给父级 `super.onBackPressed()`。
- `canReturn()` 判断是否有临时页，是上层决定是否继续退出的依据。

测试用例 `[DownloadUITempPageTest]` 显式断言：**被弹出的临时页视图必须立即离开覆盖层**，否则会出现“旧页仍可点击，导致模组下载到光影包目录、收藏存错类别”的缺陷。这一契约是调用侧必须遵守的重要前提。

**本节来源**
- [DownloadUI.java:1-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L1-L279)
- [DownloadUITempPageTest.kt:1-87](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/tungsten/fcl/ui/download/DownloadUITempPageTest.kt#L1-L87)

### 八个主页 Page 的名称与职责

| 位置 | 页面 | 类型 | 主要职责 |
|---|---|---|---|
| 0 | `MainUI` | 直挂 `FCLCommonUI` | 显示公告卡与 3D 皮肤预览（`SkinViewer` + `SkinRenderer`），对外暴露 `refreshSkin(account)`；启动入口实际在 `Versions.launch()` |
| 1 | `ManageUI` | `FCLMultiPageUI` + TabLayout，7 个子页（`15000~15006`） | 版本设置、本地文件浏览、安装器列表、模组列表、世界列表、资源包与光影包列表，实现统一的“版本分发”接口 |
| 2 | `DownloadUI` | 自维护三视图 + 5 模式共享页 | 游戏安装、Mod/整合包/资源包/世界/光影下载与收藏体系，并提供聚合搜索 |
| 3 | `ControllerUI` | 手柄相关页面 | 手柄库浏览与编辑 |
| 4 | `MultiplayerUI` | 多人游戏 | 局域网/服务器列表与连接 |
| 5 | `SettingUI` | `FCLMultiPageUI` + TabLayout，4 个子页（`15030~15034`） | 全局版本设置、启动器设置、插件管理、关于页 |
| 6 | `AccountUI` | 直挂 `FCLCommonUI` | 离线/微软/外置服务器的账号登录、头像与皮肤上传 |
| 7 | `VersionUI` | `FCLMultiPageUI` | 版本列表，包含搜索、加载器分类与 Profile 切换 |

其中 `VersionListPage` 只渲染 `VersionListViewModel` 的状态：加载态、条目集合、 pinned 列表与选中版本。搜索文本与分类 tab 属于页面自有筛选状态，数据刷新时不会重置，因此装完新版本回到列表也能保持筛选结果。选择条目时会通过 profile 的 selectedVersion 高亮回调完成双向刷新。

**本节来源**
- [UIManager.kt:30-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L30-L60)
- [06-fcl-ui.md:11-53](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/06-fcl-ui.md#L11-L53)
- [VersionListPage.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L1-L190)

## 架构总览

下图展示主界面容器、各主页与临时页栈之间的调用关系。

```mermaid
sequenceDiagram
    participant User as "用户"
    participant Menu as "MainActivity 菜单"
    participant Manager as "UIManager"
    participant Page as "当前主页 Page"
    participant Stack as "DownloadUI 临时页栈"

    User->>Menu: 点击菜单项
    Menu->>Manager: switchUI(targetUI)
    alt 同一页
        Manager->>Manager: currentUI = ui
    else 不同页
        Manager->>Manager: pager.setCurrentItem(position, false)
        Manager->>Manager: onPageSelected 执行淡入上滑动画
    end
    Note over Manager: 动画期间不途经中间页，避免重 UI 逐个创建
    User->>Page: 打开详情页/下载页
    Page->>Manager: getDownloadUI() / getManageUI()
    Manager-->>Page: DownloadUI 或 ManageUI 实例
    Page->>Stack: showTempPage(FCLPage)
    Stack->>Stack: 隐藏下层与旧临时页，新页淡入 overlay
    User->>Stack: 返回键
    Stack->>Stack: dismissCurrentTempPage()
    Stack-->>Stack: 立即移除视图，下层 slideIn 恢复
```

**图表来源**
- [UIManager.kt:60-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L60-L140)
- [DownloadUI.java:213-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L213-L279)

页面间的跳转通常以“目标 UI + 目标位置”为约定：

- 通过 `UIManager.getInstance().getXXXUI()` 拿到目标页面实例。
- 若需在同一 UI 内部换页，调用 `showPage(position)`。
- 若需临时覆盖当前页，调用 `showTempPage(page)`。
- 若需退回上层，调用 `dismissCurrentTempPage()`；当无法继续退回时交由宿主 Activity 处理。
- 若在跨页跳转时需要关闭已有临时页，先调用 `dismissAllTempPages()`，再进行 tab 或位置切换，避免 overlay 遮挡。

数据回传方面，UI 层偏好使用 ViewModel + StateFlow 的可观察流（如 `Profile.selectedVersion`、`VersionListViewModel.state`），而不是方法返回值。这样页面重建时仍能通过 rebind 得到最新值，也与 `observeWhileAttached` 的 attach 生命周期绑定一致。

**本节来源**
- [UIManager.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L60-L160)
- [VersionListPage.kt:40-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L40-L90)

## 详细组件分析

### 1. 主页容器：UIManager 的 UIAdapter 与生命周期

`UIManager.UIAdapter` 实现了 8 项的 `RecyclerView.Adapter`：

- `getItemCount()` 固定返回 8；`getItemViewType` 直接使用 position，使回收视图能直接还原绑定位置。
- `onCreateViewHolder` 创建 `MATCH_PARENT` 的 `FrameLayout` 作为容器，因为 ViewPager2 要求页面子 View 必须铺满。
- `onBindViewHolder` 中先 `removeAllViews()`，再通过 `getUI(position).contentView` 取出已创建或刚创建的视图；防御性地先解除其旧 parent，再添加到 holder container。
- `onViewRecycled` 调用 `destroyUI(holder.boundPosition)`，把 `uiRegistry` 对应位置清零，UI 实例不再被持有，后续再进入会从工厂重新创建。

`init()` 完成全部初始配置：记录 `instance`、设置 adapter、禁用鼠标滚轮、设置 offscreenPageLimit 默认值、垂直方向、禁用手势、关闭页面位置持久化并注册 PageChangeCallback。

需要注意 `isSaveEnabled = false`：Activity 重建后不从上次位置恢复，而是从主页开始，避免因 ViewPager2 恢复未初始化完成的页面导致异常。

```mermaid
flowchart TD
    Start(["UIManager.init"]) --> SetInstance["保存 instance 引用"]
    SetInstance --> SetAdapter["设置 UIAdapter"]
    SetAdapter --> DisableScroll["禁用鼠标滚轮"]
    DisableScroll --> ConfigurePager["orientation=vertical / isUserInputEnabled=false<br/>isSaveEnabled=false<br/>offscreenPageLimit=DEFAULT"]
    ConfigurePager --> RegisterCallback["注册 onPageChangeCallback"]
    RegisterCallback --> Ready(["容器就绪"])

    subgraph PageSwitch["页面切换流程"]
      Switch(["switchUI(ui)"]) --> FindPos{"uiRegistry.indexOf(ui) >= 0 ?"}
      FindPos -->|否| Ignore["忽略无效调用"]
      FindPos -->|是| Same{"position == currentItem ?"}
      Same -->|是| UpdateCurrent["更新 currentUI 但不换页"]
      Same -->|否| Jump["setCurrentItem(position, false)"]
      Jump --> Selected["onPageSelected 执行淡入上滑"]
    end
```

**图表来源**
- [UIManager.kt:120-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L120-L190)

**本节来源**
- [UIManager.kt:120-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L120-L190)

### 2. 页面实例生命周期：创建、销毁与不保留状态

| 阶段 | 发生时机 | 行为 |
|---|---|---|
| 首次访问 | `getUI(position)` 缓存为空 | 调用工厂构造 `FCLCommonUI`，写入 `uiRegistry`，执行 `onCreate()` |
| 切换回到本页 | `onPageSelected(position)` | 更新 `currentUI`，播放统一过渡动画 |
| ViewHolder 回收 | `onViewRecycled` | `destroyUI(position)` 将对应位清空 |
| Activity 暂停 | `onPause()` | 遍历 `uiRegistry` 对每页调用 `onPause()` |
| Activity 恢复 | `onResume()` | 遍历 `uiRegistry` 对每页调用 `onResume()` |
| 返回事件 | `onBackPressed()` | 转发给 `currentUI.onBackPressed()` |

关键结论是：**UI 实例的生命周期与 ViewPager 的 ViewHolder 绑定，而非与业务逻辑的生命周期绑定**。页面被回收销毁后不保留字段状态；再次进入时全新创建。对于需要在页面间传递的瞬时数据，应当放在外部 ViewModel、Profile、Accounts、ConfigHolder 等地方，而不能假设某个 Page 字段在重建后仍然存在。

**本节来源**
- [UIManager.kt:60-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L60-L160)

### 3. DownloadUI 的临时页栈与覆盖层级

`DownloadUI.onCreate()` 的执行顺序决定了最终绘制层级：

1. 初始化 `tabLayout`，并把整体及所有指示器设为不可聚焦。
2. 添加 `OnLayoutChangeListener`：tab 宽度发生变化时调用 `scrollSelectedTabIntoView()`，使选中 tab 滚回视野。
3. 创建 `contentContainer`，依次加入 `versionInstallPage`、`downloadPage`、`favoritePage` 三个视图，后加入者绘制在前；随后把 `downloadPage` 与 `favoritePage` 的可见性设为 `GONE`。
4. 创建 `overlay` 并加到 `container` 末尾，作为最顶层覆盖层。

`showTempPage(page)` 的流程：

```mermaid
flowchart TD
    Enter(["showTempPage(page)"]) --> CheckOverlay{"overlay 是否为 null?"}
    CheckOverlay -->|是| ReturnEarly["直接返回"]
    CheckOverlay -->|否| HideTop{"stack 非空？"}
    HideTop -->|是| HidePrev["隐藏栈顶临时页 contentView"]
    HideTop -->|否| Next1["无需隐藏"]
    HidePrev --> HideContent["隐藏 contentContainer"]
    Next1 --> HideContent
    HideContent --> AddView["新建 view.animate 淡入，加入 overlay"]
    AddView --> Push["tempPageStack.add(page)"]
    Push --> Done(["新临时页独占覆盖层"])
```

**图表来源**
- [DownloadUI.java:220-240](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L220-L240)

`dismissCurrentTempPage()` 的流程：

```mermaid
flowchart TD
    Enter2(["dismissCurrentTempPage()"]) --> Empty{"tempPageStack 是否为空?"}
    Empty -->|是| ReturnEarly2["直接返回"]
    Empty -->|否| Pop["移除栈顶 page"]
    Pop --> RemoveView["overlay.removeView(view)"]
    RemoveView --> HasLower{"stack 仍非空?"}
    HasLower -->|是| ShowLower["显示下页，slideIn 上滑恢复"]
    HasLower -->|否| Restore["显示 contentContainer，slideIn 上滑恢复，隐藏 overlay"]
    ShowLower --> End2(["下层获得焦点与输入"])
    Restore --> End2
```

**图表来源**
- [DownloadUI.java:244-270](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L244-L270)

这两个函数构成 DownloadUI 的临时页契约：

| 操作 | 是否保留淡出动画 | 是否恢复下层 | 典型后果 |
|---|---|---|---|
| `showTempPage` | 有淡入 | 是 | 新临时页覆盖原内容 |
| `dismissCurrentTempPage` | 无 | 是 | 被弹出的视图**立即**离开 overlay |
| `dismissAllTempPages` | 无 | 是 | 清空全部临时页并恢复 `contentContainer` |

由于 `dismissCurrentTempPage` 不调用淡出动画，返回时的“下层上滑”由 `slideIn` 承担，而不是由弹出动画的 `withEndAction` 触发。这是两个页面栈都必须理解的设计取舍。

**本节来源**
- [DownloadUI.java:80-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L80-L170)
- [DownloadUI.java:213-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L213-L279)

### 4. TaskDialog：任务、日志与任务列表的统一展示

`TaskDialog` 继承 `FCLDialog`，封装进度条、速度标签、取消按钮与滚动日志区，支持两类工作模式：

1. **任务执行模式**。通过 `setExecutor(executor, autoClose)` 接管一个 `TaskExecutor`；自动监听任务停止时关闭对话框、跟踪任务消息并实时写入日志区域、并构建 `TaskListPane` 展示任务行。
2. **纯展示模式**。`setStages(stages)` 用已知阶段名预构建列表，再由 `beginStage`、`succeedStage`、`failStage` 驱动阶段状态，适合外部协程/流程主动推进的场景。

其防泄漏重点在于：

- 每次 `setExecutor` 会先从旧的 executor 移除自动关闭监听与消息更新监听，防止多次接入时监听残留。
- 进入 onRunning 时为任务 message 属性新增监听器，退出 finished 时移除。
- 对话框 dismiss 时移除所有 message 监听、清理 executor 监听、释放 `taskListPane`。
- 日志区域只在有任务写入时显示，并在写日志的任务结束后清空并恢复隐藏。

**本节来源**
- [TaskDialog.java:40-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L40-L200)

### 5. 版本列表页的数据渲染

`VersionListPage` 展示了典型的“VM 驱动 + 页面维持筛选状态”写法：

- `onCreate` 中通过 `ViewModelProvider(getActivity()).get(VersionListViewModel::class.java)` 取得 VM；`observeWhileAttached(viewModel.state)` 确保订阅跟随 attach/detach 生命周期。
- 搜索框 `TextWatcher` 只更新本地 `searchText` 并重新 `applyFilter()`，不触发远程请求。
- 分类 tab 更新 `currentTab` 后同样只做本地过滤。
- `render(state)` 中当首次渲染适配器、`LinearLayoutManager` 与 `itemTouchHelper`；同时禁用默认 itemAnimator 以避免选中版本的局部刷新被转成整列跳动。
- 选中项滚动定位只有在条目集合改变且选中项不在可见范围内时才执行，避免拖动时视口抖动。
- `refreshProfile()` 重新构建右侧 Profile 列表；`onClick` 分别处理刷新、新建 Profile 与渲染器覆盖对话框。

**本节来源**
- [VersionListPage.kt:1-190](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L1-L190)

### 6. Activity/Fragment 生命周期配合

`MainActivity` 持有 `uiManager` 并作为 UI 层与系统的桥梁。UI 层本身不直接持有 Activity 强引用去调度大部分操作，而是通过 `UIManager.instance` 间接访问具体页面——这样既满足页面之间互相跳转的需求，也避免形成循环强引用。

生命周期配合要点如下：

| 系统回调 | UIManager 对应动作 | 目的 |
|---|---|---|
| 页面选择 | `onPageSelected` | 更新 `currentUI`、播放过渡动画、回调菜单高亮 |
| `onPause` | 遍历 `uiRegistry` 调用 `onPause` | 停止视频、播放器和后台刷新 |
| `onResume` | 遍历 `uiRegistry` 调用 `onResume` | 恢复前台所需资源 |
| 返回键 | `onBackPressed` | 转发给当前页；若当前页是 DownloadUI 且有临时页，优先弹栈 |

注意 `onPause`/`onResume` 只遍历**已创建**的 `uiRegistry` 元素，因此尚未访问过的页面不会被误调用。这也意味着长时间停留在首页时，其余页面的生命周期不会被频繁打扰。

**本节来源**
- [UIManager.kt:145-165](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L145-L165)
- [MainActivity.kt:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/activity/MainActivity.kt#L1-L200)

## 依赖关系分析

UI 层的主要依赖方向是自上而下，不存在自引用：

```mermaid
graph LR
    MainActivity["MainActivity"] --> UIManager["UIManager"]
    UIManager --> Pages["八个主页 FCLCommonUI"]
    Pages --> Base["fcllibrary: FCLCommonUI / FCLPage / FCLMultiPageUI"]
    Pages --> Data["Profiles / Accounts / Profiles.selectedVersion"]
    Pages --> Repo["RemoteModRepository / VersionCache / FavoriteManager"]
    Pages --> Task["TaskExecutor / TaskDialog / TaskListPane"]
    Pages --> Dialog["FCLDialog / AlertDialog / WebView"]
```

耦合点集中在 `UIManager.instance` 与 `getXXXUI()` 两个静态/单例入口。优点是实现简单；缺点是新增页面时需要同时修改工厂列表、`uiRegistry` 长度、快捷属性与文档。

跨模块调用最常见的形式是：

```text
某页面 → UIManager.getInstance().getDownloadUI().showTempPage(page)
         UIManager.getInstance().getManageUI().showTempPage(page)
         UIManager.getInstance().getVersionUI()
         UIManager.getInstance().getSettingUI()
```

这种调用没有返回值契约，因此页面间的“确认/取消/完成”只能通过：

- 更新外部可变状态（Profile、ConfigHolder、FavoriteManager）。
- 发布事件或通过 EventBus 通知。
- 显式调用目标页的方法（例如 `downloadPage.switchType(...)`、`dismissCurrentTempPage()`）。
- 返回后由调用方根据状态决定下一步。

**本节来源**
- [UIManager.kt:25-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L25-L60)
- [DownloadUI.java:200-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L200-L279)

## 性能与用户体验考量

UI 层针对几个高频体验问题做了明确优化：

| 问题 | 处理方式 | 涉及文件 |
|---|---|---|
| 远距跨页创建过多 UI | `pager.setCurrentItem(position, false)` 瞬时跳转，不经过平滑滚动 | [UIManager.kt:95-115](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L95-L115) |
| 页面闪烁与重复动画 | `lastSelectedPosition` 过滤重复 dispatch；动画仅当位置真正变化才执行 | [UIManager.kt:65-95](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L65-L95) |
| 预取竞争 | 绑定前先把旧 parent remove，再 addView | [UIManager.kt:165-180](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L165-L180) |
| 相邻页预加载开销 | `offscreenPageLimit` 保持 DEFAULT，不额外预加载 | [UIManager.kt:125-145](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L125-L145) |
| 列表跳动 | 禁用 itemAnimator；选中项滚动条件限制在可见范围之外 | [VersionListPage.kt:110-150](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L110-L150) |
| TabLayout 宽度抖动 | 监听 layout 变化并在宽度改变时重滚选中 tab | [DownloadUI.java:40-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L40-L70) |
| 任务完成后残留在界面 | `TaskDialog` 在 dismiss 时清理所有 task listener 与 executor 监听 | [TaskDialog.java:60-120](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L60-L120) |

这些优化共同构成一条经验：UI 层应避免在页面切换过程中做网络请求与重型初始化，应把耗时操作放进任务模型并由 `TaskExecutor` 调度，再以观察者或 VM 状态刷新界面。

[本节为通用指导，不直接分析单一文件的具体实现，故不提供“本节来源”]

## 常见问题排查指南

### 页面状态丢失

**现象**：从设置页返回版本列表后，搜索词还在但列表未刷新；或者切换 Profile 后选中版本高亮不正确。

**原因**：UI 实例随 ViewPager 回收而销毁，页面字段不是稳定状态存储点。

**排查方法**：

1. 确认数据来源是否落在 `VersionListViewModel`、`Profiles`、`Accounts` 或 `SharedPreferences` 中。
2. 检查订阅是否使用 `observeWhileAttached`，以保证 attach/detach 正确配对。
3. 检查 `applyFilter` 是否在 `children` 已初始化后才执行，避免未初始化导致的空指针。
4. 如果确实需要携带短暂选择结果，优先放在 VM 的 state 里，而不是 Page 成员变量。

**本节来源**
- [VersionListPage.kt:40-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/version/VersionListPage.kt#L40-L90)
- [UIManager.kt:135-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L135-L160)

### Overlay 层级错乱

**现象**：临时页弹出后被遮住的页面仍有触摸反馈；或者返回后出现半透明阴影、下层内容透出来。

**原因**：

- 自定义临时页没有把底层临时页隐藏就添加了新页。
- `contentContainer` 忘记在显示新临时页时 `setVisibility(GONE)`。
- 弹窗关闭时未调用 `dismissCurrentTempPage()` 或未清空栈顶。

**排查方法**：

1. 确认调用的是 `DownloadUI.showTempPage` 还是 `ManageUI.showTempPage`，两者维护不同的栈。
2. 使用 Android View Hierarchy Inspector 确认视图层级顺序为：`contentContainer` 在最下，临时页视图在 `overlay` 之上。
3. 对照测试用例 `DownloadUITempPageTest` 的要求验证：弹出后 `contentView.parent` 应为 null。
4. 如果手动调整了 overlay 可见性，必须同步调用 `hideContentContainer` 或相应包装方法，不要让两层同时可见。

**本节来源**
- [DownloadUI.java:220-270](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L220-L270)
- [DownloadUITempPageTest.kt:60-87](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/androidTest/java/com/tungsten/fcl/ui/download/DownloadUITempPageTest.kt#L60-L87)

### ViewPager 切换卡顿

**现象**：从首页跳到设置页时明显掉帧，甚至创建多个 UI 实例。

**原因**：

- 使用了 `setCurrentItem(position, true)` 平滑跳转，途中会遍历中间页。
- 在 `onCreate` 中执行了网络请求或大量 I/O。
- 设置了过大的 offscreenPageLimit 导致相邻页提前创建。

**排查方法**：

1. 所有跨页切换都应使用 `UIManager.switchUI`，它内部使用 `setCurrentItem(position, false)`。
2. 不要直接在 `onCreate` 拉取大型列表；改用 `VersionCache.refresh` 后再通过 VM 刷新。
3. 检查是否在多个页面同时构造重型适配器。
4. 如果列表很长，参考 `LocalModListAdapter` 的做法：分批 notify、attachToWindow 查询、detach 取消 Job。

**本节来源**
- [UIManager.kt:90-135](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L90-L135)

### 返回键行为异常

**现象**：在下载页中按返回键直接退出应用，或临时页已经关闭但仍然显示一层空白。

**原因**：

- 调用侧没有先判断 `canReturn()`，直接调用了 `dismissAllTempPages()`。
- 在两个不同 UI 的临时栈之间交叉弹栈，比如 DownloadUI 弹出了 ManageUI 管理的页。

**排查方法**：

1. 优先让页面自己的 `onBackPressed` 消费返回：`DownloadUI.onBackPressed()` 会先弹栈再交给父类。
2. 在跳入另一 UI 前调用 `dismissAllTempPages()`，确保当前栈清空。
3. 如果使用 `dismissAllTempPages()`，请确认当前确实希望关闭整个临时页链，而不是退回上一级。
4. 若外层还有窗口或菜单，应先判断 `canReturn()`，必要时向上冒泡给 MainActivity。

**本节来源**
- [DownloadUI.java:272-279](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/download/DownloadUI.java#L272-L279)
- [UIManager.kt:145-155](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/UIManager.kt#L145-L155)

### 任务对话框未正常关闭

**现象**：安装结束后对话框仍存在；或重新接入任务后出现重复日志。

**原因**：

- 多次调用 `setExecutor` 没有在换绑前清理旧监听。
- 对话框 dismissed 之前有任务正在运行。

**排查方法**：

1. 确认每次 `setExecutor` 都会移除之前的 `autoCloseListener` 与 `messageUpdateListener`。
2. 若改为 `setExecutor(executor, false)` 进入展示模式，应由外部流程负责 `dismiss()`。
3. 通过日志查看 `TaskDialog.setExecutor` 中是否成功加入 executor 的任务监听。
4. 如果任务列表来自 `setStages`，确保调用方正确调用 `beginStage/succeedStage/failStage`，否则列表不会更新。

**本节来源**
- [TaskDialog.java:90-170](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L90-L170)

## 结论

`com.tungsten/fcl/ui` 的核心设计可以用三条主线概括：

1. **统一容器与生命周期**。`UIManager` 通过长度为 8 的 `uiRegistry` 与 `ViewPager2` 统一承载八个主页，并以“创建即 `onCreate`、回收即置空”的方式保证 UI 实例不保留状态。
2. **两套临时页栈并存**。`DownloadUI` 自建 `tempPageStack` + overlay，适用于下载链路中的详情/版本/下载三级跳转；`FCLMultiPageUI` 提供相同语义但作用域限定在当前页面。调用侧必须清楚当前临时页属于哪个 UI，否则会破坏返回栈。
3. **可预测的返回与过渡约定**。统一采用淡入 + 上移 250ms 的过渡，统一通过 `canReturn()` 控制返回深度，统一通过 `dismissCurrentTempPage()/dismissAllTempPages()` 维护栈一致性。

遵循这些约定后，UI 层的页面跳转、数据回传和生命周期管理都能具备稳定的行为边界，从而降低状态丢失、覆盖层残留与切换卡顿的风险。