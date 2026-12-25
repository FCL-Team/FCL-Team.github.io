---
title: Renderers and drivers
sidebar_label: Renderers and drivers
description: How to choose the OpenGL renderer, graphics backend and Vulkan driver in FCL, install renderer or driver plugins, and set per-version renderer overrides.
---

# Renderers and drivers

The renderer translates Minecraft's OpenGL calls to the device GPU. It directly affects whether the game starts, the frame rate and shader support. FCL includes several renderers and can load extra renderers and Vulkan drivers through plugins.

## Three related options

In the render group of **Version settings** (or **Global game settings**) you will find:

| Option | Purpose |
| --- | --- |
| **Graphics backend** | Choose the game's graphics backend: `default`, `opengl` or `vulkan`. Only effective on Minecraft 26.2 and later. |
| **OpenGL implementation** | Choose the OpenGL renderer. The gear on the right opens the renderer selection dialog, where configurable renderers have their own gear for environment variables; the download icon gets renderer plugins. |
| **Vulkan driver** | Choose the Vulkan driver implementation. **Use system Vulkan driver** is off by default, so you pick built-in **Turnip** or an installed driver plugin; turn the switch on to use the device's system Vulkan driver. |

If the version has **game-specific settings** enabled, changing the renderer in global settings will not affect it. Change it in the version's own settings, or long-press **Launch** on the main screen to pick a renderer for this launch.

## Built-in OpenGL renderers

Tapping **OpenGL implementation** opens the renderer selection dialog. Each row shows the renderer name, supported Minecraft version range and source (built-in or plugin name); the current renderer is highlighted. The refresh button is in the top-right corner, with **Advanced settings** and **Cancel** at the bottom.

| Renderer | Description |
| --- | --- |
| **Krypton Wrapper (OpenGL 3.1+)** | Default renderer, supports up to Minecraft 26.2. |
| **Holy GL4ES (OpenGL 2.1)** | Classic GL4ES implementation for 1.21.4 and earlier. |
| **VGPU (OpenGL 2.1+)** | For 1.16.5 and earlier. |
| **Kopper Zink (OpenGL 4.6)** | Zink-based implementation, supports up to Minecraft 26.2. |
| **MobileGlues (OpenGL 4.0)** | Built-in MobileGlues with the widest compatibility; runs mods such as Sodium/Embeddium. |

The exact version range is shown in the selection dialog. Some renderers (such as MobileGlues) have a gear button next to the name for advanced environment variables: ANGLE backend, reported OpenGL version, shader translation cache limit, FSR1 upscaling preset and more. Leave them at defaults unless you know what you are changing.

<!-- screenshot: Renderer selection dialog | Renderer list, supported MC version range, source and current selection -->

:::caution GL4ES and Sodium
With Holy GL4ES, FCL warns before launch that mods such as Sodium/Embeddium may not work and recommends MobileGlues. Switch renderers when you see that warning instead of ignoring it.
:::

## Install renderer and driver plugins

Renderers and drivers can be installed as APK plugins:

1. Tap the download icon next to **OpenGL implementation** (or next to **Vulkan driver**) and choose GitHub or the netdisk mirror.
2. Install the downloaded APK, then open **Global settings → Plugin management**.
3. Find the new plugin in the list and enable it; plugins can be renderers, drivers or native libraries.
4. Go back to the renderer selection dialog and tap refresh to see the new renderer.

The plugin management page also has the **MioLibPatcher** switch (fixes Android compatibility issues for some mods), plus enable switches, configuration and uninstall actions for each plugin. Third-party renderer plugins can also use **Advanced settings** to enable the SFPEW OpenGL compatibility layer.

## Vulkan drivers

- **Use system Vulkan driver**: off by default. When on, the device's system Vulkan driver is used directly; it is usually faster but may have compatibility issues, and FCL warns when enabling it on some Adreno devices.
- While the switch is off, the **Vulkan driver** row lets you pick built-in **Turnip** or an installed driver plugin. Driver plugins provide driver libraries for different GPU families (Adreno, Mali or generic).
- Driver plugins are downloaded through the same download icon, which offers GitHub and netdisk mirrors.

### Vulkan support check

**Check Vulkan** in version settings tests whether the device meets the Vulkan backend requirements for Minecraft 26.2 and later, showing the Vulkan version, driver, per-version-range support, extensions and features.

When launching a version with a Vulkan backend, FCL warns if the device does not fully meet the requirements. You can then switch **Graphics backend** to OpenGL in version settings and launch with the built-in MobileGlues renderer. **Disable Vulkan compatibility check** skips the check and warnings at launch, but do not force Vulkan when the device really does not support it.

## Per-version renderer overrides

To pin different renderers to different versions:

1. Tap the version card on the main screen to open the version list.
2. Tap the **Renderer override** entry on the version list page.
3. In the dialog, pick a renderer for each version or keep **Follow settings** (no override; uses the renderer from global/version settings).

A version with an override always uses the override. If you later change the renderer in global or version settings and it conflicts with an override, FCL explains that the version has its own override and offers **Update override**, **Clear override** or **Keep override**.

Long-pressing **Launch** on the main screen also lets you pick a renderer before launching the current version.

<!-- screenshot: Renderer override dialog | Version list with a Follow settings / renderer dropdown per version -->

## FAQ

**The game shows a black screen or crashes after switching renderer?**

Switch back to the default Krypton Wrapper or MobileGlues and make sure the renderer supports the current Minecraft version; check for conflicting renderer or driver plugins. FCL warns before launch about unsupported renderers; do not ignore the warning.

**Shaders do not work?**

Shaders need a renderer that supports them (VirGL, Zink or MobileGlues). Make sure the version uses a supported renderer, then check that the shader pack is enabled. See [Resource packs, shaders and worlds](/docs/resource-packs).

**A new renderer does not appear after installing a plugin?**

Make sure the plugin is enabled in **Plugin management**, then tap refresh in the renderer selection dialog. If it still does not show up, check that the plugin is compatible with this launcher version and Android architecture.

## Next steps

- [Resource packs, shaders and worlds](/docs/resource-packs)
- [Version settings](/docs/version-settings)
- [Launcher settings](/docs/launcher-settings)
- [Troubleshooting and logs](/docs/troubleshooting)
