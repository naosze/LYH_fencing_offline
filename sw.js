const CACHE_NAME = 'lyh-fencing-offline-v5';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=5',
  './app-core.js?v=5',
  './app-main.js?v=5',
  './manifest.json'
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

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  const cacheKey = event.request.mode === 'navigate' ? './index.html' : event.request;

  event.respondWith(
    caches.match(cacheKey).then((cached) => {
      const netFetch = fetch(event.request).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
        }
        return res;
      }).catch(() => cached);

      event.waitUntil(netFetch);
      return cached || netFetch;
    })
  );
});
