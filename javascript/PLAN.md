# PLAN.md — Rencana ke Mobile (React Native), Desktop (Electron), Node.js

Status saat ini: Sekat UI cuma jalan di browser, dan repo ini (`sekatjs`) **tetap begitu** —
web-only. Mobile, Desktop, dan Node.js masing-masing jadi **proyek terpisah sendiri (repo
sendiri)**, bukan folder tambahan di repo ini. Yang dibagi ke proyek-proyek itu cuma bagian
kernel yang memang portable (lihat audit di bawah) — disalin ke proyeknya masing-masing, bukan
diimpor lintas-repo dan bukan dicampur jadi satu monorepo dengan demo web ini.

Dokumen ini jujur soal apa yang bisa dipakai ulang dan apa yang harus dibangun ulang di proyek
masing-masing — bukan asumsi "tinggal tempel adapter".

## 0. Lokasi

`D:\SekatFramework` adalah folder induk keluarga proyek Sekat — sudah ada `PHP\` (backend yang
sudah berjalan, jadi rujukan konvensi `public/` vs `vendor/` yang ditiru repo ini) dan tiga
folder kosong yang sudah disiapkan untuk rencana ini:

| Proyek | Lokasi |
|---|---|
| Backend PHP (sudah ada, rujukan struktur) | `D:\SekatFramework\PHP` |
| Desktop — Electron | `D:\SekatFramework\electron` |
| Server/SSR — Node.js | `D:\SekatFramework\nodejs` |
| Mobile — React Native | `D:\SekatFramework\reactnative` |

Repo web ini (`sekatjs`) tetap di `C:\Nxserver\www\sekatjs`, terpisah dari keempatnya.

## 1. Audit: bagian mana yang portable, bagian mana yang terikat browser

| Berkas | Pakai `document`/`location`/`history`/`window`? | Portable ke proyek RN/Electron/Node? |
|---|---|---|
| `src/events.js` | Tidak | Ya, tanpa ubah |
| `src/registry.js` | Tidak | Ya, tanpa ubah |
| `src/store.js` | Tidak (localStorage opsional, ada fallback try/catch) | Ya, tanpa ubah |
| `src/http.js` | Tidak (pakai `fetch` global) | Ya — `fetch` ada di RN, Electron, Node ≥ 18 |
| `src/resource.js` | Tidak | Ya, tanpa ubah |
| `src/slug.js` | Tidak | Ya, tanpa ubah |
| `src/utils.js` | Sebagian (`resolveElement`, `nextFrame` pakai DOM/rAF) | Sebagian |
| `src/app.js` | Ya (`document.documentElement`, root element) | Tidak — khusus demo web ini |
| `src/router.js` | Ya (`location`, `history`, `document.createElement`, klik) | **Tidak** — beda paradigma total |
| `src/page.js` | Ya (`document.createElement`, innerHTML) | **Tidak** |
| `src/dialog.js` | Ya (elemen `<dialog>` native) | **Tidak** |
| `src/actions.js` | Ya (`addEventListener('click', ...)` di DOM node) | **Tidak** |
| `src/pwa.js` | Ya (Service Worker, `beforeinstallprompt`) | **Tidak relevan** di proyek RN/Electron/Node |

Kesimpulan: **7 dari 13 berkas kernel sudah portable tanpa ubah apa pun** (events, registry,
store, http, resource, slug, sebagian utils) — ini yang jadi "modal awal" tiap proyek baru.
Sisanya (router, page, dialog, actions, pwa, app.js) DOM-only, tetap tinggal di repo ini saja.

Cara bagikan bagian portable itu ke proyek lain: **disalin filenya** ke proyek baru (konsisten
dengan prinsip "tanpa `node_modules`, tanpa build step" yang dipakai repo ini) — bukan
`import` lintas-repo, dan bukan menjadikan repo ini dependency npm dari proyek lain (setidaknya
sampai ada kebutuhan nyata untuk itu; repo ini sendiri saat ini tidak punya `package.json`).

## 2. Struktur proyek baru meniru konvensi repo ini

Proyek Electron/Node/RN **tidak bebas pilih struktur sendiri-sendiri** — tetap pakai gaya yang
sama seperti repo ini: kernel (flat, satu file per kemampuan) dipisah tegas dari layer aplikasi
(entry point, rute, halaman, registrasi resource API), dan aset statis dipisah lagi. Yang
berubah cuma ISI tiap bagian sesuai platform, bukan BENTUK pembagiannya.

| Peran di repo ini | Proyek Electron | Proyek Node SSR | Proyek React Native |
|---|---|---|---|
| `src/` (kernel flat) | disalin apa adanya | disalin subset portable (§1) | disalin subset portable (§1) |
| `public/main.js` (entry, pasang semua) | disalin apa adanya, dimuat di `BrowserWindow` | jadi entry server yang panggil `render()` per-request | diganti entry RN (`App.js`), peran sama: rangkai semua modul |
| `public/routes.js` (daftar rute) | disalin apa adanya | disalin, dipetakan ke handler path server | ditulis ulang jadi navigator RN, peran sama: satu daftar tempat semua rute terdaftar |
| `public/pages/*.js` (satu file per halaman) | disalin apa adanya | disalin yang relevan (string HTML tetap valid untuk SSR) | ditulis ulang jadi komponen RN, peran sama: satu file per halaman |
| `public/api.js` (registrasi resource API) | disalin apa adanya | disalin apa adanya | disalin apa adanya |
| `public/docs/` | tidak relevan (bukan demo publik) | tidak relevan | tidak relevan |
| `assets/` (CSS, ikon, terpisah dari kernel) | disalin apa adanya | tidak relevan (server tidak kirim CSS) | diganti aset native (ikon app), tetap terpisah dari kernel |

Jadi siapa pun yang sudah paham struktur repo ini — `src/` = kernel, `public/` = layer aplikasi
(entry/rute/halaman/resource), `assets/` = statis — langsung paham struktur ketiga proyek baru
itu juga, walau teknologinya beda total.

## 3. Proyek Desktop — Electron (repo terpisah)

Electron = Chromium + Node.js, jadi demo web yang sudah ada di repo ini bisa disalin **apa
adanya** jadi isi `BrowserWindow` di proyek Electron itu — `<dialog>`, router hash/history,
semuanya tetap valid karena itu tetap DOM sungguhan.

Isi proyek Electron (repo sendiri):
1. `main.js` (proses utama Electron): buka `BrowserWindow`, load `index.html`.
2. `preload.js`, **opsional** — cuma kalau proyek itu nanti butuh akses Node API (filesystem,
   dsb.) dari halaman lewat `contextBridge`. Kernel `src/` tidak membutuhkannya sama sekali.
3. Salinan `index.html`, `public/`, `src/`, `assets/` dari repo ini — PWA (`src/pwa.js`,
   `sw.js`) tidak relevan di Electron (bukan tab browser), cukup tidak dipakai di sana, tidak
   perlu dihapus dari repo ini.
4. Packaging pakai `electron-builder`/`electron-forge` — dependency proyek Electron itu
   sendiri, tidak pernah masuk ke repo `sekatjs` ini.

Estimasi effort: **kecil** — murni menyalin + bungkus, tidak ada kode kernel yang ditulis ulang.

## 4. Proyek Node.js — bukan "jalankan sebagai app", tapi Server-Side Rendering (repo terpisah)

Semua fungsi `render(ctx)` di `public/pages/*.js` di repo ini **sudah** mengembalikan string
HTML biasa, bukan memanipulasi DOM langsung — jadi kalau mau proyek Node yang me-render
halaman di server, logic render-nya **sudah isomorfik** secara tidak sengaja, asal cuma pakai
dependency yang portable (`app.http`, `app.store`, `escapeHTML`, `slugify`).

Isi proyek Node SSR (repo sendiri):
1. Salin bagian kernel yang portable (lihat tabel §1) + salinan `public/pages/*.js` yang mau
   di-SSR (bukan seluruh repo — halaman yang butuh `app.router`/`app.dialog` langsung tidak
   relevan untuk SSR murni).
2. `UISekat` versi "headless": cukup `store` + `http` (keduanya portable), **tanpa**
   `router`/`page`/`dialog` (DOM-only) — render per-request dipicu manual oleh handler server,
   bukan lewat klik/popstate.
3. Server kecil (`node:http`, tanpa framework tambahan): cocokkan path request ke rute,
   panggil `render(ctx)` yang sesuai, kirim HTML yang dihasilkan + tag
   `<script type="module" src="...">` supaya client tetap bisa "hydrate" jadi interaktif
   kalau proyek itu juga mau SPA di sisi client.

Estimasi effort: **menengah** — tidak ada kode kernel yang ditulis ulang, tapi perlu entry
point server yang sepenuhnya baru di proyek itu sendiri.

## 5. Proyek Mobile — React Native (repo terpisah, paling jauh)

Paling sering disalahpahami: React Native **tidak punya DOM sama sekali**. Tidak ada
`document.createElement`, `innerHTML`, `<dialog>`, atau URL/`history`. RN merender pohon
komponen native (`<View>`, `<Text>`, dst.), bukan string HTML. Artinya:

> **`render(ctx)` yang mengembalikan string HTML TIDAK BISA dipakai di proyek RN.**
> Ini bukan soal menulis adapter tipis — model rendering-nya beda paradigma total, jadi ini
> proyek baru yang kebetulan berbagi sedikit kernel data, bukan "port" dari repo ini.

Dua opsi realistis buat proyek RN itu, trade-off beda jauh:

### Opsi A — WebView (effort kecil, hasil "web app di app mobile")
Proyek RN (atau Capacitor, kalau cuma butuh WebView tanpa fitur RN lain) cukup bungkus demo
web dari repo ini di komponen `<WebView>`, menunjuk ke build statis repo ini yang dihost.
Tidak ada kode kernel yang disalin/ditulis ulang. Trade-off: bukan UI native.

### Opsi B — Render RN native (effort besar, UI native sungguhan)
Proyek RN itu menulis halamannya sendiri dari nol (komponen `<View>/<Text>/<Pressable>`,
bukan template string) dan navigator sendiri (navigasi custom berbasis cocokkan path, atau
pakai React Navigation kalau mau transisi/gesture native). Yang **disalin dari repo ini**:
`store.js`, `events.js`, `http.js`, `resource.js`, `slug.js` (murni JS, tanpa DOM). Yang
**ditulis ulang total di proyek itu**: navigasi, semua halaman, dialog (`Alert.alert()` RN
asli — kebetulan `app.dialog` di repo ini sudah meniru pola itu, jadi bentuk API-nya bisa
disamakan meski implementasinya beda total).

Estimasi effort: **besar** — proyek baru yang berbagi kernel data, bukan berbagi UI.

## 6. Urutan yang disarankan

1. **Pisahkan dulu kernel repo ini jadi dua kelompok eksplisit** (belum ada pemisahan fisik
   saat ini, semua rata di `src/`): "core" (events, registry, store, http, resource, slug —
   portable) vs "web" (router, page, dialog, actions, pwa, app.js — DOM-only). Ini murni
   pekerjaan di repo ini sendiri, supaya nanti jelas file mana yang disalin ke proyek baru.
2. **Proyek Electron** duluan — effort kecil, validasi paling cepat bahwa pemisahan di atas
   cukup.
3. **Proyek Node SSR** — effort menengah, manfaatnya langsung kelihatan (SEO, first paint).
4. **Proyek React Native** terakhir — mulai dari Opsi A (WebView) sebagai validasi cepat
   sebelum commit ke Opsi B (native penuh), yang pada dasarnya proyek besar sendiri.

## 7. Yang sengaja TIDAK direncanakan

- Tidak ada rencana "satu kode render untuk semua platform" (universal renderer ala React
  Native Web/Tamagui) — itu perubahan filosofi besar (balik ke "framework membangun komponen
  untukmu") yang sudah berkali-kali ditolak sepanjang proyek ini.
- Tidak ada rencana monorepo yang menyatukan repo ini dengan proyek Electron/Node/RN — masing-
  masing tetap repo berdiri sendiri, cuma berbagi salinan file kernel yang portable.
