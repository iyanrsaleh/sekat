import { code, p, note, table } from './helpers.js';

export default {
  id: 'navigasi',
  title: 'Navigasi & aksi',
  body: `
    ${p('Demo di <code>public/pages/navigation.js</code> menunjukkan dua cara pindah halaman: <code>data-link</code> yang deklaratif, dan <code>data-action</code> yang memanggil <code>app.router.navigate()</code> dari kode.')}
    ${table(['Cara', 'Kapan dipakai'], [
      ['<code>&lt;a href="#/news" data-link&gt;</code>', 'Navigasi biasa. Router menangani klik otomatis, tanpa kode tambahan.'],
      ['<code>data-action</code> + <code>bindActions()</code>', 'Ada logika sebelum pindah: validasi, konfirmasi dialog, kirim state, atau keputusan tujuan.'],
      ['<code>app.router.navigate()</code>', 'Navigasi terprogram dari kode, misalnya setelah submit form atau setelah aksi async selesai.']
    ])}
    ${p('Halaman mendeklarasikan tombol dengan atribut <code>data-action</code>, lalu <code>setupNavigation()</code> memasang handler-nya. Pemasangan dicek lewat <code>page:init</code> supaya hanya aktif saat halaman navigasi yang tampil.')}
    ${code(`
// public/pages/navigation.js
import { bindActions } from './index.js';

export default function navigationPage() {
  return \`
    <div class="container py-5">
      <button type="button" class="button" data-action="go-news">Ke News</button>
      <button type="button" class="button is-warning" data-action="go-task-confirm">
        Konfirmasi dulu, baru ke Task
      </button>
    </div>\`;
}

export function setupNavigation(app) {
  app.on('page:init', ({ name, element }) => {
    if (name !== 'navigation') return;

    bindActions(element, {
      'go-news': () => app.router.navigate('/news'),

      'go-task-confirm': async () => {
        const ok = await app.dialog.confirm('Lanjutkan ke halaman Task?');
        if (ok) {
          app.router.navigate('/task/1', { state: { dari: 'tombol konfirmasi' } });
        }
      }
    });
  });
}
    `)}
    ${note('<code>bindActions(root, handlers)</code> memakai satu listener delegasi untuk semua <code>[data-action]</code> di dalam <code>root</code>, bukan satu listener per tombol. Handler menerima event klik, jadi bisa membaca <code>event.target.closest(...)</code> bila butuh data tambahan.')}
    ${p('Daftarkan setup-nya sekali di <code>public/main.js</code>; event <code>page:init</code> yang memastikan handler hanya terpasang pada halaman yang tepat:')}
    ${code(`
// public/main.js
import { setupNavigation } from './pages/navigation.js';

setupNavigation(app);
    `)}
    ${p('Untuk mengirim data ke halaman tujuan, gunakan opsi <code>state</code>. Nilainya dibaca sebagai <code>context.state</code> di <code>render()</code> dan ikut tombol back/forward browser.')}
    ${code(`
app.router.navigate('/task/42', {
  state: { dari: 'halaman navigasi', waktu: Date.now() }
});

// public/pages/task.js
export default function taskPage({ params, state }) {
  return '<h1>Task ' + params.id + '</h1>' +
    (state ? '<pre>' + JSON.stringify(state, null, 2) + '</pre>' : '');
}
    `)}
    ${note('Kalau navigasi cukup deklaratif, tetap pakai <code>&lt;a data-link&gt;</code>. Pakai <code>data-action</code> hanya saat ada keputusan atau efek samping yang harus dijalankan lebih dulu.')}
  `
};
