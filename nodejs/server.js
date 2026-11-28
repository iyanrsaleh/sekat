import { createServer } from 'node:http';
import { createApp } from './app/createApp.js';
import { createRoutes } from './app/routes.js';
import { createMatcher } from './app/matchRoute.js';
import { layout } from './app/layout.js';
import { normalize, sitemap, robotsTxt } from './app/seo.js';
import { serveStatic } from './app/static.js';

/**
 * Peran sama seperti public/main.js di sekatjs (bikin app, pasang routes),
 * tapi di sini "navigasi" adalah satu request HTTP, bukan klik. Belum ada
 * hydration (kirim balik <script type="module"> client) — itu langkah
 * lanjutan, bukan bagian wajib SSR; lihat README.md. File ini sengaja
 * cuma jadi "lem" HTTP — markup navbar ada di app/nav.js, shell HTML di
 * app/layout.js, SEO (title/meta/sitemap/robots) di app/seo.js.
 */
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const app = createApp();
const routes = createRoutes(app);
const match = createMatcher(routes);

const server = createServer(async (request, response) => {
  try {
    const { pathname, search } = new URL(request.url ?? '/', 'http://localhost');
    // Host asli dari header request (bukan "localhost" bawaan parsing di atas)
    // supaya canonical/sitemap/robots.txt menyebut domain sesungguhnya saat deploy.
    const origin = `${request.headers['x-forwarded-proto'] ?? 'http'}://${request.headers.host ?? `localhost:${PORT}`}`;

    if (pathname === '/robots.txt') {
      response.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
      response.end(robotsTxt(origin));
      return;
    }
    if (pathname === '/sitemap.xml') {
      response.writeHead(200, { 'content-type': 'application/xml; charset=utf-8' });
      response.end(sitemap(origin));
      return;
    }

    const asset = await serveStatic(pathname);
    if (asset) {
      response.writeHead(200, { 'content-type': asset.contentType });
      response.end(asset.body);
      return;
    }

    const found = match(pathname);
    const ctx = {
      path: pathname,
      params: found?.params ?? {},
      query: Object.fromEntries(new URLSearchParams(search)),
      state: null
    };
    const page = normalize(found.route.name, await found.route.render(ctx));
    const status = found.route.name === 'not-found' ? 404 : 200;
    response.writeHead(status, { 'content-type': 'text/html; charset=utf-8' });
    response.end(layout(found.route.name, `${origin}${pathname}`, page));
  } catch (error) {
    response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    response.end(`500 Internal Server Error: ${error.message}`);
  }
});

server.listen(PORT, () => {
  console.log(`SSR server -> http://localhost:${PORT}/`);
});
