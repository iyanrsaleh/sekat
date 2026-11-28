/**
 * Landingpage Sekat Framework
 * Satu file per potongan perilaku mandiri — sama seperti public/pwa.js, theme.js
 * di proyek JavaScript. Tanpa dependency, tanpa build step.
 */

function initTheme() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const key = 'sekat-landing-theme';
  const root = document.documentElement;
  const stored = (() => {
    try { return localStorage.getItem(key); } catch { return null; }
  })();
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = stored === 'light' || stored === 'dark' ? stored : (prefersDark ? 'dark' : 'light');

  const apply = (theme) => {
    root.dataset.theme = theme;
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
    btn.querySelector('.theme-icon').textContent = theme === 'dark' ? '☀' : '◐';
  };

  apply(initial);
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(key, next); } catch { /* storage tidak wajib */ }
  });
}

function initCopy() {
  const btn = document.getElementById('copy-btn');
  const code = document.getElementById('code-sample');
  if (!btn || !code) return;

  btn.addEventListener('click', async () => {
    const text = code.innerText;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Tersalin';
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      btn.textContent = 'Tersalin';
    }
    setTimeout(() => { btn.textContent = 'Salin'; }, 1600);
  });
}

function initReveal() {
  const items = document.querySelectorAll('.card, .project, .status-list li, .code-card');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  items.forEach((el) => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}

function init() {
  initTheme();
  initCopy();
  initReveal();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
