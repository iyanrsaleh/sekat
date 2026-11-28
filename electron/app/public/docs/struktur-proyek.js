import { code, p, note, table } from './helpers.js';

export default {
  id: 'struktur-proyek',
  title: 'Struktur proyek',
  body: `
    ${p('Pemisahan yang dipakai demo ini: <code>src/</code> adalah kernel yang tidak tahu fitur aplikasi, <code>public/</code> adalah layer aplikasi yang mendaftarkan halaman dan resource.')}
    ${code(`
index.html                 entry point + navbar + stylesheet
public/main.js             buat app, pasang route, panggil setup fitur
public/routes.js           daftar rute
public/api.js              pendaftaran resource API demo
public/pages/index.js      barrel halaman (utilitas kernel + resource API)
public/pages/*.js          satu file per halaman
public/docs/               halaman dokumentasi, satu file per bagian
src/                       kernel Sekat UI
assets/css/style.css       CSS demo (bukan bawaan framework)
    `)}
    ${table(['Lokasi', 'Boleh berisi'], [
      ['<code>src/</code>', 'Kemampuan generik yang bisa dipakai ulang: router, store, HTTP, resource, dialog.'],
      ['<code>public/</code>', 'Hal spesifik aplikasi demo: rute, halaman, resource API, tema, loading.'],
      ['<code>assets/</code>', 'CSS dan ikon milik demo. Kernel tidak mengirim CSS apa pun.']
    ])}
    ${note('App desktop Electron ini tidak menyertakan PWA (manifest, service worker, tombol Install) — Electron sudah jadi installer native sendiri. Lihat README.md proyek ini.', 'is-info')}

    ${p('<strong>Khusus <code>public/docs/</code> (halaman yang kamu baca sekarang):</strong> satu bagian = satu file, route-nya dibuat otomatis, bukan ditulis manual satu-satu di <code>public/routes.js</code>.')}

    ${table(['Berkas', 'Isinya'], [
      ['<code>public/docs/&lt;id&gt;.js</code>', 'Satu bagian = satu file, <code>export default { id, title, body }</code>.'],
      ['<code>public/docs/registry.js</code>', 'Array <code>docsSections</code> — urutan di sini = urutan daftar isi & tombol sebelumnya/berikutnya.'],
      ['<code>public/docs/index.js</code>', '<code>docsPage()</code> merender bagian aktif; <code>setupDocs()</code> redirect <code>/docs</code> dan slug tak dikenal ke bagian pertama.'],
      ['<code>public/routes.js</code>', '<code>docsRoutes</code> generate satu <code>{ path: \`/docs/\${section.id}\` }</code> per entri <code>docsSections</code> — tidak ada route yang ditulis manual.']
    ])}

    ${p('Menambah bagian dokumentasi baru cukup 2 langkah:')}

    ${code(`
// 1. public/docs/nama-bagian.js
import { code, p } from './helpers.js';
export default {
  id: 'nama-bagian',
  title: 'Judul di daftar isi',
  body: \`\${p('Isi penjelasan...')}\`
};

// 2. public/docs/registry.js — import lalu masukkan ke array di posisi yang diinginkan
import namaBagian from './nama-bagian.js';
export const docsSections = [
  ...,
  namaBagian
];
    `)}

    ${note('Tidak ada langkah ketiga — routes.js tidak perlu disentuh sama sekali, karena <code>docsRoutes</code> di sana cuma <code>.map()</code> dari array <code>docsSections</code>.', 'is-success')}
  `
};
