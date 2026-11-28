import home from './pages/home.js';
import statusPage from './pages/status.js';
import notFound from './pages/not-found.js';
import docsPage from './docs/index.js';
import { docsSections } from './docs/registry.js';

/** Satu rute eksplisit per bagian dokumentasi proyek. */
const docsRoutes = docsSections.map((section) => ({
  path: `/docs/${section.id}`,
  name: 'docs',
  render: () => docsPage({ params: { section: section.id } })
}));

export function createRoutes() {
  return [
    { path: '/', name: 'home', render: home },
    { path: '/docs', name: 'docs', render: docsPage },
    ...docsRoutes,
    { path: '/status', name: 'status', render: statusPage },
    { path: '*', name: 'not-found', render: notFound }
  ];
}
