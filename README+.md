# ExtSrc: The Owner's Manual (README+)

[← Back to Main README](README.md)

This document serves as the technical deep dive for ExtSrc, covering architecture, precise mechanics, and troubleshooting steps. If you want to know *how* ExtSrc works under the hood, you are in the right place.

---

## Technical Deep Dive
ExtSrc operates with a hybrid architecture. It relies intensely on modern front-end browser APIs, leaning on a lightweight Vercel serverless proxy only when absolutely necessary to bypass restrictive browser security policies on `.crx` downloads.

### Architecture
ExtSrc is functionally built on:
* **Vanilla HTML5/CSS3:** Structured for accessibility and styled with a modular architecture using advanced flexbox logic.
* **Vanilla ES6 JavaScript:** No heavy build tools locally (e.g., Webpack/Vite) or bloated frameworks (React/Vue). 
* **Vercel Serverless Function:** A minimal Node.js handler (`api/download.js`) intercepts requests for Chromium extensions to bypass `Access-Control-Allow-Origin` (CORS) blocks and suppress inline install triggers.
* **Blob & FileReader APIs:** Used heavily for local binary file manipulation and conversion.

### The Conversion Magic (CRX to ZIP)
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

## Requirements
* **Operating System:** Windows, macOS, Linux
* **Browser:** Any modern browser supporting ES6, CSS Grid/Flexbox, `Blob()`, and `FileReader()`. (Chrome 80+, Firefox 75+, Edge 80+)
* **Hosting:** Vercel (or a Node.js compliant serverless runtime for the `/api/` route)

## File Structure
```text
ExtSrc/
├── api/             # Vercel Serverless Functions
│   └── download.js  # Serverless proxy to bypass CORS
├── index.html       # The application DOM and layout
├── style.css        # Glassmorphic themes and responsive logic
├── script.js        # Core logic: URL parsing, Blob manipulation, Downloads
├── README.md        # The Storefront
├── README+.md       # The Technical Deep Dive (You are here)
└── svgs/            # All vector assets
    ├── ExtSrc.svg   # Main Application UI
    ├── chrome.svg
    ├── edge.svg
    ├── firefox.svg
    ├── github.svg
    ├── opera.svg
    └── file-upload.svg
```

---

## Troubleshooting

### Issue: "Download failed" on Firefox XPI inside Local Environment
**Cause:** When attempting to use the "Convert to ZIP" function directly via a URL download on Firefox, the browser's aggressive CORS (Cross-Origin Resource Sharing) policy may block `fetch()` requests to `addons.mozilla.org` if you are running `index.html` via `file:///`.
**Fix:** Run a local development server. If you have Python installed, simply open a terminal in the project directory and run:
`python -m http.server`
Then navigate to `http://localhost:8000`.

### Issue: The converted ZIP is corrupted
**Cause:** The uploaded `.crx` file might be malformed, or it might be an exceptionally old v1 CRX extension.
**Fix:** Redownload the `.crx` fresh from the Chrome Web Store using ExtSrc's primary download tool, then re-upload it to the converter.

---

## FAQ

**Does ExtSrc track what extensions I download?**
Absolutely not. There is no telemetry, analytics, or database. Your request goes directly from the Vercel edge/serverless proxy layer to the official store, and the binary data streams back to you instantly. It's essentially an invisible pipe.

**How does Firefox downloading work dynamically?**
Mozilla hosts Extensions on several different domains depending on the environment and standard (`addons.mozilla.org`, `addons.allizom.org`, `addons.thunderbird.net`). ExtSrc uses Regex pattern matching on your input URL to determine exactly which Mozilla endpoint to synthesize the `latest` `.xpi` fetch request against.

---

## Design Philosophy
ExtSrc was built with a relentless focus on **Premium Aesthetics** and **Responsive Flow**. 

* **Glassmorphism:** The UI relies on stacked translucent layers (`backdrop-filter: blur(12px)`) to create depth.
* **Fluid Typography & Sizing:** Extensively utilizes CSS `clamp()` to mathematically scale the logo and typography seamlessly between tiny mobile viewports and 4k ultrawide displays.
* **Organic Motion:** Background elements avoid sharp transitions, opting instead for infinite, easing "breathing" `@keyframes` to create a living, polished feel.

<br>
<div align="center">
  <p>Copyright (C) 2026 Tahsin Shahriar</p>
  <p>Licensed under the GNU GPLv3 License</p>
</div>
