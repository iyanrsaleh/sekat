import { UISekat, version } from 'sekat';
import { createRoutes } from './routes.js';
import { setupHome } from './pages/home.js';
import { setupForm } from './pages/form.js';
import { setupDialog } from './pages/dialog.js';
import { setupNavigation } from './pages/navigation.js';
import { setupDocs } from './docs/index.js';
import { setupPwa } from './pwa.js';
import { setupTheme } from './theme.js';
import { setupLoading } from './loading.js';

// Default mode "hash" — nol konfigurasi server, jalan di static host paling
// sederhana sekalipun. Mode "history" (URL asli, SEO-friendly) tersedia
// sebagai upgrade opsional — lihat README-1.md.
let app;
app = new UISekat({
  root: '#app',
  theme: 'auto',
  routes: createRoutes(() => app)
}).init();

document.getElementById('app-version').textContent = `Sekat UI v${version} — HTML · CSS · JS`;

setupHome(app);
setupForm(app);
setupDialog(app);
setupNavigation(app);
setupDocs(app);
setupPwa(app);
setupTheme(app);
setupLoading(app);
