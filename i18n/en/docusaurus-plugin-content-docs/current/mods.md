---
title: Mods
sidebar_label: Mods
description: How to install, enable, disable, update and remove mods for a game version in FCL, and how to search mods and resolve dependencies from the Download page.
---

# Mods

Mods extend Minecraft's content. FCL lets you search, download, install, enable, disable, update and remove mods inside the launcher, without digging through the mod folder by hand.

:::note Install a mod loader first
Mods need a matching mod loader. If the selected version has no loader installed, the **Manage mods** page shows:

> You must install a mod loader (Fabric, Forge or LiteLoader) first to manage your mods!

Install Forge, NeoForge, Fabric, Quilt or LiteLoader for that version from [Download game versions](/docs/download-game) first.
:::

## Get mods from the Download page

1. Tap the cloud download icon on the left sidebar and switch to the **Mod** tab.
2. Enter a mod name, choose the source (aggregate search, CurseForge, Modrinth and so on), game version, category and sorting, then tap **Search**.
3. Tap a result to open the mod page with its description, screenshots and file list.
4. Pick a file that matches your game version and loader and tap download. FCL resolves dependencies automatically:

   - **Required dependencies**: the game may fail to start without them; FCL downloads them together with the mod.
   - **Optional dependencies**: the game runs without them, but some features may be missing.
   - **Embedded dependencies**: already bundled in the mod file, no separate download needed.
   - **Incompatible mods**: installing them together breaks the game; FCL warns about the conflict.

5. Downloaded files are placed in the mod folder of the currently selected version. If the mod is already installed, FCL tells you there is no need to download it again.

<!-- screenshot: Mod download page | Mod tab, search box, source and game version filters, and search results -->

:::tip Favorites and batch download
Swipe a search result to the left to open its action menu and favorite it. The **Favorites** tab lets you organise favorites into groups and download them in one go, matching the currently selected game version and loader.
:::

## Manage installed mods

1. Tap the version card on the main screen and choose the version to manage.
2. Tap the wrench icon on the left sidebar to open **Manage versions**, then switch to the **Manage mods** tab.

The left side holds filters and actions, and the right side shows the mod list:

- **Enabled / Disabled**: toggle the checkboxes to filter by state; the count is shown in brackets.
- **Add mod**: install one or more local mod files. `.jar`, `.zip` and `.litemod` are supported.
- **Check updates**: check all mods for updates; once you select rows, the button checks only the selection.
- **Sort**: by default, name, file name, size or modified time.
- **Refresh**: scan the mod folder again.
- **Search**: filter the list by file name, local name, current display name, remote title and localized project names. Prefix the query with `regex:` to match by regular expression. Mods that match only after their remote details load are added to the results automatically.

Tap a mod to view its details; the checkbox on the left of a row enables or disables the mod. If a mod has a backup of an older version, a **Rollback** button appears and restores it.

<!-- screenshot: Manage mods page | Filters and action buttons on the left, mod list with enable checkboxes on the right -->

### Update mods

After you tap **Check updates**, FCL lists mods with updates, their current version, target version and download source. Tick the ones to update and tap **Update**.

:::warning Mods inside a modpack
Updating a mod that belongs to a modpack may break the modpack so it no longer starts, and the action cannot be undone. FCL asks for confirmation first; keep modpack mods as they are unless you know what you are doing.
:::

### Remove mods

Tick the checkboxes on the right of one or more mods; the left action area switches to batch mode:

- **Remove**: delete the selected mod files.
- **Select all / Invert / Cancel**: batch selection.

FCL asks for confirmation before deleting, and deletion cannot be undone.

## Checks before launch

Before every launch, FCL checks mod compatibility and warns about obvious problems:

- Broken or duplicated mod files;
- Missing dependencies, mismatched dependency versions or conflicting mods;
- Mods that do not match the Minecraft version or loader;
- Mods known not to work on Android (for example those needing specific native libraries or a desktop environment);
- Compatibility problems between the GL4ES renderer and mods such as Sodium/Embeddium.

Most warnings name the offending mods; delete or update them as suggested. If you really want to ignore the risk, choose **Ignore risk** to continue. You can also turn off **Check mod compatibility** in version settings, but that is not recommended.

See [Troubleshooting and logs](/docs/troubleshooting) for more help.

## FAQ

**A mod is in the folder but does nothing?**

Make sure the version has the right mod loader, the mod matches the game version and loader, and it is enabled in **Manage mods**. Restart the game and check again.

**Downloading a mod says dependency resolution failed?**

A dependency may have been removed from the mod repository, or the network cannot reach it. Try another download source, or download the dependency manually from its mod page.

**Why do some mods work on PC but crash on the phone?**

Some mods rely on a desktop environment, specific native libraries or client rendering features that cannot run on Android. The pre-launch check tries to warn about these; when it happens, remove the mod or find an alternative.

## Next steps

- [Modpacks](/docs/modpacks)
- [Resource packs, shaders and worlds](/docs/resource-packs)
- [Version settings](/docs/version-settings)
- [Troubleshooting and logs](/docs/troubleshooting)
