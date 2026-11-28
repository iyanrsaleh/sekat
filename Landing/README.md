# Landing — Sekat Framework

Halaman yang memperkenalkan **Sekat Framework**: satu kernel UI, banyak runtime —
backend PHP & Node.js, runtime aplikasi Sekat8, dan empat runtime UI (JavaScript,
Electron, Node.js SSR, React Native).

Halaman ini dibangun sebagai **SPA ringan di atas kernel Sekat JS** — HTML, CSS, dan
JavaScript vanilla, tanpa `node_modules` di produksi, tanpa build step, tanpa CSS bawaan
framework.

**Nama:** Landing · **Kernel:** Sekat JS (`src/`) · **Router:** mode `hash`

## Cara kerja

Ada satu root aplikasi (`#app`), lalu setiap halaman adalah fungsi `render(ctx)` yang
mengembalikan string HTML. Kernel Sekat JS menyediakan **kernel**-nya saja:

| Bagian | Fungsi |
|---|---|
| `UISekat` | root aplikasi — lifecycle (`init`, `destroy`), konfigurasi, tema |
| `Router` | cocokkan path → render, mode hash/history, parameter, guard, lazy load |
| `PageManager` | render halaman ke DOM + transisi masuk |
| `Store` | state reaktif sederhana (`get/set/update/patch/subscribe`) |
| `EventBus` | `on/once/off/emit` untuk komunikasi antar bagian |
| `createHttp` | pembungkus `fetch` (JSON otomatis, timeout, hook, error) |
| `app.dialog` | `alert/confirm/prompt` — satu panggilan imperatif ala `Alert.alert()` |

Kernel tidak mengirim CSS dan tidak memaksakan nama kelas apa pun ke markup. Markup
halaman, style (`assets/css/style.css`), dan perilaku (`public/*.js`) semuanya ditulis
sendiri di app-layer ini.

## Struktur

```text
Landing/
  index.html            # shell: header, <div id="app"> + [data-sekat-view], footer, import map
  index.js              # entry ESM kernel (re-export src/index.js) — tidak dimuat index.html
  sw.js                 # service worker (network-first + cache fallback); SHELL = daftar file nyata
  manifest.webmanifest  # metadata PWA
  assets/css/style.css  # gaya halaman (milik Landing, bebas diganti)
  assets/icons/*.svg    # ikon teknologi + ikon PWA
  src/                  # kernel Sekat JS (flat, satu file per kemampuan, tanpa CSS)
  public/
    main.js             # entry app: bikin UISekat, pasang routes, panggil setiap setup*
    routes.js           # daftar rute: /, /docs, /docs/:slug, /status, *
    nav.js              # sorot tautan aktif + scroll halus (data-scroll)
    reveal.js           # animasi reveal saat elemen masuk viewport
    copy.js             # tombol salin blok kode (delegasi event)
    pwa.js              # registrasi service worker + tombol install
    theme.js            # siklus tema auto/terang/gelap
    loading.js          # spinner saat pindah rute
    pages/              # home.js, status.js, not-found.js, index.js (barrel)
    docs/               # index.js + registry.js + satu file per proyek
    SKILL.md            # aturan kerja folder ini
```

Pembagian `public/` (layer JS) vs `src/` (kernel) vs `assets/` (CSS & ikon) mengikuti
konvensi proyek Sekat lainnya — bukan aturan yang dipaksakan kernel.

## Import map: `sekat` / `sekat/pages`

`index.html` mendeklarasikan `<script type="importmap">` — fitur native browser
(Chrome/Edge 89+, Firefox 108+, Safari 16.4+), bukan build step/bundler:

```json
{ "imports": { "sekat": "./src/index.js", "sekat/pwa": "./src/pwa.js", "sekat/pages": "./public/pages/index.js" } }
```

Jadi file mana pun bisa `import { ... } from 'sekat'` alih-alih path relatif panjang ke
kernel. Ini murni kosmetik/DX — tidak butuh `npm install` atau toolchain apa pun.

## Halaman & rute

| Rute | Halaman | Isi |
|---|---|---|
| `/` | `pages/home.js` | hero, peta kernel, unggulan Sekat8, filosofi, proyek, contoh |
| `/docs` | `docs/index.js` | dokumentasi (redirect ke proyek pertama) |
| `/docs/:slug` | `docs/index.js` | dokumentasi per proyek (Sekat8, Backend, Runtime UI) |
| `/status` | `pages/status.js` | status tiap proyek |
| `*` | `pages/not-found.js` | halaman tidak ditemukan |

Router memakai mode **hash** (`#/...`) — nol konfigurasi server, jalan di static host
paling sederhana. Tautan antar-rute wajib `data-link`; scroll ke bagian dalam halaman
yang sama memakai `data-scroll="<id>"`.

## Menjalankan

Tidak ada dependency runtime dan tidak ada CSS yang dikirim. Cukup file statis yang
disajikan server apa pun: Nginx, Apache, atau server statis lokal. Mode router `hash`
(`#/...`) membuatnya jalan di static host paling sederhana sekalipun.

## Service worker & PWA

`sw.js` memakai strategi network-first + cache fallback. Daftar `SHELL` berisi file yang
di-precache — **jaga tetap sinkron**: setiap menambah file JS/CSS/aset baru, daftarkan
juga di `SHELL` dan naikkan versi `CACHE` agar pengguna mendapat versi terbaru.

Tombol install PWA hanya tampil bila browser menganggap app layak dipasang dan markup
menyediakan `#install-button`.

## Status implementasi

| Bagian | Berkas |
|---|---|
| App root (lifecycle, config, tema) | `src/app.js` |
| Event bus | `src/events.js` |
| Router (hash, params, guard) | `src/router.js` |
| Page rendering & lifecycle | `src/page.js` |
| State store | `src/store.js` |
| Klien HTTP | `src/http.js` |
| Resource API + cache | `src/resource.js` |
| Dialog (`alert/confirm/prompt`) | `src/dialog.js` |
| PWA (manifest, SW, install) | `manifest.webmanifest`, `sw.js`, `src/pwa.js` |
| Halaman & rute | `public/main.js`, `public/routes.js`, `public/pages/`, `public/docs/` |
| Perilaku app-layer | `public/nav.js`, `reveal.js`, `copy.js`, `theme.js`, `loading.js`, `pwa.js` |
| Style (milik halaman ini) | `assets/css/style.css` |

## Catatan

- Ini folder **berdiri sendiri** — kernel di `src/` tersalin dari proyek JavaScript, bukan
  diimpor lintas-proyek.
- Aturan kerja detail ada di [`public/SKILL.md`](public/SKILL.md).
