let isInvalid = false;

// Dynamic Tab Title
const originalTitle = "Extension Source Code Downloader";
const isPWA = window.matchMedia('(display-mode: standalone)').matches;

window.addEventListener("focus", () => document.title = originalTitle);
window.addEventListener("blur", () => {
    // Keep full title for PWA window, only shrink for browser tabs
    if (!isPWA) document.title = "ExtSrc";
});

const inputField = document.getElementById('extensionInput');
const downloadButton = document.getElementById('downloadButton');

function getThemeColor(variableName, fallback) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(variableName).trim();
    return value || fallback;
}

// --- Toast Notification System ---
function showToast(message, type = 'error', duration = 4000) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, duration);
}

// --- Button Loading State ---
function setButtonLoading(button, loading) {
    const spinner = button.querySelector('.btn-spinner');
    if (loading) {
        button.classList.add('loading');
        if (spinner) spinner.hidden = false;
    } else {
        button.classList.remove('loading');
        if (spinner) spinner.hidden = true;
    }
}

// Handle form submission to download the extension
document.getElementById('extensionForm').addEventListener('submit', function (event) {
    event.preventDefault();
    downloadExtension();
});

// Update download options and focus on the input when browser selection changes
document.querySelectorAll('.browser-input').forEach(input => {
    input.addEventListener('change', function () {
        updateDownloadOptions();
        inputField.focus();
    });
});

// Keyboard shortcut '/' to focus on the input
document.addEventListener('keydown', function (event) {
    if (event.key === '/' && event.target.tagName !== 'INPUT') {
        event.preventDefault();
        inputField.focus();
    }
});

// Update download options based on the selected browser
function updateDownloadOptions() {
    const browser = document.querySelector('input[name="browser"]:checked').value;
    const downloadType = document.getElementById('downloadType');

    const options = {
        chrome: ['zip', 'crx'],
        edge: ['zip', 'crx'],
        firefox: ['zip', 'xpi'],
        opera: ['zip', 'crx']
    };

    downloadType.innerHTML = "";
    options[browser].forEach(format => {
        const option = document.createElement("option");
        option.value = format;
        option.textContent = `Download as .${format}`;
        downloadType.appendChild(option);
    });
}
updateDownloadOptions();

// Detect browser from input URL and reset invalid state
// (Moved into the new input event listener above)

