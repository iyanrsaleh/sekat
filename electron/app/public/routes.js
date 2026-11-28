import home from './pages/home.js';
import formPage from './pages/form.js';
import dialogPage from './pages/dialog.js';
import navigationPage from './pages/navigation.js';
import taskPage from './pages/task.js';
import newsPage from './pages/news.js';
import newsDetailPage from './pages/news-detail.js';
import docsPage from './docs/index.js';
import { docsSections } from './docs/registry.js';
import notFound from './pages/not-found.js';

/** Satu rute eksplisit per file bagian dokumentasi. */
const docsRoutes = docsSections.map((section) => ({
  path: `/docs/${section.id}`,
  name: 'docs',
  render: () => docsPage({ params: { section: section.id } })
}));

/**
 * @param {() => import('../src/app.js').UISekat} getApp
 *   News butuh app.http, tapi routes harus sudah ada sebelum `app` selesai
 *   dibuat — jadi diteruskan lewat getter, bukan nilai langsung.
 */
export function createRoutes(getApp) {
  return [
    { path: '/', name: 'home', render: home },
    { path: '/form', name: 'form', render: formPage },
    { path: '/dialog', name: 'dialog', render: dialogPage },
    { path: '/navigation', name: 'navigation', render: navigationPage },
    { path: '/news', name: 'news', render: () => newsPage(getApp()) },
    { path: '/news/:slug', name: 'news-detail', render: ({ params }) => newsDetailPage(getApp(), params.slug) },
    { path: '/docs', name: 'docs', render: docsPage },
    ...docsRoutes,
    { path: '/task/:id', name: 'task', render: taskPage },
    { path: '*', name: 'not-found', render: notFound }
  ];
}
