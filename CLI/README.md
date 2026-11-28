# Sekat CLI

Tujuan dari CLI ini adalah mempermudah instalasi keluarga produk Sekat.

> CLI ini adalah **aset lintas-keluarga** — milik seluruh proyek Sekat, bukan
> milik satu subfolder. Arah dan keputusannya ditetapkan dari tingkat root
> (lihat `AGENTS.md` di akar repo), bukan dari aturan lokal satu anggota.

> Catatan: CLI ini direncanakan diimplementasikan menggunakan C++.

## Satu `sekat`, Banyak Subperintah

Hanya ada **satu** perintah global `sekat` dan **satu folder source**: folder ini
(`CLI/`). Binary `sekat` dibangun dari `CLI/` dan menggabungkan subperintah dari
dua sumber yang sebelumnya terpisah, agar tidak saling menimpa di PATH:

- `CLI/` (folder ini) — penyuluh proyek multi-template: `init`, `info`.
- `Backend/PHP/cli/` — pemasang kerangka PHP: `install`, `db`, `migrate`, `serve`.

Keduanya direncanakan sebagai C++ dan sama-sama bernama `sekat`. **Keputusan:
source keduanya disatukan secara fisik ke `CLI/`** — code dari
`Backend/PHP/cli/src` sudah dipindah ke `CLI/src`, `CMakeLists.txt` dan skrip
`install.ps1`/`install.sh` kini ada di `CLI/`, dan `Backend/PHP/cli/` sudah
dihapus. `CLI/` adalah satu-satunya rumah binary `sekat`.

Subperintah `db`, `migrate`, dan `serve` **hanya berlaku di dalam proyek PHP**;
`init` dan `info` berlaku umum.

| Subperintah | Asal code | Fungsi |
|-------------|-----------|--------|
| `sekat init` | `CLI/` | Wizard 7 template (Sekat8, Node, PHP, Electron, RN, SSR, JS) |
| `sekat info` | `CLI/` | Info CLI + lingkungan Sekat yang terpasang |
| `sekat install` | pindah dari `Backend/PHP/cli/` | Siapkan proyek kerangka PHP |
| `sekat db` | pindah dari `Backend/PHP/cli/` | Siapkan database proyek PHP |
| `sekat migrate` | pindah dari `Backend/PHP/cli/` | Buat tabel (posts, users, tabel internal) |
| `sekat serve` | pindah dari `Backend/PHP/cli/` | Jalankan server proyek PHP |

Rincian alur PHP (`install → db → migrate → serve`) tetap didokumentasikan di
[Backend/PHP/install.md](../Backend/PHP/install.md).

## Batasan dengan `sekat8`

`sekat` (CLI ini) dan `sekat8` (runtime di `Sekat8/`) adalah **dua program
berbeda** yang sama-sama terpasang global. Agar tidak saling menabrak:

- **`sekat`** = *pemasang & pembuat proyek* (alat ini, satu binary bersama).
- **`sekat8`** = *runtime JavaScript* (server + desktop) hasil build `Sekat8/`.

Aturan pembagian tugas:

| Kebutuhan | Perintah |
|-----------|----------|
| Membuat proyek baru dari 7 template | `sekat init` |
| Info lingkungan Sekat yang terpasang | `sekat info` |
| Siapkan / jalankan proyek PHP | `sekat install` / `db` / `migrate` / `serve` |
| Menjalankan / dev / stop proyek Sekat8 | `sekat8 start` / `sekat8 dev` / `sekat8 stop` |
| Wizard internal runtime Sekat8 | `sekat8 init` |

Dengan kata lain: **`sekat init` membuat proyek, `sekat8` menjalankannya.**
Opsi "1. Aplikasi Sekat8" pada `sekat init` cukup mendelegasikan ke `sekat8 init`
yang sudah ada; CLI ini tidak menulis ulang wizard internal Sekat8.

Setelah proyek dibuat, `sekat init` mencetak langkah lanjutan, misalnya untuk
Sekat8: `sekat8 dev` untuk mulai mengembangkan.

### Alur: `sekat` memanggil `sekat8` di bawahnya

`sekat` hanya menyiapkan proyek; runtime `sekat8` yang mengerjakan build, dev,
dan start. Contoh alur lengkap untuk opsi "1. Aplikasi Sekat8":

```powershell
sekat init                 # pilih "1. Aplikasi Sekat8", progress bar 0-100%
                           # di dalamnya `sekat` memanggil `sekat8 init`
                           # untuk membuat kerangka proyek Sekat8

cd proyek-baru
sekat8 dev                 # runtime Sekat8 yang menjalankan dev server
sekat8 start               # atau start produksi
sekat8 stop                # hentikan server
```

Untuk template non-Sekat8 (Node, PHP, Electron, dll.), `sekat init` menyalin
template + menjalankan langkah pasang masing-masing (mis. `npm install` untuk
Electron/Node/React Native), lalu mencetak cara menjalankannya. Perintah
`sekat8 ...` hanya berlaku untuk proyek runtime Sekat8.

## Kebersihan Template

Sumber template diambil dari folder keluarga Sekat, tetapi **bukan salinan
menyeluruh**. Folder berikut **wajib dikecualikan** saat menyalin template agar
proyek baru tidak membawa build artifact dan data runtime:

- `node_modules/`, `.expo/`
- `build/`, `dist/` (mis. installer `.exe`, `.tar.gz` hasil `sekat8 package`)
- `vendor/storage/` (log, mail, uploads, cache pada template PHP)
- `.git/`, `.env`, `*.log`, `*.lock`

Dengan pengecualian ini, template `Sekat8/example` (yang memuat ~124 MB folder
`dist/`) dan `Backend/PHP` (yang memuat `vendor/storage/` berisi log & unggahan)
tetap aman dipakai sebagai sumber tanpa membawa sampah ke proyek pengguna.

## Penggunaan

`sekat` dapat dipanggil secara global. Jalankan perintah berikut dari direktori
tempat Anda ingin membuat proyek:

```powershell
cd "D:\SekatFramework\Sekat8\example"
sekat init
```

Setelah `sekat init` dijalankan, akan muncul pilihan template:

```
sekat init
 -> 1. Aplikasi Sekat8
    2. Backend Node
    3. Backend PHP
    4. Desktop Electron
    5. Mobile React Native
    6. Website Node SSR
    7. Website Javascript
```

Pilih salah satu sesuai kebutuhan Anda dengan mengetik angkanya lalu tekan
**Enter**. Saat ini **opsi 3 (Backend PHP)** sudah aktif: ia otomatis
menjalankan `sekat install` (mengunduh kerangka PHP) ke folder saat ini, dengan
progress bar 0% hingga 100%. Opsi lain baru tersedia sebagai placeholder.

### `sekat info`

Menampilkan informasi tentang CLI dan lingkungan Sekat yang terpasang, seperti
versi CLI, sistem operasi, versi runtime `sekat8` (bila terpasang), dan versi
proyek Sekat di folder saat ini (bila ada).

```powershell
sekat info
```

## Membangun dari Source

CLI ditulis dalam C++17 dengan satu proyek CMake. Dari akar repo:

```text
cmake -S CLI -B CLI/build
cmake --build CLI/build --config Release
```

Dari folder yang berisi `sekat.exe`:

```text
sekat install --global
```

Proyek baru, di folder kosong:

```text
sekat install
sekat db
sekat migrate
sekat serve
```
