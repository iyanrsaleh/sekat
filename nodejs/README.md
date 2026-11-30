# Sekat UI — Server-Side Rendering (Node.js)

Proyek terpisah (bukan folder di repo `sekatjs`) sesuai `PLAN.md` §4 di `sekatjs`. Terverifikasi
jalan nyata (`node server.js` + `curl` ke semua rute, termasuk fetch sungguhan ke
`jsonplaceholder.typicode.com` saat render `/news`).

## Kenapa ini bisa jalan hampir tanpa kode baru

`public/pages/*.js` di `sekatjs` sudah `render(ctx)` → string HTML biasa, bukan manipulasi DOM.
Itu artinya logic render-nya **sudah isomorfik** — bisa dipanggil langsung di Node tanpa DOM
sama sekali, asal dependency-nya (`app.http`, `app.store`, `escapeHTML`, `slugify`) juga
portable (dan memang portable, lihat `PLAN.md` §1).

## Apa yang disalin apa adanya (byte-demi-byte, nol perubahan)

- `public/api.js`, `public/pages/index.js`, dan 3 halaman yang tidak punya `<a href>` sama
  sekali: `form.js`, `dialog.js`, `navigation.js`.
- `src/events.js`, `registry.js`, `store.js`, `http.js`, `resource.js`, `slug.js`, `actions.js`.

## Satu perubahan nyata: href "#/..." diganti jadi path asli

`home.js`, `task.js`, `not-found.js`, `news.js`, `news-detail.js` di `sekatjs` menulis
`href="#/..." data-link` — itu kontrak router **client-side hash mode**, yang di sini tidak
ada sama sekali (tidak ada JS yang dikirim ke browser). Dibiarkan apa adanya, link-link itu
jadi mati (klik tidak melakukan apa-apa, cuma scroll ke fragment yang tidak ada). Diganti jadi
`href="/..."` biasa — navigasi lewat request HTTP baru, bukan router — dan atribut `data-link`
dibuang karena tidak ada artinya tanpa router.

## Navbar ditambah sendiri, bukan disalin dari index.html

`sekatjs` punya navbar di `index.html` (markup statis, bukan di `src/`/`public/*.js`), jadi
tidak ada file untuk "disalin apa adanya" ke sini. `app/nav.js` menambahkan navbar yang sama
secara independen, memakai `<a href>` biasa (bukan `data-link`) sesuai rute yang terdaftar di
`app/routes.js` — menu aktif ditandai dari `route.name`, mirip highlight tab aktif di web,
tapi dihitung di server bukan JS client.

## Pembagian file di `app/` (bukan semua ditumpuk di server.js)

`server.js` sengaja cuma jadi "lem" HTTP (bikin app, cocokkan rute, kirim response) — peran
yang sama seperti `public/main.js` di `sekatjs`. Bagian lain dipecah ke modul masing-masing:

| Berkas | Isinya |
|---|---|
| `app/nav.js` | Markup navbar (`nav(routeName)`) |
| `app/layout.js` | Shell HTML lengkap: `<head>` (title/meta/SEO), bungkus navbar + body (`layout()`) |
| `app/seo.js` | Normalisasi hasil `render()` jadi `{ html, title, description, noindex }` (`normalize()`), plus `sitemap()`/`robotsTxt()` |
| `app/matchRoute.js`, `app/routes.js`, `app/createApp.js` | Sudah ada sebelumnya — matching rute & bikin app |
| `server.js` | Cuma `createServer()` + routing ke 4 modul di atas |

`actions.js` (`bindActions`, DOM-only) ikut disalin **bukan karena dipakai di server** — tapi
karena `public/pages/index.js` meng-ekspor-ulangnya, dan file itu sendiri tidak boleh diubah.
Fungsinya cuma didefinisikan, tidak pernah dipanggil (cuma `render()` default export yang
dieksekusi; `setupX(app)` di tiap halaman — yang isinya DOM/dialog/router — tidak pernah
diimpor ke server sama sekali).

## Apa yang ditulis ulang (DOM-only di `sekatjs`, diganti versi server)

