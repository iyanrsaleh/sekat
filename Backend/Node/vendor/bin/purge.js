import { existsSync, globSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../bootstrap.js';
import { databaseConfig } from '../config/database.js';
import { Database } from '../src/Core/database.js';

/**
 * Padanan vendor/bin/purge.php: node vendor/bin/purge.js
 * - Token login/email kedaluwarsa atau sudah dipakai.
 * - File log lebih lama dari 14 hari.
 * - Cache kedaluwarsa (>1 jam) dan email outbox lama (>30 hari).
 */
const database = Database.fromConfig(databaseConfig);
const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

const deleted = await database.execute('DELETE FROM auth_tokens WHERE expires_at <= :now', { now });
console.log(`Token kedaluwarsa dihapus: ${deleted}`);

const emailDeleted = await database.execute('DELETE FROM email_tokens WHERE expires_at <= :now OR used_at IS NOT NULL', { now });
console.log(`Token email dibersihkan: ${emailDeleted}`);

const logDirectory = join(ROOT, 'vendor/storage/logs');
const logLimit = Date.now() - 14 * 24 * 60 * 60 * 1000;
let removed = 0;
if (existsSync(logDirectory)) {
  for (const log of globSync(join(logDirectory, 'app-*.log'))) {
    if (statSync(log).mtimeMs < logLimit) {
      unlinkSync(log);
      removed++;
    }
  }
}
console.log(`Log lama dihapus: ${removed}`);

let cacheRemoved = 0;
const cacheLimit = Date.now() - 60 * 60 * 1000;
const cacheDir = join(ROOT, 'vendor/storage/cache');
if (existsSync(cacheDir)) {
  for (const file of globSync(join(cacheDir, '*', '*.json'))) {
    if (statSync(file).mtimeMs < cacheLimit) {
      unlinkSync(file);
      cacheRemoved++;
    }
  }
}
console.log(`Cache kedaluwarsa dihapus: ${cacheRemoved}`);

let mailRemoved = 0;
const mailLimit = Date.now() - 30 * 24 * 60 * 60 * 1000;
const mailDir = join(ROOT, 'vendor/storage/mail');
if (existsSync(mailDir)) {
  for (const file of globSync(join(mailDir, '*.eml'))) {
    if (statSync(file).mtimeMs < mailLimit) {
      unlinkSync(file);
      mailRemoved++;
    }
  }
}
console.log(`Email outbox lama dihapus: ${mailRemoved}`);

process.exit(0);
