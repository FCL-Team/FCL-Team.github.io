---
title: "Troubleshooting and logs"
sidebar_label: "Troubleshooting"
description: "How to export and share logs, where crash logs end up, and how to work through the most common failures."
---

# Troubleshooting and logs

When something goes wrong, logs are the fastest way to find the cause. This page first covers how to get hold of the logs, then how to work through a few common failures.

## Get the logs first

### Launcher log

The launcher log records what FCL itself did (downloads, installation, the launch flow). You need it whenever you want to know what the launcher was doing.

1. Open FCL and tap the gear icon at the bottom of the left sidebar.
2. Switch to the **Launcher Settings** tab.
3. Press **Export launcher logs** on the **Debug** row.
4. FCL shows the full path in a dialog. The file is named `fcl-exported-logs-<timestamp>.log` and lives in the `FCL` folder of your internal storage.

<!-- screenshot: Debug row | the "Debug" entry and the "Export launcher logs" button in launcher settings -->

If the export fails, FCL shows **Unable to export logs**. For the rest of the launcher settings, see [Launcher settings](/docs/launcher-settings).

### Game log

The complete log of the most recent game run is stored at `FCL/log/latest_game.log` in your internal storage. There are three ways to get it:

1. Long-press the home icon at the top of the left sidebar on the main screen. FCL hands the log file straight to the system share sheet.
2. Open the version management page and press **Upload Log**. FCL uploads the log and gives you a link. It shows **Log file not found** when there is no log, and **Log file is too large** above 5 MB.
3. Open the version management page and press **Browse FCL logs** to look through the `FCL/log` folder with the built-in file browser.

<!-- screenshot: version management page | the "Upload Log" and "Browse FCL logs" entries in the left column -->

### Crash screens

When the game exits unexpectedly, a crash screen opens titled **Game Crashed**, with the reminder **You should send the full crash log file instead of taking a screenshot** underneath. The page lists the complete log and has four buttons at the bottom: **Restart**, **Exit**, **Upload Log** and **Share**.

When the launcher itself crashes, a **Crash Report** screen opens with the same buttons: Restart, Exit, Upload Log and Share.

:::warning
If you turned on **Auto close** in the launcher settings, the crash screen is no longer shown after a game crash, and you have to pick the log up afterwards from `FCL/log/latest_game.log`.
:::

Screenshots and screen recording are blocked on the crash screen by default. If you really need a screenshot, turn on **Allow screenshot/recording in crash activity** in the launcher settings.

### Uploading and sharing

- **Upload Log** uploads the log to a log service and returns a link. On success FCL shows **Log upload successful**, where you can **Copy Link**, **Open Link** or **Share Link**; on failure it shows **Upload failed: `<reason>`**.
- **Share** builds a processed temporary file before handing it to the system share sheet: the JVM crash report mentioned in the log (`hs_err_pid*.log`) is appended automatically, and the token after `--accessToken` is replaced with `***`. Logs larger than 8 MB are shared untouched.

## Turning on the debug log

If the default log is not detailed enough, turn on **Output debug log** in the game settings so the game writes a more verbose log.

1. Open FCL and tap the gear icon at the bottom of the left sidebar.
2. Switch to the **Global Game Settings** tab (or open a version's settings and enable that version's own settings).
3. Find **Output debug log** in the group of check-related switches and turn it on.
4. Reproduce the problem, then export or upload the log as described above.

Remember to turn it off again afterwards, otherwise the log grows noticeably larger.

## Common failures

### The game crashes right after launching

Start with the log listed on the crash screen. FCL runs a round of checks before the game starts, and many problems are reported in a dialog before you ever get into the game:

- Mod check: when it finds mods that cannot run on Android, it lists every problem and lets you choose **Cancel** (abort the launch) or **Continue** (launch anyway). When you see such a prompt, the safest move is to delete or replace the mods it names.
- Renderer check: when it warns **The current renderer `<name>` does not support this game version. Continuing to use it may cause rendering errors or game crashes! Do you want to continue?**, choose **Cancel** and pick a renderer that supports the version.
- Native library plugin check: when it warns **The current plugin `<name>` does not support this game version. Continuing to use it may cause the game to crash! Do you want to continue?**, choose **Cancel** as well.
- Java version check: when it warns **You are using a deprecated Java version, are you sure you want to continue?**, you can choose **Auto select**, **Continue** or **Continue(disable checks)**.

