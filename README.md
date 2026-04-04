<div align="center">
  <img src="svgs/ExtSrc.svg" alt="ExtSrc Logo" width="180">
  
  # ExtSrc
  
  *Extract Source Code for Any Extension.*

  [![License: GPL v3](https://img.shields.io/badge/License-GPLv3-green.svg)](https://www.gnu.org/licenses/gpl-3.0)
  [![Platform: Web](https://img.shields.io/badge/Platform-Web-blue)](#)
  [![100% Client-Side](https://img.shields.io/badge/100%25-Client--Side-orange)](#)

  [**Read the Technical Deep Dive (README+.md)**](README+.md)
</div>

---

## Overview
Browser extensions run in a privileged space, yet inspecting their source code before installing them can be unnecessarily complicated. **ExtSrc** eliminates the friction. It is a completely client-side, purely local web application that grabs the raw source code (`.zip`, `.crx`, or `.xpi`) of any extension from the Chrome, Firefox, Opera, or Edge addon stores.

No servers, no tracking, no Node.js required. Just pure, beautiful Javascript.

## Key Benefits
* **100% Client-Side:** Everything runs locally in your browser. No extension data passes through a third-party server.
* **Universal Converter:** Instantly convert `.crx` or `.xpi` files directly into `.zip` archives.
* **Multi-Store Support:** Works seamlessly with the Chrome Web Store, Firefox Add-ons, Microsoft Edge Add-ons, and Opera Add-ons.
* **Premium UI:** A meticulously crafted, responsive glassmorphic interface with breathing mesh gradients and scalable vector graphics.

---

## Basic Usage

### Downloading an Extension
1. Go to [ExtSrc](https://extsrc.vercel.app/)
2. Select your target browser (Chrome, Firefox, Opera, Edge).
3. Paste the Extension ID or the full Web Store URL into the input field.
4. Click **Start Download**. The `.crx` or `.xpi` will download directly from the official store.

### Converting to ZIP
1. Drag and drop any `.crx` or `.xpi` file into the "Convert to .zip" zone.
2. Click **Convert and Download**.
3. ExtSrc will parse the file headers, extract the raw archive, and instantly prompt a `.zip` download.

---

<div align="center">
  <p>Built with precision by <b>Tahsin Shahriar</b></p>
  <p>Copyright (C) 2026</p>
</div>