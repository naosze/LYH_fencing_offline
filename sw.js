```javascript
const CACHE_NAME = 'lyh-fencing-offline-v1';
const ASSETS = ['./', './index.html', './manifest.json'];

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

// 優先秒開本機快取（在大陸連不到 GitHub 也不會卡死），有網時在背景自動更新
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
```
