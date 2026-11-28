import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Hanya 3 hal statis yang proyek ini punya: manifest, service worker, dan
 * script registrasinya — bukan static file server umum. Ditaruh di root
 * proyek (bukan public/, yang di sini berarti "modul halaman server-side",
 * bukan "folder yang diekspos ke browser") karena scope service worker
 * harus mencakup root (`/`), dan manifest/sw konvensinya disajikan di root.
 *
 * .replace: fileURLToPath('..') menyertakan trailing separator, bikin cek
 * startsWith(root + sep) di bawah selalu salah (separator dobel) — dibuang
 * sekali di sini supaya perbandingannya konsisten.
 */
const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[/\\]+$/, '');
const assetsRoot = join(root, 'assets');

const MIME = {
  '.webmanifest': 'application/manifest+json',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

// Pathname persis -> file tetap, bukan hasil join() dari input pathname —
// jadi tidak ada permukaan serangan path traversal untuk 3 nama tetap ini
// sama sekali, beda dari /assets/* di bawah yang memang perlu join+cek batas.
const EXACT_FILES = {
  '/manifest.webmanifest': join(root, 'manifest.webmanifest'),
  '/sw.js': join(root, 'sw.js'),
  '/sw-register.js': join(root, 'sw-register.js')
};

async function resolveFile(pathname) {
  const exact = EXACT_FILES[pathname];
  if (exact) {
    const info = await stat(exact).catch(() => null);
    return info?.isFile() ? exact : null;
  }

  if (!pathname.startsWith('/assets/')) return null;
  const safePath = normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, '');
  const target = join(root, safePath);
  // Batasnya assetsRoot, BUKAN root proyek — tanpa ini, "/assets/../package.json"
  // tetap lolos cek startsWith(root) karena package.json juga ada di dalam root.
  if (target !== assetsRoot && !target.startsWith(assetsRoot + sep)) return null;
  const info = await stat(target).catch(() => null);
  return info?.isFile() ? target : null;
}

/** Null kalau pathname bukan salah satu aset statis di atas — biar server.js lanjut ke routing SSR. */
export async function serveStatic(pathname) {
  const file = await resolveFile(pathname);
  if (!file) return null;
  return {
    body: await readFile(file),
    contentType: MIME[extname(file).toLowerCase()] ?? 'application/octet-stream'
  };
}
