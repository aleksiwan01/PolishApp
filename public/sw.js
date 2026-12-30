const CACHE_NAME = 'slowka-cache-v4';
const APP_SHELL_FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'favicon.svg',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
];

function scopeUrl(relativePath) {
  return new URL(relativePath, self.registration.scope).href;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      const shellUrls = APP_SHELL_FILES.map((file) => scopeUrl(file));
      await cache.addAll(shellUrls);
      try {
        // Parse built bundle URLs from index.html so offline mode works on the very first visit.
        const indexUrl = scopeUrl('index.html');
        const res = await fetch(indexUrl, { cache: 'no-cache' });
        const html = await res.text();
        const matches = html.match(/(?:\.?\/)?assets\/[^"']+/g) ?? [];
        const bundleUrls = [...new Set(matches.map((m) => scopeUrl(m.replace(/^\//, ''))))];
        if (bundleUrls.length > 0) {
          await cache.addAll(bundleUrls);
        }
      } catch {
        // Bundle URLs will still be cached on demand by the fetch handler if precaching fails.
      }
    }),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const indexUrl = scopeUrl('index.html');

  // Network-first for HTML navigation so updates land cleanly, falling back to cache offline.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(indexUrl, copy));
          return response;
        })
        .catch(() => caches.match(indexUrl)),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    }),
  );
});
