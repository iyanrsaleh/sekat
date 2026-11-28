import { code, p, table } from './helpers.js';

export default {
  id: 'utilitas',
  title: 'Utilitas',
  body: `
    ${p('Fungsi kecil yang tidak bergantung pada UI, semuanya diekspor dari <code>src/index.js</code>.')}
    ${table(['Fungsi', 'Keterangan'], [
      ['<code>escapeHTML(value)</code>', 'Escape <code>&amp; &lt; &gt; " \'</code> sebelum menaruh data pengguna ke HTML.'],
      ['<code>slugify(text)</code>', 'Ubah teks menjadi slug URL, mis. untuk parameter <code>/news/:slug</code>.'],
      ['<code>bindActions(root, handlers)</code>', 'Delegasi klik <code>data-action</code> dengan satu listener.'],
      ['<code>deepMerge(target, source)</code>', 'Merge objek bersarang tanpa memutasi input.'],
      ['<code>resolveElement(root, scope?)</code>', 'Cari elemen dari selector atau terima Node langsung.'],
      ['<code>nextFrame(fn)</code>', 'Jalankan callback di frame berikutnya (fallback <code>setTimeout</code>).']
    ])}
    ${code(`
import { escapeHTML, slugify, bindActions } from './pages/index.js';

const judul = escapeHTML('<script>alert(1)</script>');
const slug = slugify('Judul Berita Hari Ini'); // 'judul-berita-hari-ini'

bindActions(element, {
  hapus: async (event) => {
    const id = event.target.closest('[data-id]').dataset.id;
    if (await app.dialog.confirm('Hapus item?')) await hapusItem(app, id);
  }
});
    `)}
  `
};