function detectBrowserFromUrl(input) {
    const urlPatterns = {
        chrome: [
            /chrome\.google\.com\/webstore\/detail\//,
            /chromewebstore\.google\.com\/detail\//
        ],
        edge: [/microsoftedge\.microsoft\.com\/addons\/detail\//],
        firefox: [
            /addons\.mozilla\.org\/.*addon\//,
            /addons\.allizom\.org\/.*addon\//,
            /addons-dev\.allizom\.org\/.*addon\//,
            /addons\.thunderbird\.net\/.*addon\//
        ],
        opera: [/addons\.opera\.com\/.*extensions\/details\//]
    };

    for (const [browser, patterns] of Object.entries(urlPatterns)) {
        if (patterns.some(pattern => pattern.test(input))) {
            document.getElementById(browser).checked = true;
            updateDownloadOptions();
            break;
        }
    }
}

// Handle button click with preload fallback logic
downloadButton.addEventListener('click', function (event) {
    event.preventDefault(); // Stop native navigation

    const browser = document.querySelector('input[name="browser"]:checked').value;
    const downloadType = document.getElementById('downloadType').value;
    const input = inputField.value.trim();
    const extensionId = extractExtensionId(input, browser);
    const downloadUrl = getDownloadUrl(browser, extensionId);

    if (!input || !extensionId) {
        inputField.style.borderColor = getThemeColor('--input-error-color', '#b44dff');
        showToast("Please enter a valid Extension URL.");
        isInvalid = true;
        return;
    }

    if (downloadType === "zip" && browser === "firefox") {
        convertXpiToZip(downloadUrl, extensionId);
        return;
    }

    // Attempt to preload the file into memory to enforce lowercase filename and avoid browser warnings
    const expectedFilename = `${extensionId.toLowerCase()}.${downloadType.toLowerCase()}`;
    setButtonLoading(downloadButton, true);

    // Route through the local Vercel proxy to bypass CORS for Chromium browsers
    let fetchUrl = downloadUrl;
    if (browser === "chrome" || browser === "edge" || browser === "opera") {
        fetchUrl = `/api/download?id=${extensionId}&browser=${browser}&format=${downloadType}`;
    }

    fetch(fetchUrl)
        .then(response => {
            if (response.status === 404 && fetchUrl.includes('/api/download')) {
                throw new Error("MISSING_API");
            }
            if (response.status >= 500) {
                throw new Error("SERVER_LIMIT");
            }
            if (!response.ok) throw new Error("Fetch failed");
            return response.blob();
        })
        .then(blob => {
            downloadBlob(blob, expectedFilename);
            if (downloadType === "crx") {
                showToast("If Chrome says 'Blocked • Unknown source', open downloads and select 'Download suspicious file' to keep it.", "success", 8000);
            } else {
                showToast("Download complete!", "success", 3000);
            }
            setButtonLoading(downloadButton, false);
        })
        .catch(err => {
            if (err.message === "MISSING_API") {
                console.warn("Vercel Serverless API missing. Falling back to direct store download.");
                showToast("Serverless Proxy missing. Deploy to Vercel for perfect downloads. Falling back to direct download - you may need to 'Keep' the file manually.", "error", 8000);
            } else if (err.message === "SERVER_LIMIT" && downloadType === "zip") {
                console.warn("Extension exceeds Vercel payload limits. Falling back to raw CRX.");
                showToast("Extension too large for auto-zip! Downloading raw format instead—please drag and drop it into the converter.", "error", 10000);
            } else {
                console.warn("Preload failed (likely CORS or limits), falling back to iframe:", err);
            }
            
            // Fallback: iframe download utilizing original direct store URL
            const iframe = document.createElement("iframe");
            iframe.style.display = "none";
            iframe.src = downloadUrl; // Original URL, not the Vercel fetch URL
            document.body.appendChild(iframe);
            
            setTimeout(() => {
                if (document.body.contains(iframe)) {
                    document.body.removeChild(iframe);
                }
            }, 10000);

            if (err.message !== "MISSING_API" && err.message !== "SERVER_LIMIT") {
                if (downloadType === "crx") {
                    showToast("If Chrome says 'Blocked • Unknown source', open downloads and select 'Download suspicious file' to keep it.", "success", 8000);
                } else {
                    showToast("Downloading... Note: Server enforced the original filename.", "success", 6000);
                }
            }
            setButtonLoading(downloadButton, false);
        });
});

// Detection and cleanup
inputField.addEventListener("input", function () {
    const value = this.value.trim();
    detectBrowserFromUrl(value);
    
    if (isInvalid) {
        inputField.style.borderColor = '';
        isInvalid = false;
    }
});

document.querySelectorAll('.browser-input').forEach(input => {
    input.addEventListener('change', updateDownloadOptions);
});

// Extract extension ID from the URL based on the browser type
function extractExtensionId(input, browser) {
    const patterns = {
        chrome: /([a-z]{32})/,
        edge: /([a-z]{32})/,
        firefox: /addons(?:-dev)?\.(?:mozilla\.org|allizom\.org|thunderbird\.net)\/[^\/]+\/(?:firefox|thunderbird)\/addon\/([^\/?]+)/,
        opera: /(?:addons.opera.com\/.*?\/extensions\/details\/)([a-zA-Z0-9_-]+)(?=\/|$)/
    };

    const match = patterns[browser]?.exec(input);
    return match ? match[1].toLowerCase() : null;
}

// Get the base download URL for each browser
function getDownloadUrl(browser, extensionId) {
    const baseUrls = {
        chrome: `https://clients2.google.com/service/update2/crx?response=redirect&os=win&arch=x86-64&os_arch=x86-64&nacl_arch=x86-64&prod=chromiumcrx&prodchannel=unknown&prodversion=2147483647&acceptformat=crx2,crx3&x=id%3D${extensionId}%26uc`,
        edge: `https://edge.microsoft.com/extensionwebstorebase/v1/crx?response=redirect&x=id%3D${extensionId}%26installsource%3Dondemand%26uc`,
        opera: `https://addons.opera.com/extensions/download/${extensionId}`
    };

    const inputUrl = inputField.value.trim();
    if (browser === "firefox") {
        if (inputUrl.includes("addons.allizom.org")) {
            return `https://addons.allizom.org/firefox/downloads/latest/${extensionId}/platform:5/${extensionId}.xpi`;
        }
        if (inputUrl.includes("addons-dev.allizom.org")) {
            return `https://addons-dev.allizom.org/firefox/downloads/latest/${extensionId}/platform:5/${extensionId}.xpi`;
        }
        if (inputUrl.includes("addons.thunderbird.net")) {
            return `https://addons.thunderbird.net/firefox/downloads/latest/${extensionId}/platform:5/${extensionId}.xpi`;
        }
        else {
            return `https://addons.mozilla.org/firefox/downloads/latest/${extensionId}/platform:5/${extensionId}.xpi`;
        }
    }

    return baseUrls[browser];
}

// XPI to ZIP
function convertXpiToZip(url, extensionId) {
    if (url.includes("addons.thunderbird.net")) {
        showToast("Please download the XPI file first, then upload it here to convert it into a ZIP.", "error", 5000);
        return;
    }

    const downloadBtn = document.getElementById('downloadButton');
    setButtonLoading(downloadBtn, true);

    fetch(url)
        .then(response => response.arrayBuffer())
        .then(arrayBuffer => {
            const blob = new Blob([arrayBuffer], { type: "application/zip" });
            downloadBlob(blob, extensionId.toLowerCase() + ".zip");
            showToast("ZIP file ready!", "success", 3000);
        })
        .catch((error) => {
            console.error("Error converting XPI to ZIP:", error);
            showToast("Download failed. Please ensure the Extension ID/URL and browser are correct.");
        })
        .finally(() => {
            setButtonLoading(downloadBtn, false);
        });
}

// Handle file uploads for CRX/XPI conversion
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const dropText = document.getElementById("dropText");
const convertButton = document.getElementById("convertButton");

// Initially disable the convert button
convertButton.disabled = true;

// Click to open file selection
dropZone.addEventListener("click", () => fileInput.click());

// Keyboard support for drop zone
dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        fileInput.click();
    }
});

