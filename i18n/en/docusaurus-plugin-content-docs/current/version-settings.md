---
title: Version settings
sidebar_label: Version settings
description: How to configure the Java runtime, isolated working directory, controller layout, launch arguments and pre-launch checks for a single game version.
---

# Version settings

FCL keeps game settings in two places: **Global Game Settings** applies to every version, while **version settings** apply to a single version only. Both pages offer almost the same options; the version settings page simply adds a switch at the top that decides whether that version uses its own settings.

Every change is saved immediately and takes effect on the **next launch of that version**.

## Opening version settings

1. On the home screen, tap the version card to open the version list and select the version you want to configure.
2. Tap the manage icon in the left menu — the title changes to **Manage**.
3. Select the first tab, **Game Settings**.

<!-- screenshot: Version settings page | The "Manage" tab bar on the left with "Game Settings" selected, and on the right the "Enable per-instance settings" switch, the icon row and the setting rows -->

:::tip
You can also tap the gear button on the right side of the version card on the home screen. It jumps straight to the **Game Settings** page of the currently selected version.
:::

## Global settings and version settings

The **Global Game Settings** page under **Setting** applies to every version that has not enabled its own settings.

The switch at the top of the version settings page, **Enable per-instance settings**, decides which set this version uses:

- **Off** (default): the version follows the global game settings, and the remaining setting rows are hidden.
- **On**: the version uses its own settings, stored in the version directory and no longer affected by the global settings.

:::warning
When you turn on **Enable per-instance settings**, FCL creates a fresh set of default settings if this version has never had its own settings — it does not copy the current global settings. Re-check the Java version, renderer and controller layout after enabling it.
:::

Turning the switch off puts the version straight back on the global settings. Its own settings file stays in the version directory, so enabling the switch again restores them.

## Common settings

### Java Version

Tap the gear button on the right of **Java Version** and pick a runtime from the list:

- **Auto** — FCL picks a suitable Java for the game version.
- `jre8`, `jre17`, `jre21`, `jre25` — the runtimes bundled with FCL. They are labelled **Internal** and cannot be deleted.
- Your own runtimes — use **Import Java** at the bottom of the list to import a `.tar.xz` package; imported runtimes can be deleted at any time.

<!-- screenshot: Java version dialog | The jre8/jre17/jre21/jre25 entries (internal ones cannot be deleted), with Execute Jar, Import Java, Auto and Cancel buttons at the bottom -->

:::note
If a bundled runtime such as `jre21` is missing from the list, install it through the launcher's runtime installation flow — FCL prompts you to install missing runtimes the first time it starts.
:::

### Isolate Working Directory

With **Isolate Working Directory** on, saves, mods, configs and other game files live in that version's own directory, so versions never interfere with each other.

For modpack versions this option is always on and cannot be switched off, because a modpack must use its own directory.

### Controller

**Controller** decides which touch controller layout this version uses. Tap the gear button on the right to pick a layout; tapping the download button opens the controller page. See [Controller layouts](/docs/controls) for details.

### Server Address

When **Server Address** is filled in, the game joins that server automatically after launching. The format is `IP:port`, and the port is optional. Leave it empty to go to the main menu as usual.

### Memory

**Memory** sets the maximum JVM heap size. With **Automatically allocate** ticked, FCL works it out from the memory available on the device; untick it to set the value manually with the slider. Raising it too far can affect device stability.

### Java VM arguments and Launch Arguments

- **Java VM arguments** — extra arguments passed to the JVM.
- **Launch Arguments** — extra arguments passed to Minecraft.

Both can be edited directly in the input field; long-press the field to open a larger editor, which is handy for long argument strings.

### Environment Variables

**Environment Variables** sets environment variables for the game process, one `KEY=VALUE` per line. Variable names may only contain letters, digits and underscores, and may not start with a digit; lines that break these rules are silently ignored.

:::note
Although **Environment Variables** appears on the version settings page, it is stored in the launcher and applies to every version. The global page and the version page edit the same data.
:::

## Pre-launch check switches

These switches skip a check that runs before the game starts. Skipping a check speeds up launching, but you also lose the protection it provides:

| Switch | Effect when on |
|---|---|
| **Do not check game integrity** | Skips the "Resolving dependencies" stage of the launch flow, so game files and modpack dependencies are no longer completed |
| **Do not restore modpack files** | Modpack versions no longer restore deleted or updated files (including mods) at launch |
| **Do not check JVM compatibility** | No longer warns that you are using a deprecated Java version |
| **Do not check Mod compatibility** | No longer warns that mods are installed without a mod loader, and no longer shows the mod compatibility prompts |
| **Output debug log** | Not a skipped check — it makes the game write more detailed logs, which is useful when troubleshooting |

## Options that are not per-version

The options below look related to how the game is displayed, but they are not on the version settings page. They are stored in the launcher and apply to every version:

- **Resolution** — found in the **Function** category of the in-game right menu; it adjusts the scale of the game window.
- **Force set resolution** and **Force Resolution Size** — found in the **Debug** category of the in-game right menu. When on, the game runs at a fixed `WxH` size (for example `1920x1080`). This is an experimental option, so use it with caution.

## FAQ

**The game did not change after I edited a setting?**
Settings take effect the next time that version is launched. A game that is already running is not affected.

**The launch warns that I am using a deprecated Java version?**
The selected Java does not match the game version. Choose **Auto select** to switch to the recommended version, **Continue** to ignore it just this once, or **Continue(disable checks)** to stop being asked again (equivalent to turning on **Do not check JVM compatibility**).

**Why can I not turn off "Isolate Working Directory" for a modpack?**
A modpack must use its own directory, so this option is forced on.

**Why did my earlier adjustments disappear after enabling per-instance settings?**
New per-instance settings start from the defaults and do not copy the global settings. Turn off **Enable per-instance settings** to go back to the global settings.