| Berkas baru | Ganti peran | Beda dari `sekatjs` |
|---|---|---|
| `src/utils.js` | `src/utils.js` (trimmed) | Cuma `deepMerge` + `escapeHTML` ikut; `resolveElement`/`nextFrame` dibuang (DOM-only) |
| `src/index.js` | `src/index.js` (trimmed) | Tidak ekspor `UISekat`/`Router`/`PageManager` (DOM-only) |
| `app/createApp.js` | `src/app.js` | Headless: cuma `store` + `http`, tanpa `router`/`page`/`dialog` |
| `app/matchRoute.js` | bagian `match()` di `src/router.js` | Cuma cocokkan path, tanpa `navigate`/`history`/klik |
| `app/routes.js` | `public/routes.js` | Cuma rute yang `render()`-nya murni; `/docs/*` belum ikut |
| `server.js` | `public/main.js` | Satu request HTTP = satu "navigasi", bukan klik |

## Yang TIDAK ikut

- **Hydration** — belum ada `<script type="module">` yang mengirim ulang client app
  (`main.js`/`router.js`) supaya halaman jadi SPA interaktif di browser. (Ada satu `<script>`
  kecil untuk registrasi service worker — lihat "PWA" — tapi itu bukan hydration, tombol
  data-action tetap tidak merespons klik.) Ini bukan berarti gagal — ini genuinely langkah
  terpisah (lihat "Langkah lanjutan").
- **`/docs/*`** — 11+ bagian dokumentasi `sekatjs` belum didaftarkan di `app/routes.js`. Sama
  mudahnya ditambah seperti `news`/`task` kalau dibutuhkan, cuma belum dilakukan di cut awal ini.
- `src/dialog.js`, `src/router.js`, `src/page.js`, `src/app.js`, `src/pwa.js` — DOM-only,
  sengaja tidak disalin sama sekali (tidak dibutuhkan render string).

## Menjalankan

```bash
npm start                  # http://localhost:3000
PORT=4173 node server.js   # port custom
```

Tanpa dependency npm sama sekali — murni `node:http` built-in, konsisten dengan prinsip
"minimal dependency" yang sama dipakai `sekatjs`.

## SEO

Dibanding proyek `javascript/` (client-side, hash atau history mode), proyek ini punya posisi
SEO yang jauh lebih kuat secara struktural: **tidak ada rendering kosong yang diisi JS** —
setiap response sudah berisi HTML final saat diterima, tanpa perlu crawler menjalankan JS sama
sekali. Yang ditambahkan di atas itu:

- **`<title>` dan `<meta name="description">` unik per halaman**, termasuk rute dinamis
  `/news/:slug` — judulnya diambil dari data asli (`photo.title`), bukan generik "SSR
  (news-detail)" yang sama untuk semua artikel. Ini paling berpengaruh: title/description yang
  duplikat di banyak URL adalah salah satu masalah SEO paling umum di SPA tanpa SSR.
- **`<link rel="canonical">` dan Open Graph** (`og:title`, `og:description`, `og:url`) per
  halaman, dibangun dari header `Host` request asli (lihat `origin` di `server.js`) supaya
  benar saat deploy di domain sungguhan, bukan di-hardcode `localhost`.
- **`<meta name="robots">`** — `noindex, nofollow` otomatis untuk halaman error (404, slug
  tidak ditemukan, fetch gagal) lewat flag `noindex` di hasil `render()`; `index, follow` untuk
  sisanya.
- **`/robots.txt` dan `/sitemap.xml`** — endpoint baru di `server.js`, di luar `app/routes.js`.
  Sitemap cuma mendaftarkan rute statis (`STATIC_PATHS`); rute dinamis (`/task/:id`,
  `/news/:slug`) sengaja tidak di-enumerasi satu-satu di sini (lih. "Langkah lanjutan").

### Kontrak render() yang diperluas

`render(ctx)` sekarang boleh balikin **string** (html polos, apa adanya — dipakai `form.js`,
`dialog.js`, `navigation.js`, 3 halaman yang byte-demi-byte identik dengan `sekatjs`) ATAU
**objek** `{ html, title, description, noindex }` untuk kontrol SEO per halaman (dipakai
`home.js`, `task.js`, `not-found.js`, `news.js`, `news-detail.js`). `normalize()` di
`app/seo.js` yang menyatukan dua bentuk ini dan mengisi fallback dari `DEFAULT_META` untuk
rute yang masih balikin string polos.

