/**
 * Barrel untuk halaman: satu pintu masuk ke utilitas kernel dan resource API
 * yang terdaftar di `public/api.js`. Dipetakan sebagai "sekat/pages" lewat
 * import map di index.html — halaman cukup `import ... from 'sekat/pages'`.
 */
export { escapeHTML, slugify, bindActions } from 'sekat';
export { getPhotos } from '../api.js';
