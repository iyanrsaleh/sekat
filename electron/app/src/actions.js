/**
 * Delegasi klik berdasarkan atribut `data-action` — satu listener, bukan
 * satu `querySelector().addEventListener()` per tombol. Murni DOM generik,
 * tidak tahu apa-apa soal komponen/markup tertentu.
 *
 * bindActions(element, {
 *   alert: (event) => {...},
 *   confirm: async (event) => {...}
 * });
 */
export function bindActions(root, handlers) {
  root.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    const handler = action && handlers[action];
    if (handler) handler(event);
  });
}
