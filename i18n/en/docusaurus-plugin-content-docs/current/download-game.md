---
title: Download game versions
sidebar_label: Download game versions
description: "How to browse the version list, pick a mod loader, change download sources and install a Minecraft: Java Edition version in FCL."
---

# Download game versions

FCL does not ship with the game. Before you can launch or manage mods, modpacks and other content, you need to install at least one Minecraft version from the Download page.

## Open the Download page

Tap the cloud download icon (**Download**) on the left sidebar of the main screen. The page has the tabs **Game**, **Modpack**, **Mod**, **Resource pack**, **World**, **Shader pack** and **Favorites**; installing the game itself uses the **Game** tab.

<!-- screenshot: Download page | Download icon on the left sidebar, tabs at the top, and version filters and list under the Game tab -->

## Browse the version list

The **Game** tab fetches available versions remotely and lets you filter them by type:

- **Release**: official Minecraft releases, checked by default.
- **Snapshot**: snapshots and pre-releases.
- **Old**: early Alpha, Beta and other old versions.
- **April Fools**: April Fools' versions.

Type a version number in the search box to filter the list, or tap the refresh button to fetch it again. Each row shows the version number, type and release time.

## Pick a version and mod loader

Tap a version in the list to open the installation page. **Name** at the top is the version name shown after installation; you can change it to something easier to recognise. FCL warns you if a version with the same name already exists.

Below it is the list of optional mod loaders. The right side of each row shows the current selection (for example **Do not install**); tap a row to choose a loader version:

| Loader | Purpose |
| --- | --- |
| Forge | The large ecosystem of Forge mods and modpacks |
| NeoForge | The successor to Forge on newer versions |
| Fabric | Lightweight mod loader with fast updates |
| Fabric API | Common Fabric dependency, installed as a mod into the version's mod folder |
| Quilt / QSL / QFAPI | The Quilt loader and its dependencies |
| OptiFine | Shaders and performance tweaks (common on older versions) |
| LiteLoader, Cleanroom | Loaders used by old versions or specific modpacks |

Loader rows may show dependency or compatibility hints, for example that some OptiFine and Forge versions cannot be installed together; follow the hints on the page.

:::caution Where Fabric API goes
Fabric API is installed as a mod into the version's mod folder. Do not change the version isolation or game directory of this version after installing it, or you will need to reinstall Fabric API.
:::

<!-- screenshot: Version installation page | Name field, mod loader list and loader selection state -->

## Start the installation

After choosing the version and loaders, tap the download button in the top-right corner to start installing. FCL downloads the game files, libraries and assets; keep the network connected and wait for the progress to finish.

When installation succeeds, a version card appears on the main screen and you can launch it. If installation fails:

- **Download interrupted** or **download timed out**: usually a network problem; switch to another download source or network and retry.
- **Unable to download some required files**: expand the details, make sure you have enough free storage and retry.
- Incompatible version messages (for example OptiFine and Forge): adjust the loader or version as suggested.

## Download sources and concurrency

Download sources decide where the version list and files come from. Tap the gear icon on the left sidebar, switch to **Launcher settings** and adjust the **Download** group:

- **Version list source** and **File download source**: each can be set to **Auto (choose by network)**, **Official** or **Mirror**. If downloads are slow in mainland China, try the mirror.
- **Concurrency**: the number of parallel download threads; the default is **Auto**. Lowering it can help on unstable networks.
- **Mod cache**: tap **Clear** to drop the CurseForge / Modrinth query cache; results are fetched online again afterwards.

See [Launcher settings](/docs/launcher-settings) for more options.

## Manage installed versions

Tap the wrench icon on the left sidebar to open **Manage versions**. There you can:

- Open a version's **Game settings** (Java, memory, renderer, version isolation and more).
- Rename, duplicate or delete a version. Deleting a version with version isolation enabled also removes its worlds and other data.
- Update the version, re-download assets, export a modpack and more.
- Manage mods, resource packs, shader packs and worlds.

See [Version settings](/docs/version-settings), [Mods](/docs/mods) and [Resource packs, shaders and worlds](/docs/resource-packs).

## FAQ

**Why is a version missing from the list?**

Make sure the matching version type is checked (for example Snapshot or Old), then refresh. Some old versions may require a specific loader or installer.

**The installation says the version already exists**

A version with the same name is already installed. Go back and change **Name**, or delete the old version in **Manage versions** first.

**Do I need to download the whole version again after a failure?**

No. Install the same version again; files that finished downloading are reused. If it keeps failing, switch the download source and retry.

## Next steps

- [Version settings](/docs/version-settings)
- [Mods](/docs/mods)
- [Modpacks](/docs/modpacks)
- [Launcher settings](/docs/launcher-settings)
