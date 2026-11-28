import home from '../public/pages/home.js';
import formPage from '../public/pages/form.js';
import dialogPage from '../public/pages/dialog.js';
import navigationPage from '../public/pages/navigation.js';
import taskPage from '../public/pages/task.js';
import newsPage from '../public/pages/news.js';
import newsDetailPage from '../public/pages/news-detail.js';
import notFound from '../public/pages/not-found.js';

/**
 * Padanan public/routes.js di sekatjs, dipangkas ke rute yang render()-nya
 * murni (tidak butuh app.router/app.dialog SAAT render — itu semua di
 * setupX(app), yang tidak pernah dipanggil di server). `/docs/*` sengaja
 * belum ikut di versi awal ini — bisa ditambah satu-satu seperti News kalau
 * dibutuhkan, tanpa ubah apa pun di sini.
 *
 * Beda dari versi client: di sini `app` SUDAH ada duluan (dibuat sinkron di
 * server.js sebelum createRoutes dipanggil), jadi tidak perlu trik getter
 * `getApp()` seperti di public/routes.js (yang ada karena `app` baru selesai
 * dibuat SETELAH routes-nya sendiri terpasang, akibat UISekat butuh routes
 * di constructor).
 */
export function createRoutes(app) {
  return [
    { path: '/', name: 'home', render: home },
    { path: '/form', name: 'form', render: formPage },
    { path: '/dialog', name: 'dialog', render: dialogPage },
    { path: '/navigation', name: 'navigation', render: navigationPage },
    { path: '/news', name: 'news', render: () => newsPage(app) },
    { path: '/news/:slug', name: 'news-detail', render: ({ params }) => newsDetailPage(app, params.slug) },
    { path: '/task/:id', name: 'task', render: taskPage },
    { path: '*', name: 'not-found', render: notFound }
  ];
}
