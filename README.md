<div align="center">

<img src="ExtSrc.png" alt="ExtSrc logo" width="128">

# ExtSrc

*Download the source code of any browser extension.*

[![Open ExtSrc](https://img.shields.io/badge/Open-extsrc.vercel.app-0070f3?style=for-the-badge&logo=vercel&logoColor=white)](https://extsrc.vercel.app) [![License](https://img.shields.io/badge/License-GPLv3-34A853?style=for-the-badge)](LICENSE)

[Download](#download-an-extension) • [Convert](#convert-a-file-to-zip) • [Technical notes](README+.md)

[![The ExtSrc page, with a box for the extension's link and a drop zone for files](UI%20Screenshot.png)](https://extsrc.vercel.app)

</div>

Paste an extension's store link and ExtSrc gives you its files as a ZIP. It can also turn a `.crx` or `.xpi` file you already have into a ZIP.

| | Store | Formats |
| :---: | --- | --- |
| <img src="svgs/chrome.svg" width="28" alt=""> | Chrome Web Store | ZIP, CRX |
| <img src="svgs/edge.svg" width="28" alt=""> | Microsoft Edge Add-ons | ZIP, CRX |
| <img src="svgs/firefox.svg" width="28" alt=""> | Firefox Add-ons | ZIP, XPI |
| <img src="svgs/opera.svg" width="28" alt=""> | Opera Add-ons | ZIP, CRX |

Thunderbird add-ons can be downloaded as XPI and then converted.

## Download an extension

1. Open [extsrc.vercel.app](https://extsrc.vercel.app).
2. Paste the extension's store link. ExtSrc selects the store for you.
3. Choose a format and click **Start Download**.

## Convert a file to ZIP

1. Drop a `.crx` or `.xpi` file on **Convert to .zip**.
2. Click **Convert and Download**.

The conversion runs in your browser, so the file isn't uploaded.

## Install as an app

ExtSrc is a web app you can install from the browser's address bar. Converting files works offline after your first visit.

## License

By Tahsin Shahriar, under the [GNU General Public License v3.0](LICENSE).
