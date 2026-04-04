
[← Back to Main README](README.md)

This document serves as the technical deep dive for ExtSrc, covering architecture, precise mechanics, and troubleshooting steps. If you want to know *how* ExtSrc works under the hood, you are in the right place.

---

## Technical Deep Dive
ExtSrc operates with a hybrid architecture. It relies intensely on modern front-end browser APIs, leaning on a lightweight Vercel serverless proxy only when absolutely necessary to bypass restrictive browser security policies on `.crx` downloads.

### Architecture
ExtSrc is functionally built on:
* **Vanilla HTML5/CSS3:** Structured for accessibility and styled with a modular architecture using advanced flexbox logic.
* **Vanilla ES6 JavaScript:** No heavy build tools locally (e.g., Webpack/Vite) or bloated frameworks (React/Vue). 
* **Progressive Web App (PWA):** Features a robust Service Worker (`sw.js`) and Web Manifest to allow native desktop installations and seamless offline caching of assets.
* **Vercel Serverless Function:** A minimal Node.js handler (`api/download.js`) intercepts requests for Chromium extensions to bypass `Access-Control-Allow-Origin` (CORS) blocks and suppress inline install triggers.
* **Blob & FileReader APIs:** Used heavily for local binary file manipulation and conversion.

### The Conversion Logic (CRX to ZIP)
A `.crx` file is not a proprietary format; it is simply a standard ZIP archive prepended with a custom Google header holding public keys and signatures. 

ExtSrc uses the `FileReader` API to read the `.crx` into an `ArrayBuffer`. It reads the 4th bite of the sequence to determine the CRX version (`v2` or `v3`), calculates the byte-length of the header based on the signature length, and simply slices the `ArrayBuffer` at the exact offset where the ZIP file begins.

```javascript
// A simplified view of the parsing logic
if (buf[4] === 2) { 
    // CRX v2 format offset calculation
    zipStartOffset = 16 + publicKeyLength + signatureLength;
} else { 
    // CRX v3 format offset calculation
    zipStartOffset = 12 + publicKeyLength;
}
return new Blob([new Uint8Array(arraybuffer, zipStartOffset)], { type: "application/zip" });
```

---

## File Structure
```text
ExtSrc/
├── api/             # Vercel Serverless Functions
│   └── download.js  # Serverless proxy to bypass CORS
├── index.html       # The application DOM and layout
├── style.css        # Glassmorphic themes and responsive logic
├── script.js        # Core logic: URL parsing, Blob manipulation, Downloads
├── manifest.json    # PWA configuration and identity
├── sw.js            # PWA Service Worker for caching
├── README.md
├── README+.md       # Technical Deep Dive (You are here)
└── svgs/            # All vector assets
    ├── ExtSrc.svg   # ExtSrc Logo
    ├── chrome.svg
    ├── edge.svg
    ├── firefox.svg
    ├── github.svg
    ├── opera.svg
    └── file-upload.svg
```

---

## Troubleshooting

### Issue: The converted ZIP is corrupted
**Cause:** The uploaded `.crx` file might be malformed, or it might be an exceptionally old v1 CRX extension.
**Fix:** Redownload the `.crx` fresh from the Chrome Web Store using ExtSrc's primary download tool, then re-upload it to the converter.

---

## FAQ

**Does ExtSrc track what extensions I download?**

Absolutely not. There is no telemetry, analytics, or database. Your request goes directly from the Vercel edge/serverless proxy layer to the official store, and the binary data streams back to you instantly. It's essentially an invisible pipe.

**Why does my browser still flag the download?**

Modern browsers are cautious about `.crx` and `.xpi` files because they can contain executable code. While the Vercel proxy avoids *automatic* blocks, your browser may still ask you to "Keep" the file as a standard security precaution.

**How does Firefox downloading work dynamically?**

Mozilla hosts Extensions on several different domains depending on the environment and standard (`addons.mozilla.org`, `addons.allizom.org`, `addons.thunderbird.net`). ExtSrc uses Regex pattern matching on your input URL to determine exactly which Mozilla endpoint to synthesize the `latest` `.xpi` fetch request against.

**Is there a limit on file size?**

The serverless function on Vercel has a standard execution payload limit. For exceptionally large extensions (>50MB), the serverless proxy fetch might timeout.
**Workaround:** For these rare cases, you can simply download the `.crx` or `.xpi` file and use the **Convert to .zip** feature. Since the conversion logic is handled entirely by your browser's `FileReader` and `ArrayBuffer` APIs, it is not subject to any server-side file size restrictions.

---

<br>
<div align="left">
  <p>Copyright © 2026 Tahsin Shahriar</p>
  <p>Licensed under the GNU GPLv3 License</p>
</div>
