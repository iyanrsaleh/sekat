import { UISekat, version } from 'sekat';
import { createRoutes } from './routes.js';
import { setupDocs } from './docs/index.js';
import { setupNav, setupScroll } from './nav.js';
import { setupReveal } from './reveal.js';
import { setupCopy } from './copy.js';
import { setupPwa } from './pwa.js';
import { setupTheme } from './theme.js';
import { setupLoading } from './loading.js';

// Router mode "hash" (default kernel): nol konfigurasi server, jalan di static
// host mana pun. Landing page ini app-layer biasa — kernel cuma menyediakan
// routing, state, HTTP, event, cache, dan dialog.
let app;
app = new UISekat({
  root: '#app',
  theme: 'auto',
  routes: createRoutes()
}).init();

const versionEl = document.querySelector('[data-app-version]');
if (versionEl) versionEl.textContent = `Sekat JS v${version}`;

setupDocs(app);
setupNav(app);
setupScroll();
setupReveal(app);
setupCopy();
setupPwa(app);
setupTheme(app);
setupLoading(app);
