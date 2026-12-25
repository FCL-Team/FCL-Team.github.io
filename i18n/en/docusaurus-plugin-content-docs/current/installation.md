---
title: Installation and first launch
sidebar_label: Installation
description: Where to get the FCL APK, how to install it, and which permission and setup steps appear the first time you open it.
---

# Installation and first launch

FCL is distributed as an APK and is not listed in app stores. This page explains where to get the installer, how to install it, and what happens the first time you open FCL.

## Requirements

- Android 8.0 (API 26) or later.
- A 64-bit ARM device is recommended; almost all modern phones and tablets fall into this category.
- Enough free storage: the APK itself is small, but the first launch also unpacks the runtime, and every game version you install later takes additional space.

## Getting the APK

1. Open the [download page](/download).
2. In **Device / architecture**, pick the package that matches your device. The page preselects one based on your device; if you are not sure, choose **Universal · all architectures**.
3. In **Download source**, choose **GitHub (official)** (faster outside mainland China) or **Netdisk mirror (Quark)** (faster inside mainland China).
4. Click **Download now** in the download files list.

<!-- screenshot: download page | the "Device / architecture" and "Download source" dropdowns, plus the download files list below them -->

| Architecture | Devices |
| --- | --- |
| `arm64-v8a` | Almost all modern phones and tablets, recommended |
| `all` | Universal build containing every architecture; use it when you are not sure which one to pick |
| `armeabi-v7a` | Older 32-bit devices |
| `x86_64`, `x86` | Emulators, cloud phones and PC environments |

Previous releases and changelogs are kept on [GitHub Releases](https://github.com/FCL-Team/FoldCraftLauncher/releases).

:::caution Download only from official channels
Use only the [download page](/download) (which links straight to GitHub Releases) and the official Quark netdisk mirror. A third-party site cannot keep the download safe even if the file itself is identical.
:::

## Installing the APK

1. When the download finishes, open the APK file in your browser or file manager.
2. If the system blocks installation from unknown sources, allow that app to "install unknown apps", then come back.
3. Wait for the installation to finish and open FCL.

## What happens on first launch

The first time you open FCL, the following steps appear one after another.

### 1. User Agreement and Privacy Policy

The launch page shows the **User Agreement** and the **Privacy Policy** on the left, and an explanation plus two buttons on the right. Click **Agree and Continue** to proceed; clicking **Disagree and Exit** closes the app immediately.

FCL does not request any permission before you agree. When the documents are updated, this page appears again on the next launch.

<!-- screenshot: agreement page | the "User Agreement" and "Privacy Policy" tabs on the left, the "Agree and Continue" and "Disagree and Exit" buttons on the right -->

### 2. Storage permission notice

FCL first shows a notice explaining that it needs storage permission to manage and read game files. Click **OK** to continue.

### 3. Granting storage permission

- **Android 11 and later**: FCL opens the system "All files access" page. Find Fold Craft Launcher, turn the switch on, then return to the app.
- **Android 10 and earlier**: The system shows a storage permission request; choose Allow.

If the permission is not granted, FCL reports that there is no storage permission and asks again. If you previously chose never to allow it, you have to grant storage permission to Fold Craft Launcher manually in the system settings.

### 4. Installing or updating the runtime

On first launch FCL prepares the runtime needed to run the game. The page is titled **Install or update app runtime** and lists LWJGL, Caciocavallo, Caciocavallo 17, JRE 8, JRE 17, JRE 21, JRE 25 and JNA.

Click **Install / Update** to start; once every component is done, FCL enters the main screen automatically.

<!-- screenshot: runtime installation page | the status icons of each runtime component and the "Install / Update" button -->

:::note A wrong architecture fails here
If the installed APK is missing the runtime files for your device architecture, clicking **Install / Update** reports that the files for that architecture are missing. Go back to the [download page](/download) and get the package for your architecture or the universal build.
:::

### 5. Entering the main screen

After you reach the main screen, Android 13 and later asks whether FCL may post notifications — FCL needs the notification permission so that games install and start normally. FCL then shows a short interface guide covering the account, the version card, the launch button and the left menu.

## Permissions at a glance

| Permission | When it is requested | Purpose |
| --- | --- | --- |
| Storage permission (all files access on Android 11 and later) | First launch | Manage and read game files |
| Notification permission | Android 13 and later, when the main screen appears | Keep game installation and startup working |
| Microphone permission | When you tap **Request recording permission (for voice chat mod)** in **Launcher Settings** | In-game voice chat |

## Common installation failures

<!-- TODO(verify): the three failures below come from the Android installer itself and have no matching text in the FCL sources; the exact system wording and trigger conditions need to be confirmed on a real device. -->

- **The package fails to parse**: the APK was not downloaded completely, or it is not compatible with the device. Download it again from the [download page](/download).
- **The app is not installed, or it conflicts with an existing version**: the signatures of the old and new packages differ, so you have to uninstall the old version first. Uninstalling removes accounts, settings and the installed runtime; game files under `/FCL/.minecraft` are kept, but versions that use the **Private Directory** are deleted together with the app data.
- **There is not enough storage**: free up space and retry. The first launch unpacks the runtime, and every game version you install later needs space as well.

## FAQ

**Do I have to uninstall the old version before updating FCL?**

No. Install the new APK over the existing one. Only when the system reports a signature conflict do you need to uninstall and install again.

**Will I see the User Agreement again?**

Only when the documents are updated. You can re-read the **User Agreement** and the **Privacy Policy** at any time on the **About** page in **Setting**, and you can withdraw your consent there as well.

**Does FCL update itself?**

No. The launcher checks for a new version and tells you about it; whether to download and install it is your decision.

## Next steps

- [Set up an account](/docs/account)
- [Download game versions](/docs/download-game)
- [Introduction to FCL](/docs/intro)
