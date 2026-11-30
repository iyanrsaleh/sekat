/* Sekat UI — service worker (network-first + cache fallback) */
const CACHE = 'sekat-ui-v25';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/style.css',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './public/main.js',
  './public/routes.js',
  './public/base.js',
  './public/pwa.js',
  './public/theme.js',
  './public/loading.js',
  './public/pages/index.js',
  './public/pages/home.js',
  './public/pages/form.js',
  './public/pages/dialog.js',
  './public/pages/navigation.js',
  './public/pages/news.js',
  './public/pages/news-detail.js',
  './public/pages/task.js',
  './public/pages/not-found.js',
  './public/api.js',
  './src/index.js',
  './src/app.js',
  './src/events.js',
  './src/registry.js',
  './src/store.js',
  './src/http.js',
  './src/utils.js',
  './src/router.js',
  './src/page.js',
  './src/dialog.js',
  './src/slug.js',
  './src/actions.js',
  './src/resource.js',
  './src/pwa.js',
  './index.js',
  './public/index.html',
  './src/index.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const fallback = await caches.match('./index.html');
        if (fallback) return fallback;
      }
      throw error;
    }
  })());
});
