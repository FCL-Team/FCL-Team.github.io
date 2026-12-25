---
title: Mouse, gamepad and gyroscope
sidebar_label: Mouse, gamepad and gyroscope
description: How to adjust the virtual mouse, external mouse, gamepad mapping and SDL direct mode, and enable gyroscope view control from the in-game FCL menu.
---

# Mouse, gamepad and gyroscope

Input options for the running game live in the in-game FCL menu. Tap the floating menu key over the game to open it; if the menu key is hidden, press the volume key. The right panel has the tabs **Function**, **Gesture**, **Mouse**, **Gamepad**, **Gyroscope** and **Debug**.

<!-- screenshot: In-game FCL menu | Floating menu key and the Mouse / Gamepad / Gyroscope tabs on the right -->

## Mouse

The **Mouse** tab controls how touch input simulates a mouse:

| Option | Description |
| --- | --- |
| **Mouse mode** | **Click**: the pointer jumps to wherever you touch, good for menus and inventories; **Slide**: drag to move the pointer relatively, good for precise movement. |
| **Mouse sensitivity** | Pointer sensitivity while the game captures the pointer (view control). |
| **Mouse sensitivity (cursor visible)** | Movement speed while the pointer is visible for interface interaction. |
| **Cursor size** | Size of the on-screen mouse pointer. |
| **Cursor offset X / Y** | Corrects the offset between the pointer and the touch position. |
| **Physical mouse mode** | Use an external physical mouse directly; touchpad mouse emulation is then handled by the physical mouse. |
| **Capture pointer key** | Physical key that toggles pointer capture/release, optionally combined with a modifier (None, Shift, Ctrl, Alt). |
| **IME toggle key** | Physical key that shows or hides the keyboard, also with an optional modifier. |

You can customise the pointer image under **Launcher settings → Appearance → Mouse image**.

:::tip View and pointer
While the game captures the pointer, touching empty screen space turns the view; while the pointer is visible, touch moves the pointer and clicks. Mouse mode only affects the pointer-visible behaviour.
:::

## Gamepad

After connecting a gamepad to the device, use the **Gamepad** tab:

- **Gamepad control**: master switch; turn it off to ignore gamepad input.
- **Gamepad input mode**:
  - **Mapped (controller layout)**: maps buttons and sticks to virtual keyboard and mouse, good for old versions or games without native gamepad support.
  - **SDL direct**: passes gamepad input straight to SDL/GLFW, supporting native gamepad input in Minecraft 26.3 and later.
- **Reset mapping**: restore the default gamepad button mapping.
- **Button binding**: open the gamepad mapping dialog and tap any entry to bind keycodes for A/B/X/Y, Start/Select, shoulder buttons, triggers, stick clicks and the D-pad.
- **Dead zone**: adjust the stick dead zone to avoid drift moving the view or character.

The first time gamepad input is detected, FCL asks whether to use **Mapped** or **SDL direct**; you can change it on this tab at any time.

<!-- screenshot: Gamepad tab | Gamepad control switch, input mode, button binding and dead zone slider -->

## Gyroscope

On the **Gyroscope** tab:

- **Gyroscope**: enable or disable view control with the gyroscope.
- **Invert X / Invert Y**: flip the horizontal or vertical turning direction.
- **Gyroscope horizontal / vertical sensitivity**: adjust how fast the gyroscope turns the view.

The gyroscope only works while the game captures the pointer and is turning the view; it converts the device's angular velocity into view deltas and filters out small jitter. Devices without a gyroscope sensor see no effect.

## FAQ

**The pointer jumps around when I touch the screen?**

Check **Mouse mode** and **Mouse sensitivity**; with an external mouse, turn on **Physical mouse mode**. You can also adjust **Cursor offset X / Y** to correct positional drift.

**The gamepad does nothing?**

Make sure **Gamepad control** is on and that the input mode matches the game. In mapped mode, also check that buttons are bound under **Button binding**. Some gamepads need to be paired in the system Bluetooth settings first.

**The gyroscope does not turn the view?**

Make sure the device has a gyroscope sensor and the game is capturing the pointer and turning the view; the gyroscope does not control the view while the pointer is visible (for example with the inventory open). Increase sensitivity or check the invert options.

## Next steps

- [Controller layouts](/docs/controls)
- [Version settings](/docs/version-settings)
- [Launcher settings](/docs/launcher-settings)
- [Troubleshooting and logs](/docs/troubleshooting)
