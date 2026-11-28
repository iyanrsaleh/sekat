import { docsSections, defaultSectionId, findSection } from './registry.js';

/**
 * Halaman dokumentasi. Tiap bagian punya URL sendiri:
 *   #/docs/mulai-cepat
 *   #/docs/routing
 *   #/docs/resource-api
 * ...
 * `/docs` tanpa bagian akan diarahkan ke bagian pertama oleh setupDocs().
 */
export default function docsPage({ params } = {}) {
  const active = findSection(params?.section);
  const index = docsSections.indexOf(active);
  const previous = docsSections[index - 1];
  const next = docsSections[index + 1];

  return `
    <div class="container py-5">
      <header class="mb-5">
        <p class="is-size-7 has-text-weight-semibold has-text-link">
          DOKUMENTASI / <span class="has-text-grey">${active.title.toUpperCase()}</span>
        </p>
        <h1 class="title is-2 mb-2">Panduan penggunaan Sekat UI</h1>
        <p class="subtitle is-6 has-text-grey">
          Referensi singkat untuk kernel <code>src/</code> dan pola layer aplikasi di
          <code>public/</code> — mulai dari membuat app, routing, state, HTTP, sampai
          resource API dengan cache terpusat.
        </p>
        <div class="buttons">
          <a class="button is-primary" href="#/" data-link>Lihat demo</a>
          <a class="button is-light" href="#/news" data-link>Contoh resource API</a>
        </div>
      </header>

      <div class="columns">
        <aside class="column is-3">
          <nav class="box docs-toc" aria-label="Daftar isi dokumentasi">
            <p class="menu-label">Daftar isi</p>
            <ul class="menu-list">
              ${docsSections.map((section) => `
                <li>
                  <a
                    class="docs-toc-link${section.id === active.id ? ' is-active' : ''}"
                    href="#/docs/${section.id}"
                    data-link
                    ${section.id === active.id ? 'aria-current="page"' : ''}
                  >${section.title}</a>
                </li>`).join('')}
            </ul>
          </nav>
        </aside>

        <div class="column is-9">
          <section
            class="box docs-section"
            id="${active.id}"
            aria-labelledby="${active.id}-title"
          >
            <h2 class="title is-4" id="${active.id}-title">${active.title}</h2>
            ${active.body}
          </section>

          <nav class="level mt-4" aria-label="Navigasi antar bagian dokumentasi">
            <div class="level-left">
              ${previous ? `
                <a class="button" href="#/docs/${previous.id}" data-link>
                  ← ${previous.title}
                </a>` : ''}
            </div>
            <div class="level-right">
              ${next ? `
                <a class="button is-primary" href="#/docs/${next.id}" data-link>
                  ${next.title} →
                </a>` : ''}
            </div>
          </nav>
        </div>
      </div>
    </div>`;
}

/**
 * `/docs` dan slug yang tidak dikenal diarahkan ke bagian pertama supaya URL
 * selalu menunjuk ke halaman dokumentasi yang konkret.
 */
export function setupDocs(app) {
  app.on('page:init', ({ name }) => {
    if (name !== 'docs') return;

    const path = app.router.getPath().replace(/\/+$/, '') || '/';
    if (path === '/docs') {
      app.router.navigate(`/docs/${defaultSectionId}`, { replace: true });
      return;
    }

    const section = path.startsWith('/docs/') ? path.slice('/docs/'.length) : '';
    if (!docsSections.some((item) => item.id === section)) {
      app.router.navigate(`/docs/${defaultSectionId}`, { replace: true });
    }
  });
}
