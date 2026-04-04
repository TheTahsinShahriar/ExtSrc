<div align="center">
  <img src="svgs/ExtSrc.svg" alt="ExtSrc Logo" width="200">
  
  # ExtSrc
  
  *Extract Source Code for Any Extension.*

  [![License: GPL v3](https://img.shields.io/badge/License-GPLv3-green.svg)](https://www.gnu.org/licenses/gpl-3.0)
  [![Platform: Web](https://img.shields.io/badge/Platform-Web-blue)](#)
  [![Vercel Serverless](https://img.shields.io/badge/Vercel-Serverless-black)](#)

  [**Read the Technical Deep Dive (README+.md)**](README+.md)
</div>

---

## Overview
Browser extensions run in a privileged space, yet inspecting their source code can be unnecessarily complicated. **ExtSrc** eliminates the friction. It leverages front-end interfaces and a lightweight Vercel serverless proxy to securely grab the raw source code (`.zip`, `.crx`, or `.xpi`) of any extension from the Chrome, Firefox, Opera, or Edge addon stores.

No database, no tracking, and no heavy backend state required. Just elegant Javascript and a clean API route.

## Key Benefits
* **Bypass Store Restrictions:** Utilizing a lightweight serverless handler on Vercel to bypass aggressive CORS & inline-install blocking architectures.
* **Universal Converter:** Instantly convert `.crx` or `.xpi` files directly into `.zip` archives.
* **Multi-Store Support:** Works seamlessly with the Chrome Web Store, Firefox Add-ons, Microsoft Edge Add-ons, and Opera Add-ons.
* **Progressive Web App (PWA):** Installs as a standalone application on Windows, macOS, and Linux with full offline support for local file conversion.

---

## Basic Usage

### Downloading an Extension
1. Go to [ExtSrc](https://extsrc.vercel.app/)
2. Paste the full Web Store URL into the input field. The store will be detected automatically.
3. Choose your preferred format (**ZIP**, **CRX**, or **XPI**) and click **Start Download**.
4. ExtSrc will securely fetch and serve the package directly from the official store.

### Converting to ZIP
1. Drag and drop any `.crx` or `.xpi` file into the "Convert to .zip" zone.
2. Click **Convert and Download**.
3. ExtSrc will parse the file headers, extract the raw archive, and instantly prompt a `.zip` download.

---

## Author

**Tahsin Shahriar**

---

<div align="center">

### ⭐ If you enjoy using ExtSrc, consider starring the repository!

</div>
