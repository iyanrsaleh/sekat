import { EventBus, Store, createHttp, createDialog } from '../src/index.js';

/**
 * Peran sama seperti UISekat di sekatjs, tapi tanpa root/tema/DOM — itu
 * semua konsep web yang tidak relevan di RN. `app.dialog` butuh `app` dibuat
 * dulu (untuk prompt() di Android lewat app.events), jadi dibuat terakhir.
 */
export function createApp({ state = {}, http = {} } = {}) {
  const app = {};
  app.events = new EventBus();
  app.store = new Store(state);
  app.http = createHttp(http);
  app.dialog = createDialog(app);
  return app;
}
