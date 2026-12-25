---
title: Controller layouts
sidebar_label: Controller layouts
description: How to use, download, create and edit touch controller layouts in FCL, import ZalithLauncher 2 layouts and share layouts.
---

# Controller layouts

A touch controller layout decides which on-screen buttons appear over the game and what key each button sends. FCL ships with several layouts and lets you download more, create or edit your own, and import ZalithLauncher 2 layouts.

## Open the Controller layouts page

Tap the gamepad icon (**Controller layouts**) on the left sidebar of the main screen. The left side lists installed layouts and the right side shows the selected layout's name, version, author and description. The top switches between **Layout list** and **Download layouts**.

<!-- screenshot: Controller layouts page | Layout list on the left, layout details on the right, and import/create/download/edit buttons -->

## Choose and download layouts

### Download layouts

1. Switch to **Download layouts**.
2. Filter by **Source** (GitHub or the China mirror), **Language**, **Category** and **Device type** (phone, tablet, other), or search by name.
3. Tap a layout to see its screenshots and description.
4. Tap **Download latest**, or expand the version history to pick an older one. If a layout with the same ID already exists locally, FCL warns that downloading will overwrite it and asks for confirmation.

The check-updates button on the repository page compares local layouts with the repository versions and lists available updates.

### Apply a layout

- **In the launcher**: open [Version settings](/docs/version-settings) and tap the gear next to **Controller** to choose a layout; the download button next to it opens the Controller layouts page.
- **In game**: open the in-game FCL menu and switch the layout with **Current layout** in the **Controls** panel on the left.

## Create and edit layouts

On the layout list page you can:

- **Create new layout**: fill in the name, version, author and description to create an empty layout.
- **Copy layout**: duplicate the selected layout under a new name, useful as a starting point.
- **Edit layout info**: change the name, version code, author, introduction, icon, language, device type and screenshots.
- **Edit layout**: open the layout editor to adjust control positions, sizes, events and styles.

### The editor

The layout editor has two sides:

- **Left panel**: switch the current layout, turn on **Edit mode**, show control borders, adjust control opacity, hide all controls, toggle auto-fit and its distance, and snap only to adjacent buttons. In edit mode it also shows **Cross-group edit**, **Add button**, **Add direction control**, **Button style** and **Direction control style**.
- **Right panel**: in edit mode this becomes the **View groups** panel, where you can switch the group being edited, show or hide groups, and copy, add, edit or delete groups; long-press and drag to change group order.

In edit mode, tap a control to select it, drag to move it and drag a corner handle to resize it. With a control selected you can edit:

- **Basic info**: displayed text, coordinates, width, height and visibility.
- **Events**: buttons support press, long press, click and double click triggers; they can output keyboard or mouse keycodes, or perform actions such as open menu, toggle touch gesture mode, toggle mouse mode, show the keyboard, open quick input, send text and toggle view group visibility. Direction controls can set the four direction keycodes, joystick dead zone, forward lock, swipe-up sprint and double-tap-centre sneak.
- **Styles**: normal and pressed states, text size and colour, border, corner radius and fill colour for buttons; direction controls support D-pad and joystick styles.

Editing supports **Undo** and **Redo**; deleting a control or view group asks for confirmation first. A view group can also be bound to show/hide triggers (none, toggle on press, show on press, hide on press).

:::tip Auto-fit
With **Auto-fit** enabled, controls snap to neighbours at the configured distance while you move them. Turn on **Snap adjacent only** if you only want snapping between adjacent buttons.
:::

## Import and share

### Import a layout

Tap **Import layout** on the layout list page and pick a local layout file:

- FCL layout files (JSON) are imported directly.
- **ZalithLauncher 2 (ZL2)** layouts are detected and converted to the FCL format automatically (requires an arm64 device).
- Older layout formats trigger a prompt asking whether to migrate; incompatible layouts show a warning.

### Share a layout

**Share layout** offers two options:

- **Share directly**: share the original FCL layout JSON file.
- **Share as ZL2 layout**: convert to ZL2 first and then share; conversion requires an arm64 device.

To submit a layout to the official repository, use **Upload layout**. See [Upload controller layouts](/docs/controller-upload) for the flow and review rules.

## FAQ

**A layout imported but its buttons do not appear?**

Make sure the version selects this layout under **Version settings → Controller**; in game you can also switch via **Controls → Current layout** in the FCL menu. Check whether **Hide all controls** is on or the view group starts hidden.

**A downloaded layout is missing from the list?**

Go back to **Layout list** and refresh, or make sure the download finished. The repository needs access to the selected source.

**ZL2 import or sharing does not work?**

ZL2 conversion requires an arm64 device. On other architectures, use native FCL layout files instead.

## Next steps

- [Upload controller layouts](/docs/controller-upload)
- [Mouse, gamepad and gyroscope](/docs/input)
- [Version settings](/docs/version-settings)
