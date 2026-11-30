# Aturan kerja agen — component/

Berlaku untuk setiap perubahan di folder ini. Enam tema komponen UI (`Face`, `Fluen`, `Git`,
`Gnumix`, `IDE`, `Mcbook`) yang diinstal ke proyek Sekat UI lewat `sekat component --name
<tema>` (CLI di `../CLI/`). Baca `README.md` dulu untuk peta struktur dan tabel status tiap
bagian.

## Status tiap bagian — jangan asumsikan semua tema sama

| Bagian | Status |
|---|---|
| `<Tema>/components/*.css` | Aman, dipasang `sekat component` |
| `<Tema>/html/*.html` | Aman (demo statis), dipasang `sekat component` |
| `<Tema>/js/*.js`, `<Tema>/react/*.js` | **Rusak** — dari sistem lama (`Nxdom`/`AndroTv`/"nxdom route"), bukan kontrak Sekat. **Tidak** dipasang `sekat component`. |

Ini **sudah dievaluasi untuk semua 6 tema** (bukan cuma `Face`) — pola `js/`/`react/`-nya
identik lintas-tema (sama-sama digenerate dari `D:/templates/theme/<Nama>/...` yang sudah
tidak ada), jadi anggapan "rusak" berlaku ke semuanya, bukan cuma yang pernah dicek manual.

## Aturan yang mengikat

1. **Jangan membuat `sekat component` menginstal `js/`/`react/`** sampai logika komponennya benar-benar ditulis ulang ke kontrak Sekat (`render(ctx)` untuk web; primitif `react-native` asli — `View`, `Text`, `TextInput`, `Pressable`, `StyleSheet`, `Modal`, `ScrollView`, `Image`, `ActivityIndicator`, `BackHandler`, `SafeAreaView`, `ScreenLayout` — lewat `'Sekat'`, lihat `reactnative/app/native.js`) dan dievaluasi ulang satu per satu. Jangan cuma ganti nama impor (`from "Nxdom"` → `from "Sekat"`) dan menganggap selesai — itu baru langkah pertama, identifier yang diimpor juga harus benar-benar ada di `'Sekat'`.
2. **Tiap tema punya CSS sendiri dengan nilai warna/ukuran berbeda** (`button.css` di `Face` ≠ `button.css` di `Fluen`) tapi struktur file dan nama kelas sama persis lintas tema — kalau menulis ulang satu komponen `js/`/`react/`, pertimbangkan apakah fix-nya (bukan isi style-nya) berlaku untuk tema lain juga, supaya tidak mengerjakan 6x hal yang sama secara terpisah.
3. **Jangan tambah tema baru tanpa `components/*.css` yang valid** — itu satu-satunya bagian yang dijamin terpasang. Tema tanpa CSS sama sekali tidak ada gunanya diinstal `sekat component`.
4. **Daftarkan tema baru di `CLI/src/component.cpp`** (`kThemes[]`) — `sekat component` tidak otomatis mendeteksi folder baru di sini, harus didaftarkan manual.

## Yang tidak dilakukan

- Menghapus `js/`/`react/` yang rusak tanpa diminta — biarkan sebagai bahan rewrite nanti, jangan dibersihkan begitu saja.
- Mengubah `components/*.css`/`html/*.html` yang sudah terbukti aman tanpa alasan jelas.
- Refactor besar (mis. menyatukan struktur 6 tema jadi satu) yang tidak diminta.
- Memakai subagent untuk pekerjaan yang bisa dikerjakan di agen utama.

## Cara verifikasi

1. Perubahan CSS/HTML: buka `<Tema>/html/<komponen>.html` langsung di browser (statis, tidak butuh server).
2. Perubahan `js/`/`react/` (kalau mulai ditulis ulang): `node --check` untuk JS web; untuk React Native, uji nyata di proyek `reactnative/` (atau salinan `sekat init --template reactnative` di luar source tree) — jangan modal lolos sintaks, pastikan komponennya benar-benar render.
3. Perubahan yang memengaruhi `sekat component` sendiri (bukan isi `component/`): verifikasi di `CLI/` — lihat `CLI/AGENTS.md`.

## Git

Commit hanya bila diminta. Jangan `reset --hard`, `clean`, force push tanpa izin eksplisit.

## Bacaan

- `README.md` — peta tema, status tiap bagian, cara pakai.
- `../CLI/README.md` §`sekat component` — mekanisme instalasi, tabel tujuan per jenis proyek.
- `../CLI/AGENTS.md` — aturan kerja `sekat component` dari sisi CLI (`component.cpp`).
- `../reactnative/app/native.js` — daftar lengkap yang diekspor `'Sekat'`, acuan rewrite `react/*.js`.
