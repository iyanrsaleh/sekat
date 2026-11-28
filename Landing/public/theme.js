const MODES = ['auto', 'light', 'dark'];
const ICONS = { auto: '◐', light: '☀', dark: '☾' };
const LABELS = { auto: 'otomatis', light: 'terang', dark: 'gelap' };
const STORAGE_KEY = 'sekat-landing-theme';

/** Tombol siklus tema: auto → terang → gelap → auto. */
export function setupTheme(app) {
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  const icon = button.querySelector('.theme-icon');

  const apply = (mode) => {
    app.setTheme(mode);
    if (icon) icon.textContent = ICONS[mode];
    button.setAttribute('aria-label', `Tema ${LABELS[mode]} — klik untuk ganti`);
    button.setAttribute('title', `Tema: ${LABELS[mode]}`);
  };

  let stored = null;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch { /* storage opsional */ }

  apply(MODES.includes(stored) ? stored : app.config.theme);

  button.addEventListener('click', () => {
    const next = MODES[(MODES.indexOf(app.config.theme) + 1) % MODES.length];
    apply(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* storage opsional */ }
  });
}
