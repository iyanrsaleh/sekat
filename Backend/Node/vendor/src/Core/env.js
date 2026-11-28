import { readFileSync, existsSync } from 'node:fs';

/**
 * Nilai .env untuk proses ini. Padanan App\Core\Env di backend PHP.
 *
 * Beda dari PHP: Node tidak punya masalah putenv() lintas-thread (satu proses
 * Node = satu aplikasi), jadi aman menaruh nilai ke process.env langsung.
 * Urutan baca tetap sama: key di .env (termasuk yang sengaja dikosongkan) >
 * environment proses (process.env, mis. env panel hosting) > default.
 */
let values = null;

export function loadEnv(file) {
  values = existsSync(file) ? parse(readFileSync(file, 'utf8')) : {};
  for (const [key, value] of Object.entries(values)) {
    process.env[key] = value;
  }
}

export function env(key, fallback = null) {
  if (values !== null && Object.prototype.hasOwnProperty.call(values, key)) {
    const value = values[key];
    return value === '' ? fallback : value;
  }

  const value = process.env[key];
  return value === undefined || value === '' ? fallback : value;
}

export function parse(content) {
  const out = {};
  for (let line of content.split(/\r?\n/)) {
    line = line.trim();
    if (line === '' || line.startsWith('#')) continue;
    const split = line.indexOf('=');
    if (split === -1) continue;
    const key = line.slice(0, split).trim();
    let value = line.slice(split + 1).trim();
    if (key === '') continue;
    if (value.length >= 2 && (value[0] === '"' || value[0] === "'") && value.endsWith(value[0])) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}
