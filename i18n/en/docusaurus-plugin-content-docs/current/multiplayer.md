---
title: Multiplayer
sidebar_label: Multiplayer
description: How to play Minecraft remotely with friends using Terracotta multiplayer in FCL, including hosting, joining, VPN permission, invite codes and logs.
---

# Multiplayer

FCL integrates **Terracotta** multiplayer, which uses P2P and EasyTier so players on different networks can connect directly without a public IP or port forwarding. Multiplayer is off by default; read the user notice on the multiplayer page and enable it manually.

## Open the Multiplayer page

Tap the tree icon (**Multiplayer**) on the left sidebar of the main screen. The page shows the Terracotta and EasyTier versions, **Host tutorial**, **Guest tutorial**, **About EasyTier**, the **Enable multiplayer** switch and the multiplayer log entry.

:::warning Read before use
Terracotta is third-party open-source free software using P2P: once connected, players in a room connect directly and traffic is not relayed through third-party servers, so the final experience depends on the network conditions of the participants. Follow the laws and regulations of your country or region while using it.
:::

When you turn on **Enable multiplayer**, FCL first shows the user notice and only flips the switch after you confirm; on first enable it also requests notification permission.

<!-- screenshot: Multiplayer page | Terracotta and EasyTier versions, host/guest tutorial entries and the Enable multiplayer switch -->

## Host a room

1. Turn on **Enable multiplayer** on the Multiplayer page.
2. Launch an installed game version.
3. Open the in-game FCL menu, switch to the **Function** tab, find **Multiplayer menu** and tap **Open**.
4. Choose **I want to host a session**; FCL starts scanning for LAN worlds.
5. Enter a single-player world, press ESC to open the pause menu, choose **Open to LAN** and start the LAN world.
6. Grant the VPN permission when the system asks; without VPN permission multiplayer will not work.
7. After a moment the room is created and the invite code is generated and copied automatically; if not, copy it manually from the multiplayer menu.
8. Send the invite code to your friends so they can choose guest mode and enter it.

:::note Room lifetime
When the host leaves the world, the room closes automatically; guests are disconnected and cannot rejoin. Remind your guests before closing the room.
:::

<!-- screenshot: Multiplayer menu (host) | I want to host a session, LAN scan hint and the generated invite code -->

## Join a room

1. Turn on **Enable multiplayer** on the Multiplayer page and launch the game.
2. Open the **Multiplayer menu** in the in-game FCL menu.
3. Choose **I want to join a session**, enter the invite code from the host, confirm and wait patiently.
4. Grant the VPN permission when the system asks.
5. Once **Room joined** appears, go back to the game's main menu, select **Multiplayer**, refresh the list and double-click **Terracotta Lobby**.

If the lobby does not appear, the multiplayer menu offers a **backup address**; do not use it unless necessary. Joining through the backup address **does not support offline accounts**.

<!-- screenshot: Multiplayer menu (guest) | I want to join a session, invite code field and room-joined state -->

## Invite codes and compatibility

- The host generates the invite code; entering a wrong one shows **Invalid invite code**.
- Besides the current format, FCL also recognises legacy Terracotta invite codes, legacy PCL CE invite codes and **Scaffolding** invite codes.
- Terracotta can connect with HMCL, PCL CE and other launchers that support the Scaffolding protocol, and supports offline accounts (except when joining through the backup address).
- The multiplayer page and menu show the player list, roles (host, guest, you) and connection state.

The estimated success rate is derived from the NAT types of the host and guest and is for reference only. Network status messages range from **excellent network** to **poor network**; on poor networks FCL enables fallback routes, but connections may still fail.

## Connection failures and logs

Common states and messages:

- **Failed to join room: room is closed or network unstable**: make sure the host is still in the room, check your network and retry.
- **Room connection lost**: the room closed or the network fluctuated; try again.
- **Room closed: you exited the game world, room closed automatically**: the room ends when the host leaves the world and must be recreated.
- **EasyTier crashed**: joining or creating the room failed; report the issue to the developers.
- **Please grant the application VPN permission first**: allow FCL to use VPN in system settings, or accept the prompt when it appears.

The Multiplayer page offers **Export multiplayer core log** (the `terracotta.log` file) and can share the core log directly. If it says no log was found, export the log from the in-game multiplayer menu first. Include the log and reproduction steps when reporting issues.

## FAQ

**The host created a room but the guest cannot find the lobby?**

After joining, the guest must refresh the game's **Multiplayer** list and double-click **Terracotta Lobby**. If it still does not appear, make sure both sides enabled multiplayer and granted VPN permission, and try joining again.

**Can the room stay open forever?**

The room is tied to the host's game world: when the host exits the world or closes the room, guests disconnect and cannot rejoin.

**Do I need a premium account?**

No, Terracotta supports offline accounts; however, the backup address does not support offline accounts.

## Next steps

- [Accounts](/docs/account)
- [Launcher settings](/docs/launcher-settings)
- [Troubleshooting and logs](/docs/troubleshooting)
- [Controller layouts](/docs/controls)
