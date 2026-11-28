/**
 * Barrel untuk halaman: satu pintu masuk ke utilitas kernel dan resource API
 * yang terdaftar di `public/api.js`. Halaman cukup impor dari './index.js'.
 */
export { escapeHTML, slugify, bindActions } from '../../src/index.js';
export { getPhotos } from '../api.js';
