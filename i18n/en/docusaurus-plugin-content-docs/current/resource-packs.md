---
title: Resource packs, shaders and worlds
sidebar_label: Packs & worlds
description: How to install and enable resource packs and shader packs in FCL, and how to import, export and back up worlds.
---

# Resource packs, shaders and worlds

FCL lets you manage resource packs, shader packs and worlds from inside the launcher, without digging through folders. All three live in the run directory of the **currently selected instance**.

## Where the files live

| Content | Location |
| --- | --- |
| Resource packs | `<run directory>/resourcepacks` |
| Shader packs | `<run directory>/shaderpacks` |
| Worlds | `<run directory>/saves` |

The run directory depends on **Isolate Working Directory** in [version settings](/docs/version-settings): when it is on, each instance gets its own folder; when it is off, the root of the current game directory is used. On the **Manage** tab of the manage page you can jump straight to these places with **Browse resource packs**, **Browse shader packs** and **Browse saves**.

<!-- screenshot: Folder shortcuts on the Manage tab | The Browse game directory, Browse mods, Browse resource packs, Browse shader packs and Browse saves buttons -->

:::note
Resource packs and shader packs downloaded from the download page go straight into the run directory of the currently selected instance, and imported worlds only go into that instance's `saves`. Check the selected instance before you start.
:::

## Resource packs

### Importing a resource pack

1. Tap the wrench icon in the left menu to open the manage page and select an instance.
2. Switch to the **Resource Packs** tab.
3. Tap **Import resource pack** and pick one or more `.zip` files in the file manager.
4. When the import finishes a result dialog appears: "Imported resource pack %s." for the ones that worked, and "Failed to import resource pack %s." for the ones that did not.

<!-- screenshot: Resource pack management page | The Download, Import resource pack and Refresh buttons and the pack list with enable checkboxes -->

The file picker only accepts `.zip`. A resource pack in folder form has to be placed in the `resourcepacks` directory yourself; FCL recognises it all the same.

### Enabling and disabling

- Tick the checkbox on the right of an entry to enable it, untick it to disable it.
- The enabled state is written to the `resourcePacks` list in that instance's `options.txt`, so it stays in sync with the in-game setting.
- When FCL enables a pack it also writes it to `incompatibleResourcePacks`, which is the same as clicking "Use anyway" on an incompatible pack in the game. A pack whose format version does not match the game is therefore forced on as well.

### Load order

The FCL list is sorted by name and only lets you enable or disable packs; you **cannot change the load order** there. To reorder packs, do it on the resource pack screen inside the game.

### Searching, renaming and deleting

- The search box above the list filters by name or description.
- Long-press an entry to rename it; if the target name is taken you get **A resource pack with the same name already exists**.
- Tap the info button to see the type, file name, size and pack format.
- Tap an entry to enter selection mode, where **Select All**, **Invert selection**, **Remove** and **Cancel** work on several packs at once. Before deleting you are asked **Are you sure you want to permanently remove it? This action cannot be undone!**
- An entry tagged **Invalid** has a `pack.mcmeta` that cannot be parsed, so the game will not recognise it.

### Getting resource packs from the download page

1. Tap the cloud-download icon in the left menu and switch to the **Resource Packs** tab.
2. Search for an entry, open it and pick the version you want.
3. Confirm the file name in the dialog that appears. The file is downloaded into the `resourcepacks` directory of the currently selected instance and you get **Installed successfully.**

## Shader packs

### Importing a shader pack

1. Select an instance on the manage page and switch to the **Shader Packs** tab.
2. Tap **Import shader pack** and pick one or more `.zip` files in the file manager.
3. A result dialog appears when the import finishes.

An entry tagged **Invalid shader pack** has no `shaders` directory inside the archive or folder.

### Enabling a shader pack

The FCL shader list only imports, renames and deletes packs — there is no enable switch, so which shader pack is used has to be chosen inside the game.

:::warning
Shader packs need a renderer that supports them: according to FCL's own notes that means a VirGL, Zink or MobileGlues renderer. See [renderers](/docs/renderers) for how to pick one.
:::

### Getting shader packs from the download page

1. On the download page, switch to the **ShaderPack** tab.
2. Search for an entry, open it and pick the version you want.
3. Confirm the file name, and the file is downloaded into the `shaderpacks` directory of the currently selected instance.

## Worlds

### Importing a world

1. Select an instance on the manage page and switch to the **Worlds / Datapacks** tab.
2. Tap **Add a World (.zip)** and pick the save archive in the file manager.
3. Enter the world name in the dialog that appears, then confirm to start the import.

The archive has to satisfy one of the following, otherwise you get **Unable to parse the save.**:

- `level.dat` (or `special_level.dat`) sits directly at the root of the archive.
- The archive root contains exactly one folder, and `level.dat` is inside that folder.

If the target name is already taken you get **This world already exists.**

### Exporting and backing up a world

1. On the **Worlds / Datapacks** tab, tap the export button on the right of the world entry.
2. Pick a destination in the file manager, then confirm the file name and world name in the **Export World** dialog.
3. You end up with a `.zip` archive whose world files sit in a folder named after the world.

<!-- screenshot: A world list entry | The world name and description, and the datapack, export, copy and delete icon buttons in order -->

### Copying and deleting

- The copy button opens a **Copy World** dialog; enter a new name and the world is duplicated (without `session.lock`).
- The delete button asks for confirmation and then deletes the save.
- If the world is locked by the game or another launcher, both copy and delete fail with **This world is locked by the game or another launcher.**

### World information and datapacks

- Tap a world entry to open its information page, where you can read **World Name**, **Game Version**, **Seed**, **Last Played** and **Game Time**, and change **Allow Cheats**, **Generate structures** and **Difficulty** directly.
- Under player information you can change **Game Mode**, **Health**, **Hunger Level** and **Experience Level**.
- The datapack button opens the datapack page, where **Install datapack** imports one. **Only Minecraft 1.13 or newer supports datapacks.**

### Show All and permission repair

- **Show All** is off by default, so only worlds whose game version matches the currently selected instance are listed (worlds with an unknown version are listed too). Turning it on shows every world in the `saves` directory.
- When the saves directory is inside FCL's private directory or the app-specific directory, a **Fix World File Permissions** button appears above the list.

## Frequently asked questions

### A resource pack has no effect after importing

Make sure it is ticked, and that its `pack.mcmeta` parses — the game will not recognise a pack tagged **Invalid**.

### I cannot find the resource pack or shader pack I just downloaded

They go into the run directory of the **currently selected instance**. When Isolate Working Directory is off, several instances share the same directory, so they stay visible after switching instances.

### The shader pack does not show up in the game

FCL does not enable shader packs; you have to pick one inside the game. Also check that your renderer supports shaders.

## Learn more

- [Renderers](/docs/renderers)
- [Version settings](/docs/version-settings)
- [Modpacks](/docs/modpacks)
- [Troubleshooting](/docs/troubleshooting)