// Handle file selection
fileInput.addEventListener("change", handleFileSelect);
dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.style.background = "rgba(255, 255, 255, 0.2)";
});
dropZone.addEventListener("dragleave", () => {
    dropZone.style.background = "transparent";
});
dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    fileInput.files = event.dataTransfer.files;
    handleFileSelect();
});

function handleFileSelect() {
    if (fileInput.files.length > 0) {
        const file = fileInput.files[0];
        dropText.textContent = `Selected: ${file.name}`;
        convertButton.disabled = false;
    } else {
        dropText.textContent = "Drop your .crx or .xpi file here or click to browse";
        convertButton.disabled = true;
    }
}

// Handle Convert Button Click
convertButton.addEventListener("click", function () {
    if (fileInput.files.length === 0) return;

    const file = fileInput.files[0];
    setButtonLoading(convertButton, true);
    convertFileToZip(file);
});

// Convert CRX/XPI to ZIP
function convertFileToZip(file) {
    const reader = new FileReader();
    reader.onload = function (event) {
        const arrayBuffer = event.target.result;
        let zipBlob;

        if (file.name.endsWith(".crx")) {
            zipBlob = arrayBufferToBlob(arrayBuffer);
        } else {
            zipBlob = new Blob([arrayBuffer], { type: "application/zip" });
        }

        const fileNameBase = file.name.replace(/\.[^.]+$/, "");
        downloadBlob(zipBlob, fileNameBase.toLowerCase() + ".zip");
        showToast("Converted successfully!", "success", 3000);
        setButtonLoading(convertButton, false);
    };
    reader.onerror = function () {
        showToast("Failed to read the file. Please try again.");
        setButtonLoading(convertButton, false);
    };
    reader.readAsArrayBuffer(file);
}

// Convert CRX to ZIP (Strips CRX Header)
function arrayBufferToBlob(arraybuffer) {
    const buf = new Uint8Array(arraybuffer);
    let zipStartOffset;

    if (buf[4] === 2) { // CRX v2 format
        const publicKeyLength = (buf[8] + (buf[9] << 8) + (buf[10] << 16) + (buf[11] << 24)) >>> 0;
        const signatureLength = (buf[12] + (buf[13] << 8) + (buf[14] << 16) + (buf[15] << 24)) >>> 0;
        zipStartOffset = 16 + publicKeyLength + signatureLength;
    } else { // CRX v3 format
        const publicKeyLength = (buf[8] + (buf[9] << 8) + (buf[10] << 16) + (buf[11] << 24)) >>> 0;
        zipStartOffset = 12 + publicKeyLength;
    }

    return new Blob([new Uint8Array(arraybuffer, zipStartOffset)], { type: "application/zip" });
}

// Download a Blob as a file (with proper cleanup)
function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();

    // Prevent memory leak
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Ensure the dropdown starts correctly
updateDownloadOptions();

// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(error => {
            console.log('ServiceWorker registration failed: ', error);
        });
    });
}
