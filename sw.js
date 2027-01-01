const CACHE_NAME = 'dohye-cookingdom-v8';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './src/styles.css?v=6',
  './src/audio.js?v=6',
  './src/game-data.js?v=6',
  './src/canvas-art.js?v=6',
  './src/minigames.js?v=6',
  './src/app.js?v=6',
  './assets/assets.js?v=6',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first so updates always appear immediately; fall back to cache when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
