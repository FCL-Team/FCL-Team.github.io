---
title: Modpacks
sidebar_label: Modpacks
description: How to import, export and update modpacks in FCL, and how missing modpack files are restored at launch.
---

# Modpacks

A modpack bundles a game version, a mod loader, mods, configs, resource packs and worlds into a single file so you can play right after importing it. FCL installs a modpack as a standalone game instance and checks that its files are complete before every launch.

## Supported modpack formats

- The modpack formats FCL can identify are **Curse**, **Modrinth**, **MultiMC** and **MCBBS**.
- The file picker accepts four extensions: `.zip`, `.mrpack`, `.7z` and `.rar`.
- `.zip` and `.mrpack` files are matched against the formats above one by one. `.7z`, `.rar`, and any `.zip` that contains a Minecraft directory but no modpack manifest, are treated as a **manually packaged modpack**.

:::warning
Most modpacks are designed for PC, so there is a high probability that you will hit crashes or other problems when launching them on a phone. This is often not something the launcher can fix. FCL shows the same reminder before installing — work through it yourself or ask the modpack author, and do not ask the launcher developers.
:::

## Importing a modpack

### Import from a local file

1. Tap the cloud-download icon in the left menu to open the download page, then switch to the **Modpack** tab.
2. Tap **Install a Modpack**.
3. Choose **Import from local file** and pick the modpack file in the file manager.
4. Wait for parsing to finish. The page then shows the **Modpack Name**, **Version** and **Author(s)**.
5. Type a name for this game instance in the **Filename** box, then tap **Install**.
6. Tap **OK** in the reminder that appears and wait for the installation to finish.

<!-- screenshot: Modpack install page | The name box, modpack name, version, author, the Description button and the Install button -->

Tap **Description** to read the notes written by the modpack author.

### Import from a link

1. On the **Modpack** tab, tap **Install a Modpack** and choose **Download from the Internet**.
2. Paste the link to the modpack file and tap **OK**.
3. Once the download finishes you land on the same install page used for local files.

If the link ends with `server-manifest.json`, FCL reads it as an **Auto-Update Modpack from Server** manifest instead of treating it as a plain file.

### Search and download from the Modpack tab

1. On the **Modpack** tab, search the modpacks published on Modrinth and CurseForge.
2. Open an entry, pick the version you want and download it.
3. When the download finishes the entry stays in the download panel with the hint "Downloaded · tap to install"; tap it to open the install page.

### Manually packaged modpacks

A file whose modpack manifest cannot be identified, but that contains a Minecraft directory (a `versions` folder), takes a different path:

1. FCL warns you that the modpack is manually packaged by the publisher and may already contain a launcher.
2. After you confirm, the archive is extracted to `<external storage>/FCL/<name>` and a game directory with the same name is created.
3. It does not become an instance inside the current game directory, and the page does not show a **Description** button.

### Naming rules when installing

- The name cannot be empty, and it cannot collide with an existing game instance or game directory.
- The name cannot contain invalid characters, and it cannot be `modpack`, `minecraftinstance` or `manifest`.

## Restoring missing files at launch

Files can still go missing after installation — for example because dependencies were not fully downloaded, or because you deleted them yourself. When you launch a modpack instance:

1. FCL checks whether every file listed in the modpack manifest is still present.
2. If something is missing, a confirmation dialog lists the missing file names (only the first 20 when there are more).
3. Pick one of the three buttons:

| Button | What it does |
| --- | --- |
| **Restore** | Downloads and restores the missing files |
| **Skip this time** | Does not restore anything for this launch |
| **Disable auto-restore** | Turns auto-restore off for this instance, and skips it for this launch too |

<!-- screenshot: Modpack restore confirmation before launch | The list of missing files and the Restore, Skip this time and Disable auto-restore buttons -->

The restore step shows up as **Downloading dependencies** in the launch log.

### Turning auto-restore off

1. Tap the wrench icon in the left menu to open the manage page and select the modpack instance.
2. Switch to the **Game Settings** tab.
3. Turn on **Do not restore modpack files**.

With it on, files you deleted or updated are left as they are. See [Version settings](/docs/version-settings) for the other per-instance options.

:::note
Only modpack formats that have a completion task can restore files. HMCL and MultiMC modpacks have no completion task, so nothing is restored at launch. Also, if **Do not check game integrity** is on, FCL skips the whole restore step.
:::

## How a modpack relates to mods and configs

- A modpack instance always uses **Isolate Working Directory**, so its game files live in that instance's own folder.
- As a result the modpack's mods are in `mods`, its configs in `config`, its resource packs in `resourcepacks`, its shader packs in `shaderpacks` and its worlds in `saves`, all inside that instance folder.
- When you update a mod that belongs to a modpack from [Manage Mods](/docs/mods), FCL warns that the action is irreversible and may leave the modpack unable to start.
- Deleting a modpack instance also deletes its worlds and other data.

## Exporting a modpack

1. Open the manage page, select the instance you want to export and switch to the **Manage** tab.
2. Tap **Export Modpack**.
3. Pick the modpack type:

| Type | Description |
| --- | --- |
| **MCBBS Type** | Can be imported by FCL, HMCL and MultiMC |
| **Auto-Update Modpack from Server** | Allows server owner to update the game instance remotely |
| **CurseForge** | Can be imported by the CurseForge app and most launchers |
| **Modrinth** | Can be imported by the Modrinth App and most launchers |

4. Fill in the **Modpack Name**, **Author(s)**, **Version** and the file name, choose where to export, then tap **Next**. The Modrinth type uses the `.mrpack` extension; every other type uses `.zip`.
5. Tick the files and folders you want in the file tree. FCL pre-selects a suggested set and labels the common folders with their purpose.
6. Tap **Next** to start the export.

<!-- screenshot: Modpack export file selection page | The folder tree pre-ticked with suggestions and annotated with folder purposes -->

:::caution
Before exporting, make sure the instance launches and that it is a release version rather than a snapshot. Do not put mods or resource packs that forbid redistribution into a modpack.
:::

Some fields only appear for certain types, for example **Modpack URL Prefix**, **Official Website**, the **MCBBS** post id, **Force updating the modpack to the latest version (you'll need a file-hosting service)** and **Include CurseForge remote resources in the pack**.

## Updating a modpack

1. On the **Manage** tab of the manage page, tap **Update Modpack**. This button only works for modpack instances.
2. Pick the modpack file for the new version. Its type must match the modpack you already have installed.

## Frequently asked questions

### "Unable to identify this modpack"

The file is not in a format FCL supports, or the download was incomplete. Download it again and make sure it is a Curse, Modrinth, MultiMC or MCBBS modpack.

### "Some dependencies are no longer available"

Files referenced by the modpack have been taken down from CurseForge. Try a newer version of the modpack, or install a different one.

### Dependency download failed

Installing a Curse modpack can fail to download all dependencies because of network problems. Retry several times, or set up a proxy. If only part of the files were downloaded, launching the instance continues downloading the rest.

### Modpack type mismatched

The new and old modpacks use different formats. Use an update file of the same type as the modpack already installed.

### "This instance already exists" or "Invalid Name"

Pick a name that does not collide with an existing game instance or game directory, and avoid invalid characters.

## Learn more

- [Mods](/docs/mods)
- [Resource packs, shaders and worlds](/docs/resource-packs)
- [Version settings](/docs/version-settings)
- [Troubleshooting](/docs/troubleshooting)
