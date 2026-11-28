import { bindActions } from './index.js';

const featureCards = [
  ['Kerangka, bukan komponen jadi', 'Markup (button, card, navbar, tabs, accordion, popup, modal) kamu tulis sendiri sebagai HTML — JS cuma mengaktifkan perilakunya lewat data-*, style dari framework CSS pilihanmu (di demo ini: Bulma).'],
  ['Router + lifecycle', 'Routing berbasis hash atau history, parameter rute, guard, dan event page:init / route:after.'],
  ['Tema terpusat', 'setTheme() cuma memasang atribut data-theme — kamu yang tentukan artinya lewat CSS (dark mode Bulma sendiri, misalnya).'],
  ['Tanpa dependency', 'Vanilla JavaScript, CSS standar, dan tooling Node.js tanpa paket eksternal.']
];

export default function home() {
  return {
    title: 'Sekat UI — Framework UI minimal untuk web, mobile web, dan PWA',
    description: 'Kernel JS vanilla: routing, state, HTTP, event bus, dan resource cache — tanpa CSS atau komponen bawaan. Markup dan style kamu tulis sendiri.',
    html: `
    <div class="container py-5">
      <section class="demo-hero box">
        <h1 class="title">Framework UI untuk web, mobile web, dan PWA.</h1>
        <p class="subtitle has-text-grey">HTML mengatur struktur, CSS mengatur tampilan, JavaScript mengatur perilaku.</p>
        <div class="buttons">
          <a class="button is-primary" href="/form">Contoh form</a>
          <button type="button" class="button" data-action="navigate-with-state">Navigate + kirim data ke Task</button>
        </div>
      </section>

      <div class="columns is-multiline mt-5">
        ${featureCards.map(([title, body]) => `
          <div class="column is-half">
            <div class="box">
              <h2 class="title is-5">${title}</h2>
              <p class="has-text-grey is-size-7">${body}</p>
            </div>
          </div>`).join('')}
      </div>

      <div class="box mt-5">
        <h2 class="title is-5">Inisialisasi</h2>
        <pre class="demo-code">const app = new UISekat({ root: '#app', theme: 'auto', routes }).init();
app.router.navigate('/form');
app.router.navigate('/task/99', { state: { catatan: 'dikirim dari halaman lain' } });
app.dialog.alert('Hello World');
app.on('page:init', ({ name }) => console.log(name));</pre>
      </div>

    </div>`
  };
}

/**
 * Wiring tombol halaman ini — dipasang sekali dari main.js, cuma jalan saat
 * rute "home" yang lagi tampil.
 */
export function setupHome(app) {
  app.on('page:init', ({ name, element }) => {
    if (name !== 'home') return;
    bindActions(element, {
      // Navigasi terprogram ke rute LAIN sambil kirim data — bukan lewat
      // parameter URL, tapi lewat history.pushState (dibaca sebagai
      // context.state di taskPage, lihat public/pages/task.js).
      'navigate-with-state': () => {
        app.router.navigate('/task/99', {
          state: {
            catatan: 'Dikirim dari Beranda lewat app.router.navigate()',
            waktu: new Date().toLocaleTimeString('id-ID')
          }
        });
      }
    });
  });
}
