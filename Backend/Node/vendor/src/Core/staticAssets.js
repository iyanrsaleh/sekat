import { existsSync, statSync, readFileSync, realpathSync } from 'node:fs';
import { join, extname, sep } from 'node:path';

/**
 * Menyajikan file statis nyata di bawah public/ (CSS/JS/gambar milik
 * frontend) persis seperti Apache di PHP: `RewriteCond %{REQUEST_FILENAME}
 * -f` membiarkan file fisik lewat apa adanya, tidak masuk ke router.
 * Node tidak punya itu otomatis, jadi dicek manual di sini SEBELUM
 * router.dispatch() — hanya untuk file (bukan .html, itu tetap lewat
 * PageController/DashboardController supaya title/partial/OG tetap jalan).
 */
const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

export function serveStaticAsset(publicDir, urlPath) {
  const ext = extname(urlPath).toLowerCase();
  if (ext === '' || ext === '.html') return null; // halaman tetap lewat PageController

  let rootReal;
  try {
    rootReal = realpathSync(publicDir).replace(/[/\\]+$/, '');
  } catch {
    return null;
  }

  const target = join(publicDir, urlPath);
  if (!existsSync(target) || !statSync(target).isFile()) return null;

  let real;
  try {
    real = realpathSync(target);
  } catch {
    return null;
  }

  if (real !== rootReal && !real.startsWith(rootReal + sep)) return null;

  return { body: readFileSync(real), contentType: MIME[ext] ?? 'application/octet-stream' };
}
