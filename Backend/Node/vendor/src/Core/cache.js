import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Cache file sederhana dengan namespace. Padanan App\Core\Cache.
 * Data disimpan sebagai JSON di storage/cache/{namespace}/{hash}.json.
 */
let directory = null;

export function setCacheDirectory(dir) {
  directory = dir.replace(/[/\\]+$/, '');
}

export function cacheRemember(namespace, key, ttlSeconds, callback) {
  const path = cachePath(namespace, key);

  if (existsSync(path)) {
    try {
      const data = JSON.parse(readFileSync(path, 'utf8'));
      if (data && typeof data.expires === 'number' && Date.now() / 1000 < data.expires) {
        return Promise.resolve(data.value);
      }
    } catch {
      // file corrupt — hitung ulang
    }
  }

  return Promise.resolve(callback()).then((value) => {
    writeFileSync(path, JSON.stringify({ expires: Date.now() / 1000 + ttlSeconds, value }));
    return value;
  });
}

export function cacheFlush(namespace) {
  if (directory === null) return;
  const dir = join(directory, safeNamespace(namespace));
  if (!existsSync(dir)) return;
  for (const file of readdirSync(dir)) {
    if (file.endsWith('.json')) unlinkSync(join(dir, file));
  }
}

function cachePath(namespace, key) {
  if (directory === null) throw new Error('Cache directory belum diset.');
  const dir = join(directory, safeNamespace(namespace));
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const hash = createHash('sha256').update(key).digest('hex');
  return join(dir, `${hash}.json`);
}

function safeNamespace(namespace) {
  return namespace.replace(/[\\/]|\.\./g, '_');
}
