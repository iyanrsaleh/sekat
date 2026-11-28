import mulaiCepat from './mulai-cepat.js';
import strukturProyek from './struktur-proyek.js';
import routing from './routing.js';
import navigasi from './navigasi.js';
import stateEvent from './state-event.js';
import httpClient from './http-client.js';
import resourceApi from './resource-api.js';
import dialog from './dialog.js';
import pwa from './pwa.js';
import deployment from './deployment.js';
import utilitas from './utilitas.js';

/**
 * Urutan daftar isi = urutan array ini. Satu bagian = satu file.
 * Tambah bagian baru: buat file, lalu impor dan letakkan di posisi yang diinginkan.
 */
export const docsSections = [
  mulaiCepat,
  strukturProyek,
  routing,
  navigasi,
  stateEvent,
  httpClient,
  resourceApi,
  dialog,
  pwa,
  deployment,
  utilitas
];

export const defaultSectionId = docsSections[0].id;

export function findSection(id) {
  return docsSections.find((section) => section.id === id) ?? docsSections[0];
}
