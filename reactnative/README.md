# Sekat UI — React Native

Proyek terpisah (bukan folder di repo `sekatjs`) sesuai `PLAN.md` §5 di `sekatjs`. **Opsi B —
native penuh**: UI ditulis ulang total jadi komponen RN, bukan WebView yang membungkus demo web.

## Apa yang disalin apa adanya dari `sekatjs` (web)

Murni JS, tanpa DOM — tidak ada baris yang diubah selain dua pengecualian kecil (dicatat di
komentar masing-masing file):

| Berkas | Dari |
|---|---|
| `src/events.js` | `sekatjs/src/events.js` |
| `src/registry.js` | `sekatjs/src/registry.js` |
| `src/resource.js` | `sekatjs/src/resource.js` |
| `src/slug.js` | `sekatjs/src/slug.js` |
| `src/http.js` | `sekatjs/src/http.js` |
| `src/store.js` | `sekatjs/src/store.js` — storage adapter diteruskan lewat opsi `storage`, tidak lagi fallback ke `localStorage` (tidak ada di RN) |
| `src/utils.js` | `sekatjs/src/utils.js` — cuma `deepMerge` yang ikut, `resolveElement`/`escapeHTML`/`nextFrame` dibuang (DOM/HTML-only, tidak relevan) |

## Apa yang ditulis ulang total (RN tidak punya DOM)

| Berkas | Peran | Ditulis ulang karena |
|---|---|---|
| `src/dialog.js` | `app.dialog.alert/confirm/prompt` | `alert`/`confirm` pakai `Alert.alert()` native langsung. `prompt` di Android lewat `DialogHost` (tidak ada `Alert.prompt` di Android, cuma iOS). |
| `app/router.js` | Cocokkan path, riwayat navigasi | Tidak ada `location`/`history` di RN — riwayat navigasi cuma stack di memori. |
| `app/RouterView.js` | Render screen aktif + tombol back fisik Android | Konsep baru, tidak ada di web. |
| `app/createApp.js` | Gabungkan events/store/http/dialog | Padanan `UISekat`, tanpa root/tema/DOM. |
| `app/screens/*.js` | Satu file per halaman | Komponen `<View>/<Text>`, bukan string HTML. |
| `app/ScreenLayout.js`, `app/DialogHost.js` | Bingkai halaman, modal prompt | Tidak ada padanan di web (web pakai navbar HTML + `<dialog>` native). |

## Paket lokal `Sekat` — satu baris impor per screen

Tiap screen tadinya menulis ulang 2+ baris impor yang sama persis (`react`, `react-native`,
`ScreenLayout`). Dipusatkan jadi satu file, `app/native.js`, yang cuma re-export API bawaan +
`ScreenLayout` (bukan abstraksi/komponen baru) — lalu didaftarkan sebagai **paket lokal**
bernama `Sekat`, persis pola `"Nxdom": "file:./assets/modules"` yang dipakai proyek referensi:

| Berkas | Isi |
|---|---|
| `app/package.json` | `{ "name": "Sekat", "main": "native.js" }` — identitas paket |
| `package.json` (root) | `"Sekat": "file:./app"` di `dependencies` — `npm install` bikin `node_modules/Sekat` jadi symlink ke `app/` |
| `app/native.js` | Isi paketnya: re-export hooks React + primitive React Native yang dipakai + `ScreenLayout` |

Screen jadi satu baris: `import { useState, View, Text, StyleSheet, ScreenLayout } from 'Sekat';`
— bukan path relatif (`'../native.js'`, `'../ScreenLayout.js'`). Tambah primitive baru di
`native.js` kalau screen baru butuh sesuatu yang belum ada; jangan import langsung dari
`'react-native'` lagi di file screen.

**Setup ulang kalau clone baru** (karena `node_modules/Sekat` adalah symlink, bukan file yang
ikut di git): `npm install` otomatis bikin ulang symlink-nya selama `app/package.json` dan
entri `"Sekat": "file:./app"` di `package.json` masih ada — tidak perlu langkah manual lain.

**Kenapa `ScreenLayout.js` sendiri TIDAK import dari `Sekat`/`native.js`**: kalau ikut, jadi
circular (`native.js` re-export `ScreenLayout.js`, `ScreenLayout.js` import balik dari
`native.js`). `ScreenLayout.js` dan `src/dialog.js` (kernel) sama-sama tetap import langsung
dari `'react-native'` — keduanya "infrastruktur" yang DIBUNGKUS oleh `native.js`, bukan
pemakainya.

## Yang TIDAK ikut (sengaja)

- PWA (`src/pwa.js`, service worker) — konsep khusus browser, tidak relevan.
- `src/actions.js` (delegasi klik `data-action`) — di RN setiap elemen sudah punya `onPress`
  sendiri, tidak perlu delegasi.
- `src/page.js`, `src/app.js` versi web — DOM-only, diganti `app/createApp.js` + `RouterView`.
- Dokumentasi dalam-app (`public/docs/` di sekatjs) — bukan demo publik, tidak relevan di sini.

## Menjalankan

```bash
npm install   # kalau belum (sempat gagal sekali karena jaringan saat setup awal)
npm start     # buka Expo Go di HP, scan QR — atau tekan "w" untuk preview web
```

Butuh app **Expo Go** di HP (App Store/Play Store) untuk coba langsung tanpa Android
Studio/Xcode, atau `npm run android`/`npm run ios` kalau toolchain native sudah terpasang.
