/** Sorot tautan navigasi yang cocok dengan rute aktif + reset scroll. */
export function setupNav(app) {
  const links = [...document.querySelectorAll('[data-nav]')];

  const sync = () => {
    const path = app.router.getPath();
    links.forEach((link) => {
      const base = link.dataset.nav;
      const active = base === '/' ? path === '/' : path === base || path.startsWith(`${base}/`);
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };

  app.on('route:after', () => {
    sync();
    window.scrollTo(0, 0);
  });
  app.on('route:notFound', sync);
}

/**
 * Scroll halus ke bagian dalam halaman yang sama.
 * Tautan seperti `<a href="#/" data-scroll="proyek">` TIDAK dianggap rute baru
 * oleh router (karena tanpa `data-link`) — handler ini yang mencegat klik dan
 * menggulirkan halaman ke elemen ber-id yang ditunjuk `data-scroll`.
 */
export function setupScroll() {
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-scroll]');
    if (!trigger) return;

    const id = trigger.dataset.scroll;
    if (!id) return;

    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
