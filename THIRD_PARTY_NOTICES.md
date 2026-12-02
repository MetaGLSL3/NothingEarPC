# Provenance notices

**Copyright © 2026 Patrick JAILLET.** Free software under a proprietary license (EULA, see `LICENSE`).

**Nothing.** "Nothing", "Nothing Ear (2)" and the associated logo are trademarks of Nothing Technology Limited
(https://nothing.tech). This project is independent: it is not affiliated with, endorsed or sponsored by Nothing. The
photos of the earbuds and the case and the connection visuals shown in the software and in its screenshots are Nothing
visuals.

## Code and protocol

All the code of this project is written for it. The earbuds' protocol is **recorded from captures on a real Nothing
Ear (2)** (guided sessions of 2026-11-30): only commands whose request and answer were observed and read back on the
device are implemented.

Example frames from the article "Creating a Linux controller for the Nothing Ear (2)" (bharadwaj-raju.github.io) were
used to validate the frame format and the CRC.

## Images

The images shown by the software (photos of the Ear (2) and its case, waiting silhouettes, small noise-mode icons, the
logo used as the application icon) are files provided to the project's owner, reduced in size for the interface. The
earbud visuals are **Nothing visuals**, property of Nothing Technology Limited; the logo derives from Nothing's visual
identity. Public distribution requires Nothing's written permission, or their replacement.

## Brushed-metal theme resources

The PNG textures and SVG icons of the interface are **created for this project** (property of Patrick JAILLET).

## Components bundled in the executable and the portable archive

The Windows deliverables contain, besides this project's code: Python (PSF license), **Qt for Python** (PySide6 and
shiboken6, **LGPL v3** license: the Qt libraries are separate DLLs in `_internal\PySide6`, replaceable; license text in
`licenses\LGPL-3.0.txt`), pycaw and comtypes (MIT), and the PyInstaller bootloader (GPL-2.0 with an exception that allows
distributing built programs). The license texts are in the `licenses` folder of the deliverables, with a `README.txt`
that lists them. No font is bundled.

## Website (GitHub Pages)

The presentation website (`docs/index.html`) is self-contained and makes no request to third-party servers (apart from the public GitHub API call that lists the release files). The home scene shows the earbud photos (Nothing visuals, see above). It ships:

- **three.js** r160, MIT license, Copyright © 2010-2023 three.js authors (`docs/vendor/three.LICENSE.txt`).
- **Inter Tight** and **IBM Plex Mono** fonts, SIL Open Font License 1.1 (`docs/fonts/OFL-*.txt`).

## Built-in plug-ins for the other Nothing models

Besides the Ear (2), the software ships **unverified** plug-ins (Ear (1), Ear (stick), Ear (a), Ear (open), Headphone (1)), described by JSON manifests that cite their sources. No code or text was copied; only facts are used:

- **Nothing's product pages** (https://us.nothing.tech/products/ear-1, ear-stick, ear-a, ear-open, headphone-1): commercial model names and a few advertised characteristics. These pages say nothing about the protocol or the Bluetooth name.
- **A public discussion** (https://github.com/omacom/omarchy-plugin-marketplace/issues/6611): an unverified community claim that other Ear models share the Ear (2) protocol. It is the only reason the Ear (2) battery and firmware read codes are tried, read-only, on these models.
- **Bharadwaj Raju's article** (see above): frame format and CRC, described for the Ear (2).

The research found **no public, permissively licensed source giving the commands** of the other models (the sources read contain no command code, no Bluetooth name and no mode values; Gadgetbridge's documentation, under AGPLv3, was not used). These plug-ins therefore declare no write: they recognise the device and only try to read the battery and the firmware.

