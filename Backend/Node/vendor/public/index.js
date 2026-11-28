import { Router } from '../src/Core/router.js';
import { Request } from '../src/Core/request.js';
import { handleError } from '../src/Core/errorHandler.js';
import { buildRouter } from '../config/routes.js';
import { appConfig } from '../config/app.js';
import { serveStaticAsset } from '../src/Core/staticAssets.js';
import { join } from 'node:path';

/**
 * Padanan vendor/public/index.php: header keamanan + router. Beda dari PHP:
 * di sini TIDAK ada alur installer interaktif (/install, EnvironmentWriter) —
 * keputusan sadar, lihat README.md §"Yang sengaja tidak dibuat". Konfigurasi
 * cukup lewat .env (atau environment proses) + `node vendor/bin/migrate.js`.
 */
export async function createRequestHandler(root) {
  const router = new Router();
  buildRouter(router, root);
  const publicDir = join(root, 'public');

  return async function handleRequest(req, res) {
    try {
      const request = await Request.capture(req);
      applySecurityHeaders(res, request.path());

      // File fisik (CSS/JS/gambar) disajikan apa adanya, tidak lewat router —
      // padanan RewriteCond %{REQUEST_FILENAME} -f di .htaccess PHP.
      const asset = serveStaticAsset(publicDir, request.path());
      if (asset) {
        res.writeHead(200, { 'Content-Type': asset.contentType });
        res.end(asset.body);
        return;
      }

      const response = await router.dispatch(request);
      response.send(res);
    } catch (error) {
      const response = handleError(error, appConfig.debug, join(root, 'vendor/storage/logs'));
      response.send(res);
    }
  };
}

function applySecurityHeaders(res, path) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

  if (path === '/signin' || path === '/signup') {
    // Google menolak tombol masuk bila origin tidak ikut terkirim; same-origin
    // menghapus Referer ke accounts.google.com.
    res.setHeader('Referrer-Policy', 'no-referrer-when-downgrade');
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: https:; "
      + "style-src 'self' 'unsafe-inline' https://accounts.google.com; script-src 'self' https://accounts.google.com; "
      + "frame-src https://accounts.google.com; connect-src 'self' https://accounts.google.com; "
      + "base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  } else if (path.startsWith('/dashboard')) {
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: https:; "
      + "style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline'; "
      + "font-src 'self' https: data:; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  } else {
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; style-src 'self'; "
      + "script-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  }
}
