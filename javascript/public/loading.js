/**
 * Spinner saat pindah rute. Dipicu dari event `route:before`/`route:after`
 * yang sudah dipancarkan Router — tidak perlu ubah kernel sama sekali.
 * Munculnya ditunda 150ms supaya halaman yang render instan (home/form/task)
 * tidak kedip; halaman yang fetch API (news) baru kelihatan spinner-nya.
 */
export function setupLoading(app) {
  let timer = null;
  let el = null;

  const clear = () => {
    clearTimeout(timer);
    el?.remove();
    el = null;
  };

  app.on('route:before', () => {
    clear();
    timer = setTimeout(() => {
      const view = app.root?.querySelector(':scope > [data-sekat-view]');
      if (!view) return;
      el = document.createElement('div');
      el.className = 'spinner';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-label', 'Memuat...');
      // replaceChildren, bukan append — kalau cuma ditambahkan, spinner nongkrong
      // DI BAWAH konten halaman sebelumnya (yang belum diganti sampai mount()
      // jalan), jadi gampang luput kelihatan kalau konten lama itu panjang.
      view.replaceChildren(el);
    }, 150);
  });

  // route:after → mount() sudah replaceChildren konten asli, spinner otomatis
  // ketimpa. route:notFound → mount() TIDAK dipanggil, jadi spinner harus
  // dilepas manual di sini atau akan nyangkut selamanya.
  app.on('route:after', clear);
  app.on('route:notFound', clear);
}
