export { EventBus } from './events.js';
export { ModuleRegistry } from './registry.js';
export { Store, createStore } from './store.js';
export { createHttp, HttpError } from './http.js';
export { createResource } from './resource.js';
export { slugify } from './slug.js';
export { deepMerge, escapeHTML } from './utils.js';
/**
 * bindActions DOM-only (butuh addEventListener di elemen nyata) — diekspor
 * di sini cuma supaya public/pages/index.js (barrel yang disalin apa adanya
 * dari sekatjs) tetap bisa di-import tanpa diubah. Tidak pernah DIPANGGIL
 * di server: setupX(app) di tiap halaman tidak pernah dieksekusi di sini,
 * cuma default export (render) yang dipanggil.
 */
export { bindActions } from './actions.js';

export const version = '1.0.0';
