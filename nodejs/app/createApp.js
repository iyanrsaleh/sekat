import { EventBus } from '../src/events.js';
import { Store } from '../src/store.js';
import { createHttp } from '../src/http.js';

/**
 * Versi headless UISekat — cukup store + http (keduanya portable), TANPA
 * router/page/dialog (DOM-only, tidak relevan untuk render di server).
 * `events` tetap ada karena Store sendiri extends EventBus (dipakai internal
 * untuk emit 'change'), bukan karena server butuh event lifecycle halaman.
 */
export function createApp({ state = {}, http = {} } = {}) {
  const app = {};
  app.events = new EventBus();
  app.store = new Store(state);
  app.http = createHttp(http);
  return app;
}
