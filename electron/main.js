import { app, BrowserWindow } from 'electron';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Demo web di app/ dipakai 100% ESM (import/export di mana-mana). Chromium
 * MENOLAK memuat <script type="module"> lewat protokol file:// (dianggap
 * origin unik, kena CORS) — jadi window Electron TIDAK bisa loadFile()
 * langsung ke app/index.html. Solusinya: jalankan server statis lokal kecil
 * (persis gaya scripts/dev.mjs lama di sekatjs) dan loadURL() ke situ.
 */

const root = fileURLToPath(new URL('./app', import.meta.url));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json'
};

async function resolveFile(urlPath) {
  const safePath = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^([/\\])+/, '');
  let target = join(root, safePath);
  if (target !== root && !target.startsWith(root + sep)) return null;
  let info = await stat(target).catch(() => null);
  if (info?.isDirectory()) {
    target = join(target, 'index.html');
    info = await stat(target).catch(() => null);
  }
  return info?.isFile() ? target : null;
}

function startServer() {
  return new Promise((resolve) => {
    const server = createServer(async (request, response) => {
      try {
        const file = await resolveFile(request.url ?? '/');
        if (!file) {
          response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
          response.end('404 Not Found');
          return;
        }
        const body = await readFile(file);
        response.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream' });
        response.end(body);
      } catch (error) {
        response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
        response.end(`500 ${error.message}`);
      }
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

let mainWindow = null;
let server = null;

async function createWindow() {
  server = await startServer();
  const { port } = server.address();

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadURL(`http://127.0.0.1:${port}/index.html`);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  server?.close();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
