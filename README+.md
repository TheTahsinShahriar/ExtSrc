<div align="center">

<img src="ExtSrc.png" alt="ExtSrc logo" width="96">

# ExtSrc: technical notes

[← Back to the README](README.md)

[How it works](#how-it-works) • [Questions](#questions) • [Run your own](#run-your-own) • [Files](#files)

</div>

## How it works

ExtSrc is plain HTML, CSS and JavaScript with one serverless function. There is no build step and no database.

### Downloads

Browsers don't let a web page read files from the Chrome, Edge and Opera stores. For those, [api/download.js](api/download.js) fetches the package from the store and sends it back, as a ZIP if you asked for one.

Firefox packages come straight from Mozilla to your browser. ExtSrc recognises links from `addons.mozilla.org`, `addons.allizom.org`, `addons-dev.allizom.org` and `addons.thunderbird.net`, and asks the same site for the latest version.

If the function isn't available or fails, the page downloads the original file from the store instead.

### CRX to ZIP

A `.crx` file is a ZIP with a header in front that holds keys and signatures. ExtSrc reads the format version from byte 4, works out the header's length and keeps everything after it:

```javascript
if (buf[4] === 2) {
    zipStartOffset = 16 + publicKeyLength + signatureLength; // CRX version 2
} else {
    zipStartOffset = 12 + publicKeyLength;                   // CRX version 3
}
```

An `.xpi` file is already a ZIP, so only its name changes.

## Questions

**Does ExtSrc track what I download?**
ExtSrc has no analytics and no database. For Chrome, Edge and Opera, the extension's ID passes through the function on Vercel. The page loads its font from Google Fonts.

**Why does my browser warn me about the file?**
Browsers are careful with `.crx` and `.xpi` files because they contain code. Open your downloads and choose to keep the file.

**What if the extension is too large?**
Vercel limits how much a function can send. When a ZIP is over that limit, ExtSrc downloads the original file instead. Drop it on **Convert to .zip**, which has no such limit.

**The converted ZIP doesn't open.**
The `.crx` may be damaged. Download it again with ExtSrc and convert the new copy.

## Run your own

Deploy the repository to [Vercel](https://vercel.com). It needs no settings. If you only open `index.html` or use a plain web server, the function is missing, so downloads come straight from the store in their original format.

## Files

| File | Job |
| --- | --- |
| `index.html`, `style.css` | The page |
| `script.js` | Reads links, downloads and converts |
| `api/download.js` | Fetches packages from the Chrome, Edge and Opera stores |
| `sw.js`, `manifest.json` | Offline use and installing as an app |
| `svgs/` | Logo and store icons |

Press `/` on the page to jump to the link box.
