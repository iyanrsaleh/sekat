import { code, p, note, table } from './helpers.js';

export default {
  id: 'routing',
  title: 'Routing',
  body: `
    ${p('Router mendukung mode <code>hash</code> (default, nol konfigurasi server) dan <code>history</code> (URL asli, butuh rewrite rule server).')}
    ${code(`
const routes = [
  { path: '/', name: 'home', render: homePage },
  { path: '/news/:slug', name: 'news-detail', render: ({ params }) => detailPage(params.slug) },
  {
    path: '/admin',
    name: 'admin',
    render: adminPage,
    beforeEnter: ({ state }) => state?.user?.admin === true
  },
  {
    path: '/docs',
    name: 'docs',
    load: () => import('./docs/index.js')
  }
];
    `)}
    ${table(['Field / konteks', 'Keterangan'], [
      ['<code>path</code>', 'Pola rute. <code>:nama</code> menjadi parameter, <code>*</code> menangkap sisa path.'],
      ['<code>name</code>', 'Nama rute, dipakai event <code>page:init</code> dan <code>route:after</code>.'],
      ['<code>render(ctx)</code>', 'Mengembalikan string HTML atau <code>Node</code>.'],
      ['<code>beforeEnter(ctx)</code>', 'Guard. Kembalikan <code>false</code> untuk membatalkan navigasi.'],
      ['<code>load()</code>', 'Lazy load modul halaman; hasilnya di-cache oleh router.'],
      ['<code>ctx.params</code>', 'Parameter path, mis. <code>{ slug: "judul" }</code>.'],
      ['<code>ctx.query</code>', 'Query string sebagai objek.'],
      ['<code>ctx.state</code>', 'Data dari <code>navigate(path, { state })</code>, ikut back/forward.'],
      ['<code>ctx.path</code>', 'Path aktif tanpa query.']
    ])}
    ${code(`
<a class="button" href="#/news" data-link>Ke News</a>

app.router.navigate('/task/99', { state: { dari: 'beranda' } });
app.router.navigate('/news', { replace: true });
app.router.back();
    `)}
    ${note('Klik <code>&lt;a data-link&gt;</code> ditangani otomatis oleh Router. Pakai <code>app.router.navigate()</code> kalau navigasi dipicu kode, misalnya setelah submit form atau konfirmasi dialog.')}
  `
};
