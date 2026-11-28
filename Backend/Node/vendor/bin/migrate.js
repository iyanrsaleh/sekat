import { readFileSync, existsSync, mkdirSync, globSync } from 'node:fs';
import { join } from 'node:path';
import mysql from 'mysql2/promise';
import { ROOT } from '../bootstrap.js';
import { databaseConfig } from '../config/database.js';
import { modelList, models } from '../config/models.js';
import { Database } from '../src/Core/database.js';
import { syncSchema, syncForeignKeys } from '../src/Core/schema.js';

/**
 * Padanan vendor/bin/migrate.php:
 *   node vendor/bin/migrate.js
 * 1. Membuat database bila belum ada.
 * 2. Menjalankan file SQL manual di vendor/database/migrations (kalau ada).
 * 3. Menyinkronkan tabel dari tiap Model (Schema::sync — buat tabel/kolom baru).
 */
const connection = await mysql.createConnection({
  host: databaseConfig.host,
  port: databaseConfig.port,
  user: databaseConfig.username,
  password: databaseConfig.password,
});

await connection.query(
  `CREATE DATABASE IF NOT EXISTS \`${databaseConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
);
console.log(`Database siap: ${databaseConfig.database}`);
await connection.query(`USE \`${databaseConfig.database}\``);

await connection.query(`CREATE TABLE IF NOT EXISTS migrations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  filename VARCHAR(191) NOT NULL,
  applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_filename (filename)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4`);

const [appliedRows] = await connection.query('SELECT filename FROM migrations');
const applied = appliedRows.map((row) => row.filename);

const migrationsDir = join(ROOT, 'vendor/database/migrations');
if (!existsSync(migrationsDir)) mkdirSync(migrationsDir, { recursive: true });
const files = globSync(join(migrationsDir, '*.sql')).sort();

let ran = 0;
for (const file of files) {
  const name = file.split(/[/\\]/).pop();
  if (applied.includes(name)) continue;
  await connection.query(readFileSync(file, 'utf8'));
  await connection.query('INSERT INTO migrations (filename) VALUES (?)', [name]);
  ran++;
  console.log(`migration: ${name}`);
}
console.log(ran === 0 ? 'Tidak ada migration manual baru.' : `Selesai: ${ran} migration manual.`);

await connection.end();

const database = Database.fromConfig(databaseConfig);

for (const model of modelList) {
  const result = await syncSchema(database, model);
  const status = result.created ? 'dibuat' : 'diperiksa';
  const extra = [];
  if (result.columns.length > 0) extra.push(`kolom baru: ${result.columns.join(', ')}`);
  if (result.indexes.length > 0) extra.push(`unique baru: ${result.indexes.join(', ')}`);
  console.log(`tabel ${model.table()} (${status})${extra.length ? ' - ' + extra.join('; ') : ''}`);
}

for (const model of modelList) {
  const added = await syncForeignKeys(database, model, (name) => {
    const found = models[name];
    if (!found) throw new Error(`Model "${name}" tidak terdaftar di vendor/config/models.js`);
    return found;
  });
  for (const constraint of added) console.log(`relasi: ${constraint}`);
}

process.exit(0);
