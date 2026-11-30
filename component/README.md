# component/

Enam tema komponen UI — CSS siap pakai + demo HTML, untuk diinstal ke proyek Sekat UI lewat
`sekat component --name <tema>` (lihat [`CLI/README.md`](../CLI/README.md) §`sekat component`).

| Tema | ID | Gaya |
|---|---|---|
| `Face` | `face` | Facebook / Meta |
| `Fluen` | `fluen` | Fluent (Microsoft) |
| `Git` | `git` | GitHub |
| `Gnumix` | `gnumix` | GNOME / Unix |
| `IDE` | `ide` | Code editor |
| `Mcbook` | `mcbook` | macOS |

## Struktur tiap tema

```text
<Tema>/
  components/   CSS murni, flat, satu file per komponen (button.css, dialog.css, dst.)
  html/         Demo statis per komponen (<link> ke components/*.css saja, tanpa JS)
  js/           TIDAK dipasang oleh sekat component — lihat "Status" di bawah
  react/        TIDAK dipasang oleh sekat component — lihat "Status" di bawah
```

## Status — apa yang aman dipakai

| Bagian | Status | Kenapa |
|---|---|---|
| `components/*.css` | **Aman** | CSS murni, tidak terikat framework apa pun — cocok prinsip Sekat (kernel tidak mengirim CSS, developer pilih sendiri). |
| `html/*.html` | **Aman** | Demo statis, cuma `<link>` ke CSS di atas. Berguna sebagai referensi markup. |
| `js/*.js`, `react/*.js` | **Belum bisa dipakai** | Dibuat untuk sistem lama yang sudah tidak ada (`import ... from "Nxdom"`, `route.register(...)` ala "nxdom route", widget `AndroTv` yang tidak eksis di repo ini) — bukan kontrak Sekat (`render(ctx)` untuk web, primitif `react-native` asli untuk mobile lewat `'Sekat'` di `reactnative/app/native.js`). Sumber impor sudah dibetulkan jadi `from "Sekat"`, tapi mayoritas identifier yang diimpor (`NxButtons`, `NxInput`, `Avatar`, `Switch`, `Spinner`, `JsonView`, `TouchableOpacity`) tetap tidak diekspor `'Sekat'`. Perlu rewrite logika per komponen, dievaluasi satu per satu. |

`index.html` di root folder ini (judul lama "Nexa — Component Libraries") cuma galeri statis
lintas-tema buat pratinjau cepat (link ke `<Tema>/html/index.html` masing-masing) — tidak
dipakai `sekat component`, aman dibuka langsung di browser kalau mau lihat semua demo
sekaligus.

## Cara pakai

```powershell
cd javascript        # atau electron/, nodejs/, Backend/PHP, Backend/Node
sekat component --name face
```

Instal **rata** (tanpa subfolder per-tema) ke lokasi sesuai jenis proyek — lihat
[`CLI/README.md`](../CLI/README.md) §`sekat component` untuk tabel lengkap tujuan tiap jenis
proyek dan aturan "satu tema per proyek, pasang lagi = ganti, bukan tumpuk".

## Menambah tema baru

Tiru struktur tema yang sudah ada (`components/`, `html/` minimal; `js/`/`react/` opsional,
boleh dikosongkan kalau tidak langsung ditulis sesuai kontrak Sekat). Daftarkan ID barunya di
`kThemes[]` di [`CLI/src/component.cpp`](../CLI/src/component.cpp) supaya `sekat component`
mengenalinya.
