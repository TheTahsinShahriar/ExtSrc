const CACHE_NAME = 'extsrc-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/svgs/ExtSrc.svg',
  '/svgs/chrome.svg',
  '/svgs/edge.svg',
  '/svgs/firefox.svg',
  '/svgs/opera.svg',
  '/svgs/file-upload.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  // Try network first, then cache (for a tool like this, we want the latest script structure if online, but offline works too).
  // DO NOT cache API calls.
  if (event.request.url.includes('/api/')) return;
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        return response || fetch(event.request);
      })
  );
});
