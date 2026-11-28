import { escapeHTML } from './index.js';

export default function taskPage({ params, state }) {
  return {
    title: `Task #${params.id} — Sekat UI`,
    description: `Detail task #${params.id} — contoh rute dengan parameter dinamis (/task/:id) di Sekat UI.`,
    html: `
    <div class="container py-5">
      <h1 class="title">Task #${params.id}</h1>
      <div class="box">
        <p class="has-text-grey">Rute <code>/task/:id</code> menerima parameter <strong>id = ${params.id}</strong>.</p>
        ${state ? `
          <p class="has-text-grey is-size-7 mt-3 mb-1">Data dikirim lewat <code>navigate(path, { state })</code>:</p>
          <pre class="demo-code">${escapeHTML(JSON.stringify(state, null, 2))}</pre>` : ''}
        <a class="button mt-3" href="/">Kembali ke beranda</a>
      </div>
    </div>`
  };
}
