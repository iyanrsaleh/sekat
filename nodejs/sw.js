/**
 * Sekat UI — SSR, service worker.
 *
 * Beda dari sw.js versi javascript/ (SPA): di sana SELURUH modul JS dicache
 * sebagai "app shell" karena semua rute dirender di client dari shell yang
 * sama. Di sini TIDAK ADA app shell — setiap halaman adalah HTML lengkap
 * yang digenerate server per request (judul/konten bisa beda tiap saat,
 * mis. data jsonplaceholder di /news). Mengcache HTML itu secara agresif
 * akan menyajikan konten basi. Jadi cuma network-first untuk navigasi
 * (fallback ke cache kalau offline), dan cache-first untuk aset yang
 * memang statis (manifest, ikon).
 */
const CACHE = 'sekat-ssr-v1';
const STATIC_SHELL = [
  '/manifest.webmanifest',
  '/assets/icons/icon.svg',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(STATIC_SHELL))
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
      // Cache runtime cuma buat aset statis yang memang tidak berubah per
      // request — halaman HTML hasil SSR sengaja TIDAK ikut di-cache di sini,
      // supaya tidak menyajikan judul/konten basi saat online.
      if (response.ok && STATIC_SHELL.includes(url.pathname)) {
        const cache = await caches.open(CACHE);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      // Cuma aset di STATIC_SHELL yang pernah di-cache (lihat komentar di
      // atas) — HTML navigasi sengaja tidak punya fallback offline palsu di
      // sini, karena tidak pernah benar-benar dicache sebagai HTML basi.
      const cached = await caches.match(request);
      if (cached) return cached;
      throw error;
    }
  })());
});
