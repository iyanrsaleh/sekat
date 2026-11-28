const MODE = ['auto', 'light', 'dark'];
const ICON = { auto: '◐', light: '☀', dark: '☾' };

/** Tombol siklus tema: auto → light → dark → auto. */
export function setupTheme(app) {
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  button.addEventListener('click', () => {
    const next = MODE[(MODE.indexOf(app.config.theme) + 1) % MODE.length];
    app.setTheme(next);
    button.textContent = ICON[next];
  });
}
