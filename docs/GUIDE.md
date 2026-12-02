# Nothing Ear PC: user guide

**Unofficial project, not affiliated with Nothing Technology Limited.** "Nothing" and "Ear" belong to their owners. This software replaces the mobile app for the essential earbud settings, from Windows 11. It has been validated on a **Nothing Ear (2)**; other models are not supported.

## Install

Two ways, your choice (files on the [Releases page](https://github.com/MetaGLSL3/NothingEarPC/releases)):

| | Installer `…-setup-win64.exe` | Archive `…-portable-win64.zip` |
|---|---|---|
| Administrator rights | **yes** (UAC prompt) | no |
| Where | `C:\Program Files\NothingEarPC` (for all users) | any folder, USB stick possible |
| Settings | `%APPDATA%\NothingEarPC` | `data` folder next to the program |
| Uninstall | Windows "Installed apps" | delete the folder |

**Windows SmartScreen warning.** The files are not digitally signed (a project choice): the installer's administrator prompt shows "Unknown publisher", and Windows may show "Windows protected your PC". Choose "More info" then "Run anyway" **only if you downloaded the file from the project's official page**. Check the hash: in PowerShell, `Get-FileHash <file> -Algorithm SHA256` must give the value listed in `SHA256SUMS.txt`.

## First start

1. Pair the earbuds with Windows (Settings → Bluetooth) and **take them out of the case**.
2. **Close Nothing X** or any other app that controls the earbuds: only one at a time can hold them.
3. Start Nothing Ear PC, **Home** screen: pick the device, "Connect". Battery, mode and firmware appear.

In **Settings** you can enable "Automatic connection": the software reconnects to the last device by itself.

## Which earbuds?

The **Nothing Ear (2)** is the only **verified** model: tried on real hardware, it has every feature.

For the other Nothing models (Ear (1), Ear (stick), Ear (a), Ear (open), Headphone (1)) the software ships **unverified plug-ins**: it recognises the device by its Bluetooth name and activates its plug-in by itself, with nothing to install. These plug-ins have **never been tried on a real device** and only **read the battery and the firmware** (no writes); the Home screen shows an "unverified device" banner. A device that no plug-in recognises stays in generic read-only mode.

## The screens

- **Home**: connection state, left / right / case battery, active mode.
- **Noise**: noise cancellation (high, medium, low, adaptive), transparency, off.
- **Volume**: Windows volume of the headset, mute, device choice.
- **Equalizer**: presets and a 3-band custom curve (bass, mid, treble, ±6 dB). Profile import / export.
- **Gestures**: action of each gesture, earbud by earbud, on the earbud photos (the touch area of the selected earbud is outlined).
- **Automation**: profiles (noise, low latency, equalizer) applied according to the foreground program, then back to the previous state. E.g. "Gaming" = low latency while your game is active. Only the **program name** is read, never the window title.
- **Settings**: in-ear detection, low latency, fit test, and the software's own settings (notifications, safe mode, read-only, language, quick-window shortcut).
- **Advanced**: low-battery threshold, global shortcuts (noise, volume, mute), local API.
- **Info**: photo, model, connection and support state, firmware, Bluetooth address, channel, version, supported features. "Copy the information" prepares a summary for a problem report.
- **Console**: raw frames, hexadecimal sending, export (diagnostics).
- **Plug-ins** (Ctrl+Shift+P): the built-in plug-ins and their status (verified / unverified), the sources of each, the plug-in active for the connected device and why it was chosen, the per-device **experimental mode** (off by default) and the option to force another plug-in. No plug-in is loaded by hand.
- **About** (F1): version, copyright (© 2026 Patrick JAILLET), license, Nothing notice and link to [nothing.tech](https://nothing.tech), credits, technical information to copy for a problem report.

The **status bar** at the bottom of the window always shows the connection, the model, the battery, the active noise mode and the version.

Shortcuts: Ctrl+1 to Ctrl+9 then Ctrl+0 open the screens (Ctrl+Shift+P: Plug-ins, F1: About), **Ctrl+Alt+E** opens the quick window (configurable). The notification-area icon gives a quick menu; closing the window minimizes it there, "Quit" closes the software.

## Command line and API

`nothing-ear.exe anc off`, `nothing-ear.exe --json battery`… and a local API for Stream Deck or AutoHotkey: see [API.md](API.md).

## Privacy

- **No telemetry, nothing is sent over the Internet.** Everything stays on your PC.
- Settings, log (`nothing_ear.log`) and the API token are in `%APPDATA%\NothingEarPC` (or the `data` folder in portable mode). Delete that folder to erase everything.
- The local API is **off by default**, only listens on 127.0.0.1 and requires a secret token.
- The log may contain raw frames and the Bluetooth address; review it before sharing.

## FAQ and troubleshooting

**"Earbuds unreachable" / connection fails.** Take the earbuds out of the case (an open lid is not always enough), check they are connected to Windows (Settings → Bluetooth → "Connected"), close Nothing X. The software retries by itself.

**"Connection refused" or "Channel busy".** Another application holds the earbuds (Nothing X, another PC…). Close it. After reopening the case, a few seconds are sometimes needed.

**The fit test says "not measurable".** Wear the earbuds in your ears and stay still during the test.

**In-ear detection is slow.** That is the earbuds' behavior: the position is reported about 8 seconds after insertion.

**My model is not an Ear (2).** Its plug-in is built in but unverified (or, if it is not recognised, the generic profile applies): the software only reads the battery and firmware and never writes. The "experimental mode" of the Plug-ins screen only allows the writes a plug-in declares, and the shipped plug-ins declare none. "Safe mode" (Settings) only allows already-confirmed writes on an Ear (2); "Read-only" only reads.

**I have one of these other models: how do I report a test?** Open an issue on [GitHub](https://github.com/MetaGLSL3/NothingEarPC/issues) with: the model, the exact Bluetooth name your system shows, the firmware version, the output of `nothing-ear plugins` and the result of `nothing-ear battery` and `nothing-ear firmware`. A plug-in only goes from "unverified" to "verified" on such a report from a user who owns the device.

**A command messed up a setting.** Everything can be restored with Nothing X, or from the matching screen of this software.

**The volume does not change.** The volume acts on the headset's Windows audio output: connect it as an audio headset (not only for settings) and pick it on the Volume screen.

**The global shortcut does not work.** The combination may already be taken by another application (message shown in Advanced). Use Ctrl, Alt or Win with a key.

**Uninstall.** Installer: Settings → Apps → "Nothing Ear PC (unofficial)". Portable: delete the folder. Settings are kept in `%APPDATA%\NothingEarPC` until you delete them.

**License.** Free software under a proprietary license: agreement (EULA) in the `LICENSE` file, to be accepted at installation; third-party components: `THIRD_PARTY_NOTICES.md` and the `licenses` folder. Qt for Python is used under LGPL v3: the Qt DLLs are in `_internal\PySide6` and can be replaced.

## Linux (experimental)

The Linux build was verified on Ubuntu 26.04 (tests, package, install, volume) but **not with real earbuds**: the protocol is the same as on Windows, but real Linux Bluetooth and the tray have not been tried.

1. Pair the earbuds with the system (`bluetoothctl pair <address>`, then `connect <address>`), take them out of the case, close Nothing X.
2. Archive `NothingEarPC-<version>-linux-x86_64.tar.gz`: extract, run `./install.sh` (per user, no root), then start "Nothing Ear PC" from the menu, or run `nothing-ear-pc`. Uninstall with `./uninstall.sh`.
3. Requirements: BlueZ (`bluetoothctl`), `pactl` (`pulseaudio-utils`, PulseAudio or PipeWire) for the Volume screen, `xprop` (`x11-utils`) for per-program automation (X11 only, nothing on pure Wayland), a notification area (AppIndicator extension on GNOME).
4. Differences: no global keyboard shortcut; settings in `~/.config/NothingEarPC`; the command line is `nothing-ear`.

## macOS (experimental)

The macOS build is built and tested by continuous integration on real Macs (Apple Silicon and Intel), including a smoke test of the real Bluetooth API, but has **never been tried with real earbuds**.

1. Pair the earbuds (System Settings > Bluetooth), take them out of the case, close Nothing X.
2. Disk image `NothingEarPC-<version>-macos-<arm64|x86_64>.dmg`: drag `NothingEarPC.app` to Applications. First launch: right-click > Open (the app is not notarized by Apple), then allow Bluetooth access.
3. Differences: volume acts on the default audio output (no device choice); no global keyboard shortcut; settings in `~/Library/Application Support/NothingEarPC`; command line: `NothingEarPC.app/Contents/MacOS/nothing-ear`.
