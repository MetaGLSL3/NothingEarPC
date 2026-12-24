# Nothing Ear PC

**Control your Nothing Ear (2) from Windows 11 (and, experimentally, Linux and macOS)**: noise control, equalizer, gestures, battery, volume and per-app automation. A free desktop replacement for the Nothing X mobile app.

> **Independent, unofficial project**: it is not affiliated with, endorsed or sponsored by Nothing.
> "Nothing" and "Nothing Ear (2)" are trademarks of Nothing Technology Limited ([nothing.tech](https://nothing.tech)).

**Website: https://metaglsl3.github.io/Arpe/windows-utilities/nothingearpc.html**

![Home](docs/img/home.png)

| | |
|---|---|
| ![Noise](docs/img/noise.png) | ![Equalizer](docs/img/equalizer.png) |
| ![Gestures](docs/img/gestures.png) | ![Automation](docs/img/automation.png) |
| ![Info](docs/img/info.png) | ![About](docs/img/about.png) |

*Screenshots use simulated earbuds (no personal data).*

## Download

Get one of the two files from the **[Releases](../../releases/latest)** page.

| File | For whom |
|---|---|
| `NothingEarPC-…-setup-win64.exe` | **Installer**: installs into `C:\Program Files\NothingEarPC` (administrator rights), shortcuts, clean uninstall |
| `NothingEarPC-…-portable-win64.zip` | **Portable**: unzip anywhere, everything stays in its folder |
| `NothingEarPC-…-linux-x86_64.tar.gz` | **Linux (experimental)**: extract, run `./install.sh` (no root). Verified on Ubuntu 26.04, not tried with real earbuds. See the [guide](docs/GUIDE.md) |
| `NothingEarPC-…-macos-arm64.dmg` / `…-macos-x86_64.dmg` | **macOS (experimental)**: Apple Silicon / Intel disk image, drag the app to Applications, right-click > Open on first launch (not notarized). Built and tested on real Macs by CI, not tried with real earbuds. See the [guide](docs/GUIDE.md) |

Check the SHA-256 hash against `SHA256SUMS.txt` (`SHA256SUMS-linux.txt` for Linux, `SHA256SUMS-macos.txt` for macOS) (PowerShell: `Get-FileHash <file>`).

**Unsigned files.** The code is not digitally signed: Windows may show "Unknown publisher" (administrator prompt) or a SmartScreen warning. Only bypass it if you downloaded the file from this page.

## Features

- **Noise**: noise cancellation (high, medium, low, adaptive), transparency, off.
- **Equalizer**: presets and a 3-band custom curve, import / export.
- **Gestures**: action of each gesture, earbud by earbud.
- **Battery** left / right / case, Windows **volume**, **in-ear detection**, **low latency**, fit test.
- **Automation**: profiles applied according to the foreground program (only the program name is read).
- **Plug-ins** screen: built-in plug-ins for the other Nothing models, activated automatically when the device is recognised (nothing to install), with their status (verified / unverified) and sources.
- Permanent **status bar** (connection, battery, noise mode), detailed **Info** screen, **About** screen (F1).
- Notification-area icon, quick window, global keyboard shortcuts, command line and local API (Stream Deck, AutoHotkey).
- Interface in French and English.

## Good to know

- **Windows 11** is the validated platform (Linux and macOS are experimental). **Nothing Ear (2)** is the only **verified** model: it is the only one tried on real hardware. The other Nothing models (Ear (1), Ear (stick), Ear (a), Ear (open), Headphone (1)) have **built-in, unverified plug-ins**: the software recognises the device by its Bluetooth name and activates the plug-in by itself, but no public source gives their commands and none has been tried, so they only try to read the battery and the firmware and **never write**. A device no plug-in recognises stays in generic read-only mode.
- The protocol is **not documented by the manufacturer** (inferred from observation): using the software may change your earbuds' settings, at your own risk. Close Nothing X before starting the software.
- **No telemetry, nothing is sent over the Internet.** Settings and log stay on your PC.

## Documentation

- [User guide and FAQ](docs/GUIDE.md)
- [Command line and local API](docs/API.md)
- [Provenance notices and third-party components](THIRD_PARTY_NOTICES.md)

## License

**Free software under a proprietary license** (EULA), full text in [LICENSE](LICENSE): free personal or internal use; no redistribution or modification without written permission; no warranty. The source code is not distributed.

Copyright © 2026 Patrick JAILLET.
