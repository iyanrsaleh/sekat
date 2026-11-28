/**
 * Menu navigasi — <a href> biasa (bukan data-link/hash: tidak ada JS client
 * di proyek ini, jadi pindah halaman lewat request HTTP baru, bukan router).
 * Rute yang belum ada di app/routes.js (mis. /docs) sengaja tidak dicantumkan.
 */
export function nav(routeName) {
  const items = [
    ['home', '/', 'Beranda'],
    ['form', '/form', 'Form'],
    ['dialog', '/dialog', 'Dialog'],
    ['navigation', '/navigation', 'Navigasi'],
    ['news', '/news', 'News'],
    ['task', '/task/42', 'Task #42']
  ];
  return `
    <nav class="navbar is-light" role="navigation" aria-label="Navigasi utama">
      <div class="navbar-brand">
        <span class="navbar-item"><strong>◈ Sekat UI (SSR)</strong></span>
      </div>
      <div class="navbar-menu is-active">
        <div class="navbar-start">
          ${items.map(([name, href, label]) => `
          <a class="navbar-item${name === routeName ? ' is-active has-text-weight-bold' : ''}" href="${href}">${label}</a>`).join('')}
        </div>
      </div>
    </nav>`;
}
