/* Sekat UI — service worker (network-first + cache fallback) */
const CACHE = 'sekat-ui-v17';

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
  './public/docs/index.js',
  './public/docs/registry.js',
  './public/docs/helpers.js',
  './public/docs/mulai-cepat.js',
  './public/docs/struktur-proyek.js',
  './public/docs/routing.js',
  './public/docs/navigasi.js',
  './public/docs/state-event.js',
  './public/docs/http-client.js',
  './public/docs/resource-api.js',
  './public/docs/dialog.js',
  './public/docs/pwa.js',
  './public/docs/deployment.js',
  './public/docs/utilitas.js',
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
  './src/pwa.js'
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
