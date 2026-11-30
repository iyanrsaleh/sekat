# Aturan kerja agen — Sekat UI (Node.js SSR)

Berlaku untuk setiap perubahan di folder ini. Proyek terpisah (bukan folder di dalam
`javascript/`) yang merender ulang `public/pages/*.js` dari `javascript/` di server, tanpa DOM
sama sekali. Baca `README.md` dulu — terutama kenapa ini bisa jalan hampir tanpa kode baru
(logic render-nya sudah isomorfik) — sebelum mengubah apa pun.

## Pembagian kerja

| Bagian | Tugas |
| --- | --- |
| `server.js` | "Lem" HTTP saja — bikin app, cocokkan rute, kirim response. Peran sama seperti `public/main.js` di `javascript/`. Jangan menumpuk logic lain di sini. |
| `app/` | Modul server: routing, layout (`<link rel="manifest">` + `<script src="/sw-register.js">`), static file serving, nav. |
| `src/` | Subset kernel `javascript/` yang murni JS tanpa DOM (disalin apa adanya: `events.js`, `registry.js`, `store.js`, `http.js`, `resource.js`, `slug.js`, `actions.js`). |
| `public/` | Halaman yang disalin apa adanya dari `javascript/` (yang tidak punya `<a href>` client-side) + yang diubah (href `#/...` → `/...` biasa, `data-link` dibuang). |

Aturan yang mengikat:

1. **Jangan precache HTML.** Setiap halaman digenerate server per request (konten bisa beda tiap saat, mis. data di `/news`) — meng-cache HTML agresif = menyajikan konten basi.
2. `href="#/..." data-link` dari `javascript/` wajib diganti `href="/..."` biasa + buang `data-link` saat menyalin halaman baru — kontrak router client-side hash mode tidak berlaku di sini (tidak ada JS yang dikirim ke browser kecuali `sw-register.js`).
3. `sw-register.js` adalah **satu-satunya JS yang dikirim ke browser** — bukan hydration, tombol `data-action` tetap tidak interaktif. Jangan menambah JS client lain tanpa itu berarti mengubah keputusan ini secara sadar (lihat README §"Langkah lanjutan").

## Service worker: `STATIC_SHELL`, bukan `SHELL`

`sw.js` di sini beda bentuknya dari `javascript/`/`Landing/`: array-nya `STATIC_SHELL`, isinya
cuma aset statis (manifest + ikon) — **tidak** daftar modul JS/halaman, karena memang tidak
ada app shell untuk dicache (lihat di atas). Tambah ikon/aset statis baru → jalankan `sekat sw`
dari root folder ini (CLI `sekat` sudah auto-detect bentuk `STATIC_SHELL` ini, scan cuma
`assets/` + `manifest.webmanifest`, path absolut `/...`) — lihat `CLI/README.md` §`sekat sw`.
Jangan edit array itu manual kalau `sekat` tersedia, dan jangan menyalin pola `SHELL` penuh
dari `javascript/` ke sini — itu kesalahan desain, bukan konsistensi.

SW juga otomatis mati di host dev lokal lewat `sw-register.js` (`isLocalDev()` / `FORCE_DISABLE_SW`)
— sama alasannya dengan `javascript/`: network-first bikin perubahan file terasa basi kalau SW
selalu aktif. Lihat `README.md` §"SW mati otomatis saat dev".

## Yang tidak dilakukan

- Menambah dependency npm — nol dependency, murni `node:http`.
- Precache HTML atau halaman dinamis di `sw.js`.
- Menambah hydration/interaktivitas client tanpa diminta — itu "Langkah lanjutan" yang sengaja belum dikerjakan.
- Refactor besar yang tidak diminta.
- Memakai subagent untuk pekerjaan yang bisa dikerjakan di agen utama.

## Cara verifikasi

1. `node --check` pada file yang diubah.
2. `node server.js`, lalu `curl` ke rute yang disentuh — termasuk `/news` untuk fetch sungguhan ke API eksternal.
3. Cek aset PWA tersaji benar (manifest, ikon) tanpa path traversal — lihat pola di `README.md` §PWA.

## Git

Commit hanya bila diminta. Jangan `reset --hard`, `clean`, force push tanpa izin eksplisit.

## Bacaan

- `README.md` — apa yang disalin apa adanya, satu perubahan nyata (href), pembagian file `app/`, PWA.
- `../javascript/README.md` — sumber konten `src/`/`public/` yang disalin ke sini.
- `../CLI/README.md` §`sekat sw` — cara sinkronkan `STATIC_SHELL` otomatis.
