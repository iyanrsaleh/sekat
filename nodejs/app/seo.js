/** Fallback judul/deskripsi untuk rute yang render()-nya belum dikirim versi { html, title, description }. */
const DEFAULT_META = {
  form: { title: 'Form — Sekat UI', description: 'Contoh form (input, radio, select, checkbox) di Sekat UI.' },
  dialog: { title: 'Dialog — Sekat UI', description: 'Contoh app.dialog.alert/confirm/prompt dan <dialog> native di Sekat UI.' },
  navigation: { title: 'Navigasi & aksi — Sekat UI', description: 'Contoh data-link vs data-action untuk navigasi di Sekat UI.' }
};

/**
 * Setiap halaman render() SEKARANG boleh balikin string (html polos, dipakai
 * form/dialog/navigation yang disalin apa adanya) ATAU objek
 * { html, title, description, noindex } untuk SEO per halaman — lihat
 * README.md §"SEO". Normalisasi di sini supaya server.js yang mutuskan,
 * bukan tiap halaman harus tahu format <title>/<meta> lengkap.
 */
export function normalize(routeName, result) {
  const meta = typeof result === 'string' ? { html: result } : result;
  const fallback = DEFAULT_META[routeName] ?? {};
  return {
    html: meta.html,
    title: meta.title ?? fallback.title ?? 'Sekat UI — SSR',
    description: meta.description ?? fallback.description ?? 'Demo Sekat UI yang dirender di server (SSR), tanpa client-side JS.',
    noindex: meta.noindex ?? false
  };
}

/** Path statis yang masuk sitemap. Rute dinamis (/task/:id, /news/:slug) sengaja tidak didaftarkan satu-satu — lihat README.md §"SEO". */
const STATIC_PATHS = ['/', '/form', '/dialog', '/navigation', '/news'];

export function sitemap(origin) {
  const urls = STATIC_PATHS.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(origin) {
  return `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`;
}