### Stuck on the launch progress

The launch dialog shows six stages in order: **Parsing version**, **Scanning mods**, **Checking Java version**, **Resolving dependencies**, **Logging in** and **Waiting for the game to launch**. Whichever stage it stops on tells you where the problem is:

- **Resolving dependencies** — most likely a network or download source problem, see "Download failures" below.
- **Logging in** — an account or network problem, see "Login failures".
- **Waiting for the game to launch** — a launch argument or runtime environment problem. Export the launcher log and the game log and ask for help.

### Black screen after switching renderer

1. Go back to **Global Game Settings** (or that version's settings) and set **OpenGL Implementation** back to the renderer that used to work.
2. If this version has its own renderer override, changing the renderer in the global settings will not affect it. When you pick a renderer again, FCL warns **Version `<version>` has a per-version renderer override (currently `<renderer>`), so the renderer you just selected will NOT take effect for it.** Choose **Clear Override** so it follows the settings again.
3. Launch the game again to confirm.

<!-- TODO(verify): the exact recovery steps for a black screen after switching renderer need to be confirmed on a real device -->

### Download failures

1. Switch the download source: launcher settings → **Version List Source** and **File Download Source**, moving between **Auto (matches your network)**, **Official** and **Mirror**, then retry.
2. When the error contains **Download timeout when fetching: `<address>`** or **SSL connection failed, possibly due to DNS pollution.**, it is usually a network problem — try another network or another download source.
3. When the error contains **Failed to download `<address>`, response code: `<number>`**, share the full error message together with the log.
4. When it says **The installer process has crashed repeatedly and is temporarily blocked by the system. Wait a moment or restart the app, then try again**, wait a while or restart FCL and try again.
5. When the version list will not load, FCL shows **Unable to fetch version list. Please retry.** — again, usually a network or download source problem.

### Login failures

When login fails during launch, an **Account refresh failed** dialog appears with three buttons: **Retry**, **Skip** and **Cancel**.

- **Retry** — log in again.
- **Skip** — enter the game offline (you cannot join servers that require ownership verification).
- **Cancel** — abort this launch.

When the credential has expired, the dialog only offers **Skip** and **OK**, and says **Credential has expired, you must delete your account and re-login.**

What the common messages mean:

- **Unable to contact authentication servers, your Internet connection may be down.** — a network problem.
- **Unable to download authlib-injector. Please check your network, or try switching to a different download mirror.** — a network or download source problem, seen when signing in through a third-party authentication server.
- **There are no characters linked to this account.** / **The character has already been deleted.** — the account itself has no usable character.
- **Incorrect password or rate limited, please try again later.** — try again later.

For more on accounts, see [Account setup](/docs/account).

### Mod errors

- The pre-launch mod check names the offending mods directly; delete or update them as suggested. For managing mods, see [Mods](/docs/mods).
- If you are sure a warning can be ignored, choose **Continue** to launch anyway. You can also turn on **Do not check Mod compatibility** in the game settings to skip the whole check (not recommended as a permanent setting).

## Where to ask for help

Please read [Getting help](/community) before posting — it tells you what information to include.

- Join the [Discord server](https://discord.gg/ffhvuXTwyV) or the [QQ group](http://qm.qq.com/cgi-bin/qm/qr?_wv=1027&k=LwxydGEvBZJnn09sXOjkQo9tuuLcYwx5&authKey=seyY5pPUCIHMWS5FqVryq926T0G2GarSXetpxxV9DJxBVt%2FPcg1vxN%2F%2FXpsCowyk&noverify=0&group_code=762054349).

Include the following when you ask:

1. Your FCL version, device model and Android version.
2. The launcher log (the file produced by **Export launcher logs**).
3. The game log (`FCL/log/latest_game.log`, or the link you got from uploading it on the crash screen).
4. The troubleshooting steps you have already tried.

:::tip
Problems you can reproduce reliably are better reported as a GitHub issue. Search the existing issues first, then open a new one and attach the logs.
:::