### Belum dikerjakan (lihat "Langkah lanjutan" juga)

- **Sitemap untuk rute dinamis** — `/news/:slug` butuh daftar semua slug (bisa didapat dari
  `getPhotos()`), `/task/:id` tidak punya daftar ID yang valid secara alami (contoh bebas),
  jadi sengaja tidak diotomasi di cut ini.
- **JSON-LD / structured data** — belum ditambahkan, murni opsional untuk demo ini.

## PWA

Minimal — manifest + service worker + satu script registrasi, **bukan hydration**:

| Berkas | Peran |
|---|---|
| `manifest.webmanifest` | Nama/ikon/`theme_color`, bikin app "installable". Ikon disalin dari `javascript/assets/icons/`. |
| `sw.js` | Service worker. **Network-first untuk HTML** (selalu fetch dulu, supaya konten SSR — mis. judul berita — tidak pernah basi), **cache-first untuk aset statis** (manifest + ikon). Beda dari `sw.js` di `javascript/` yang cache seluruh app shell — di sini tidak ada app shell untuk dicache karena setiap halaman digenerate server per request. |
| `sw-register.js` | **Satu-satunya JS yang dikirim ke browser di proyek ini.** Isinya `navigator.serviceWorker.register('/sw.js')` — bukan hydration, tidak membuat tombol data-action jadi responsif. Otomatis **dilewati** di host dev lokal (lihat di bawah). |
| `app/static.js` | Serve 3 file di atas + `assets/icons/*` lewat `node:http` biasa (bukan dependency baru). Path traversal dicek dua lapis: 3 nama file tetap di-resolve langsung (tanpa `join()` dari input), `/assets/*` dibatasi harus tetap di dalam folder `assets/` itu sendiri (bukan cuma "di dalam root proyek"). |

`app/layout.js` menambahkan `<link rel="manifest">` dan `<script src="/sw-register.js" defer>`
di setiap halaman. Tidak mengubah apa pun soal hydration — lihat "Langkah lanjutan" di bawah
untuk itu, yang tetap berupa pekerjaan terpisah dan lebih besar.

### SW mati otomatis saat dev — jangan heran kalau perubahan "tidak nyambung"

`sw.js` network-first bikin perubahan file di `node server.js` lokal terasa basi kalau SW
selalu aktif (butuh naikkan versi cache manual tiap kali). Supaya ini tidak terjadi, bagian
atas `sw-register.js` mendeteksi host dev (`localhost`/`127.0.0.1`/`[::1]`/`0.0.0.0`/`*.localhost`)
dan melewati registrasi sepenuhnya di situ — sekaligus melepas registrasi SW lama + menghapus
Cache API kalau ada sisa dari sesi sebelumnya, dan melepas `<link rel="manifest">` supaya ikon
"Install app" di address bar browser ikut hilang (ikon itu dipicu manifest-nya sendiri, bukan
cuma status SW). Begitu disajikan dari host lain (produksi), SW aktif seperti biasa.

Kontrol manual ada di baris atas `sw-register.js` itu sendiri, kalau perlu memaksa:

```js
const FORCE_DISABLE_SW = null; // null = otomatis, true = paksa mati, false = paksa nyala
```

## Langkah lanjutan (belum dikerjakan di sini)

1. **Hydration**: serve `public/`, `src/` sebagai static file juga, tambahkan
   `<script type="module" src="/public/main.js">` di `app/layout.js`, dan buat
   `public/main.js`+`routes.js` versi client (dengan `app.router`) seperti di `sekatjs`
   supaya halaman jadi interaktif setelah load pertama. PWA di atas TIDAK melakukan ini.
2. **`/docs/*`**: salin `public/docs/*.js` + `registry.js` dari `sekatjs`, daftarkan satu rute
   per bagian di `app/routes.js` seperti pola `docsRoutes` di `public/routes.js` sekatjs.
