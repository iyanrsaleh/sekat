# Sekat Framework

Keluarga proyek Sekat — dua backend, empat varian UI, runtime, dan CLI, masing-masing
**repo/proyek terpisah sendiri**, bukan monorepo. Yang dibagi antar-proyek cuma konvensi
dan, untuk varian UI, salinan bagian kernel yang memang portable — tidak pernah import
lintas-repo. Aturan lintas-proyek: [`AGENTS.md`](AGENTS.md).

## Runtime & CLI

| Proyek | Lokasi | Peran |
|---|---|---|
| **Sekat8** | `Sekat8/` | Runtime JavaScript (server + desktop). Perintah global: `sekat8`. Rilis: [iyanrsaleh/sekat8](https://github.com/iyanrsaleh/sekat8) — lihat [`Sekat8/RELEASE.md`](Sekat8/RELEASE.md). |
| **CLI** | `CLI/` | Pemasang & pembuat proyek. Perintah global: `sekat`. Rincian: [`CLI/README.md`](CLI/README.md). |
| **Landing** | `Landing/` | Halaman landing (aset lokal; tidak selalu ikut remote). |

`sekat` dan `sekat8` adalah **dua program berbeda** — jangan tertukar.

### Pasang CLI dari GitHub Releases

**Windows**

```powershell
powershell -ExecutionPolicy Bypass -Command "irm https://github.com/iyanrsaleh/sekat/releases/latest/download/install.ps1 | iex"
```

**Linux**

```bash
curl -fsSL https://github.com/iyanrsaleh/sekat/releases/latest/download/install.sh | sh
```

Lalu di folder kosong: `sekat init` (panah + Enter), `sekat info`, `sekat delete`.

## Backend

| Proyek | Lokasi | Peran |
|---|---|---|
| **PHP** | `Backend/PHP/` | Backend API. Rujukan pembagian `public/` (tampilan) vs `vendor/` (logika/data) yang ditiru proyek lain. |
| **Node.js** | `Backend/Node/` | Backend API padanan penuh PHP di atas — routing, Model-driven CRUD, auth+role, rate limit, CSRF, soft delete, upload, relasi, audit log, token API klien, proxy. Satu-satunya dependency npm: `mysql2` (driver MySQL, tidak terhindarkan karena Node tak punya PDO bawaan). Database terpisah (`framework_node`) dari milik PHP. |

## Varian UI

| Proyek | Lokasi | Peran |
|---|---|---|
| **JavaScript** | `javascript/` | Sekat UI untuk web/PWA — kernel JS vanilla (routing, state, HTTP, event, resource cache) tanpa CSS atau komponen bawaan; developer menulis markup & style sendiri. |
| **Electron** | `electron/` | Sekat UI untuk desktop — salinan app web di atas, dijalankan lewat server statis lokal (`main.js`) karena Chromium menolak ES module via `file://`. Fitur PWA (manifest/Install) sengaja dihapus karena Electron sudah jadi installer native sendiri. |
| **Node.js SSR** | `nodejs/` | Sekat UI untuk SSR — kernel + halaman `render(ctx)` dari proyek JavaScript dipakai langsung tanpa DOM (string HTML sudah isomorfik), disajikan lewat `node:http` polos tanpa dependency. PWA minimal (manifest + service worker network-first untuk HTML, cache-first untuk aset statis) — bukan hydration, tombol data-action tetap tidak interaktif. |
| **React Native** | `reactnative/` | Sekat UI untuk mobile — ditulis ulang total jadi komponen native (Opsi B), cuma bagian kernel yang murni JS tanpa DOM yang disalin dari proyek JavaScript. |

> Catatan penamaan: **Node.js** (`Backend/Node/`) dan **Node.js SSR** (`nodejs/`) adalah dua
> proyek berbeda — satu backend API (padanan PHP), satu lagi varian UI (padanan JavaScript).
> Juga: **`sekat`** (CLI di `CLI/`) ≠ **`sekat8`** (runtime di `Sekat8/`).

## Filosofi yang sama di semua proyek

- **Kernel/mesin, bukan framework yang mendikte tampilan**: tiap proyek cuma menyediakan hal
  yang memang butuh satu implementasi terpusat — untuk backend: routing, Model-driven CRUD,
  auth; untuk UI: routing, state, HTTP, event bus, resource cache, satu pengecualian dialog
  (`Alert.alert()`-style). Tidak ada CSS bawaan, tidak ada komponen/tampilan bawaan yang
  dipaksakan — `public/` (tampilan) selalu ditulis sendiri oleh developer.
- **Terpisah, bukan dibagi paksa**: tiap proyek punya siklus hidup, dependency, dan repo
  sendiri. Bagian yang portable disalin sekali ke proyek tujuan (lihat `PLAN.md` di
  `javascript/` §1 untuk audit lengkap mana yang portable di sisi UI), bukan diimpor
  lintas-repo.

## Status

Keenamnya sudah berdiri sendiri dan terverifikasi sejauh lingkungan ini memungkinkan:

- **Backend PHP** — sudah berjalan (status 1.3.0 di `Backend/PHP/README.md`).
- **Backend Node.js** — diuji end-to-end nyata ke MySQL sungguhan: migrasi, seed, lalu
  `curl` untuk auth, CRUD posts + slug otomatis, halaman permalink (OpenGraph/JSON-LD),
  ekspor CSV, upload file biner, token API, proxy ke API eksternal nyata, rate limit; plus
  21 skenario otomatis di `Backend/Node/vendor/bin/test.js`.
- **JavaScript** — demo web lengkap, status 3.0.0.
- **Node.js SSR** — diuji end-to-end nyata: `node server.js` + `curl` ke semua rute, termasuk
  fetch sungguhan saat render `/news`, dan aset PWA (manifest, service worker) tersaji benar
  tanpa path traversal.
- **Electron** — kode lolos `node --check` penuh; GUI belum bisa dites langsung di sini
  (tidak ada display).
- **React Native** — logic (router, resource cache) diuji terisolasi di Node biasa; belum
  dites di emulator/device sungguhan.
- **Sekat8** — runtime; lihat `Sekat8/README.md`.
- **CLI `sekat`** — rilis Windows + Linux di
  [GitHub Releases](https://github.com/iyanrsaleh/sekat/releases/latest) (v1.3.0+).

Detail lengkap tiap proyek ada di `README.md` masing-masing folder.
