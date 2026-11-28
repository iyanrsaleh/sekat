/**
 * Animasi reveal saat elemen masuk viewport — versi SPA.
 * Dijalankan ulang setiap rute selesai dirender (route:after), karena elemen
 * .card/.project/.status-list li/.code-card dibuat ulang tiap kali navigasi.
 * CSS-nya: .reveal { opacity:0; transform:... } → .reveal.is-visible tampil.
 */
const SELECTOR = '.card, .project, .status-list li, .code-card';

export function setupReveal(app) {
  let observer = null;

  const revealAll = (items) => {
    items.forEach((el) => el.classList.add('is-visible'));
  };

  const observe = () => {
    const items = document.querySelectorAll(SELECTOR);
    if (!('IntersectionObserver' in window)) {
      revealAll(items);
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      }, { threshold: 0.12 });
    }
    items.forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  };

  app.on('route:after', observe);
  app.on('route:notFound', observe);
}
