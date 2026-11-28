import { code, p, note, table } from './helpers.js';

export default {
  id: 'mulai-cepat',
  title: 'Mulai cepat',
  body: `
    ${p('Sekat UI adalah kernel: halaman dan komponen kamu susun sendiri sebagai modul JavaScript biasa. Tidak ada build step wajib dan tidak ada CSS bawaan.')}
    ${code(`
import { UISekat } from './src/index.js';

const app = new UISekat({
  root: '#app',
  theme: 'auto',
  routes: [
    { path: '/', name: 'home', render: () => '<h1>Halo</h1>' },
    { path: '/task/:id', name: 'task', render: ({ params }) => '<h1>Task ' + params.id + '</h1>' }
  ]
}).init();

app.on('route:after', ({ name }) => console.log('pindah ke', name));
    `)}
    ${table(['Ekspor', 'Fungsi'], [
      ['<code>UISekat</code>', 'Root aplikasi: lifecycle, config, tema, store, HTTP, router, dialog.'],
      ['<code>Router</code>', 'Pencocokan path, parameter, query, guard, lazy load.'],
      ['<code>Store</code>', 'State reaktif dengan path titik, event <code>change</code>, persistensi opsional.'],
      ['<code>createHttp</code>', 'Pembungkus <code>fetch</code>: JSON otomatis, timeout, token, hook, error.'],
      ['<code>createResource</code>', 'Cache resource API, dedupe request, invalidate, refresh, TTL.'],
      ['<code>version</code>', 'Versi kernel Sekat UI saat ini.']
    ])}
    ${note('Semua ekspor tersedia dari <code>src/index.js</code>. Layer aplikasi demo ada di <code>public/</code>.')}
  `
};
