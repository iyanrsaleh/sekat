import { escapeHTML } from 'sekat';

/** Helper markup kecil, dipakai semua file bagian dokumentasi. */
export const code = (source) => `<pre class="demo-code">${escapeHTML(source.trim())}</pre>`;

export const p = (html) => `<p class="is-size-7 has-text-grey mb-3">${html}</p>`;

export const note = (html, variant = 'is-info') =>
  `<div class="notification ${variant} is-light is-size-7">${html}</div>`;

export const table = (headers, rows) => `
  <div class="table-container">
    <table class="table is-fullwidth is-size-7">
      <thead><tr>${headers.map((header) => `<th>${header}</th>`).join('')}</tr></thead>
      <tbody>
        ${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
  </div>`;
