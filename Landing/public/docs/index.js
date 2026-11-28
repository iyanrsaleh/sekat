import { docsSections, defaultSectionId, findSection } from './registry.js';

export default function docsPage({ params } = {}) {
  const active = findSection(params?.section);
  const index = docsSections.indexOf(active);
  const previous = docsSections[index - 1];
  const next = docsSections[index + 1];

  return `
    <section class="section wrap page-section docs-layout">
      <aside class="docs-side" aria-label="Daftar dokumentasi">
        <p class="docs-side-label">Dokumentasi</p>
        <nav class="docs-nav">
          ${docsSections.map((section) => `
            <a class="docs-nav-link${section.id === active.id ? ' is-active' : ''}"
               href="#/docs/${section.id}" data-link ${section.id === active.id ? 'aria-current="page"' : ''}>
              <span class="docs-nav-title">${section.title}</span>
              <span class="docs-nav-meta">${section.role}</span>
            </a>`).join('')}
        </nav>
      </aside>

      <article class="docs-main">
        <p class="eyebrow">Dokumentasi · ${active.role}</p>
        <h1>${active.title}</h1>
        <p class="section-lead">${active.lead}</p>
        <div class="docs-body">${active.body}</div>
        <nav class="docs-pager" aria-label="Navigasi dokumentasi">
          <div>${previous ? `<a class="btn btn-ghost" href="#/docs/${previous.id}" data-link>← ${previous.title}</a>` : ''}</div>
          <div>${next ? `<a class="btn btn-primary" href="#/docs/${next.id}" data-link>${next.title} →</a>` : ''}</div>
        </nav>
      </article>
    </section>
  `;
}

/** Redirect /docs ke bagian default dan jaga slug tidak dikenal. */
export function setupDocs(app) {
  app.on('page:init', ({ name }) => {
    if (name !== 'docs') return;
    const path = app.router.getPath().replace(/\/+$/, '') || '/';
    if (path === '/docs') {
      app.router.navigate(`/docs/${defaultSectionId}`, { replace: true });
      return;
    }
    const section = path.startsWith('/docs/') ? path.slice('/docs/'.length) : '';
    if (section && !docsSections.some((item) => item.id === section)) {
      app.router.navigate(`/docs/${defaultSectionId}`, { replace: true });
    }
  });
}
