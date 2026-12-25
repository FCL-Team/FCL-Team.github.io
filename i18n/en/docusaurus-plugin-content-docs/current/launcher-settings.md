---
title: "Launcher settings"
sidebar_label: "Launcher settings"
description: "Where the launcher-wide options live, what each one does, and how to tune download sources, updates, permissions, plugins and appearance."
---

# Launcher settings

The launcher settings page collects everything that is not tied to a specific game version: interface language, downloads, launcher updates, permissions, plugins and appearance.

## Opening the launcher settings

1. Open FCL and tap the gear icon at the bottom of the left sidebar.
2. The page has four tabs at the top: **Global Game Settings**, **Launcher Settings**, **Plugins** and **About**.
3. Switch to **Launcher Settings**.

<!-- screenshot: Launcher settings page | the gear icon in the left sidebar, the four tabs at the top, with "Launcher Settings" selected -->

:::note
**Global Game Settings** and the per-version settings belong to the game version. This page only covers **Launcher Settings** and **Plugins**.
:::

## Language and UI scale

- **Language** — choose **Use System Language** or a specific language. The interface is rebuilt immediately after switching; some languages only take full effect after restarting the launcher.
- **UI Scale** — scale the launcher and in-game UI up or down by percentage. It applies immediately.

## Download

### Download source

**Version List Source** and **File Download Source** decide which source is tried first when fetching the version list and when downloading game files. Both offer the same three options:

- **Auto (matches your network)** — the default. FCL decides whether to try the mirror or the official source first based on your region.
- **Official** — use the official source only.
- **Mirror** — prefer the mirror and fall back to the official source on failure.

:::tip
When a download fails, switch the download source before retrying — it is usually faster than retrying over and over.
:::

### Threads

1. Tick **Automatically Determine** to let FCL pick a value from your device's CPU core count (cores × 4, capped at 64).
2. Untick it and drag the **Threads** slider to set the value yourself, from 1 to 128.

### Mod cache

Press **Clear** on the **Mod Cache** row to drop the cached CurseForge / Modrinth query results. FCL fetches them from the network again and shows **Mod cache cleared**.

## Updating the launcher

The **Update Launcher** row has two buttons:

- **Check** — look for a new version right away. It shows **Checking for Updates** while it runs, **No update available** when there is nothing new, and **Failed to check update** if the check itself fails.
- **Notes** — show the release notes of the version you are currently running. If there is no entry for it, FCL shows **Update notes are not available for this version.**

When a new version is found, an update dialog appears with the version, date, type (**Release** or **Beta**) and description, plus four buttons:

- **Update** — download the APK for your device architecture inside the launcher and hand it to the system installer.
- **Netdisk** — open the netdisk link in a browser.
- **Ignore this version** — stop being prompted about this version.
- **Cancel** — skip the update this time.

:::note
Pressing **Check** manually also reports beta builds. The automatic check the launcher runs on its own only reports releases, and skips versions you have already ignored.
:::

:::tip
Long-pressing **Update** opens the latest GitHub release in a browser. If the in-launcher download fails, **Netdisk** is usually the more reliable route.
:::

## Permissions

The **Request** button on the **Request recording permission (for voice chat mod)** row asks for the audio recording permission, which in-game voice chat and similar features need.

If you have denied it before, FCL opens the system app details page instead, and you have to grant the microphone permission there by hand.

## Debug

The **Debug** row has a single button, **Export launcher logs**. FCL writes the launcher log it currently holds in memory to a file and shows you the full path:

- The file is named like `fcl-exported-logs-2025-01-01T12-00-00.log`
- It is saved in the `FCL` folder of your internal storage (next to `.minecraft`)
- If the export fails, FCL shows **Unable to export logs**

For the full log workflow, see [Troubleshooting and logs](/docs/troubleshooting).

## Plugins

The **Plugins** tab lists every plugin FCL recognises:

- **MioLibPatcher** is pinned at the top. It is a built-in JVM bytecode patch that fixes mod compatibility problems on Android. Its switch turns the whole patch on or off; once it is on, the gear icon on the right lets you toggle **ALC10 patch**, **Sable Rapier patch** and **ASM backdoor** individually.
- Every other row is an installed plugin app showing its package name, version and type (**Renderer**, **Driver**, **Native Library** or FFmpeg). The switch enables or disables it, the gear icon opens **Configure** (only some renderer plugins offer it), and the delete icon triggers **Uninstall** (it jumps to the system uninstall screen).
- When no plugin is installed, the page shows **No plugins detected**.

Renderer and driver plugins are separate APKs, so they have to be installed on their own. In **Global Game Settings** or in a version's settings, find the **OpenGL Implementation**, **Vulkan Driver** or **Java Version** row and tap the download icon on the right. FCL shows **You can get plugins through the following ways.**, where you can pick **Github** or **Netdisk(Recommended for users in China)**.

:::warning
**ASM backdoor** removes the ASM 5.0.4 API check and therefore affects every mod that uses ASM 5.0.4. Only turn it on when you actually need it.
:::

## Appearance

### Theme mode and colors

- **Theme Mode** — **Follow the system**, **Light Mode** or **Dark Mode**.
- **Main Theme Color** and **Secondary Theme Color** each have a light and a dark variant. Every row has three icon buttons on the right: **Reset** restores the default color, **Extract from background image** picks a color from the current background, and **Set** opens the color picker.
- **Color Opacity** — controls the opacity of theme-derived colors such as cards and pressed states. 0% is fully transparent, 100% fully opaque.

### Background

- **Light Mode Launcher Background** and **Dark Mode Launcher Background** — accept `.png`, `.jpg` and `.jpeg`, with a maximum resolution of 5120x5120.
- **Launcher Background** — use an `.mp4` video as an animated background; once set, **Video Background Volume** adjusts its loudness.
- The **Reset** icon on each row deletes that background and restores the default.

### In-game display

- **Cursor Picture** — customise the in-game mouse cursor; `.png` and `.gif` are supported.
- **Menu View Icon** — customise the in-game floating window menu icon; `.png` and `.gif` are supported.
- **Custom launcher information** — the launcher name shown inside the game.

### Interface behaviour

- **Fullscreen** — ignore the screen notch area and display in fullscreen.
- **Swap Left and Right Menus** — move the menu bar to the right and the content panel to the left, so the camera does not cover the menu in fullscreen.
- **Close Skin Model Viewing** — hide the skin model on the home page.
- **Animation Speed** — adjust the UI animation speed.
- **Allow screenshot/recording in crash activity** — the crash screen blocks screenshots and screen recording by default; turn this on to allow them.
- **Auto close** — exit the launcher automatically after the game starts. With it on, the crash screen is no longer shown.

### TouchController

- **Vibration Duration** — how long a key press vibrates, in milliseconds, from 20 to 500.
- **Disable fullscreen input** — needed on some devices when using the TouchController mod.

## FAQ

**The interface did not change after switching language?** Some languages only take full effect after restarting the launcher.

**Which download source should I pick?** Leave it on **Auto (matches your network)**. Only pin it to **Official** or **Mirror** when one of them keeps failing.

**A plugin I just installed is missing from the list?** Plugins are separate APKs. After installing one, open the **Plugins** tab once or restart the launcher so FCL picks it up.
