import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './src/Core/env.js';

/**
 * Bootstrap bersama untuk server dan CLI (bin/*.js). Padanan vendor/bootstrap.php.
 * Mengembalikan root project (folder Backend/Node/).
 */
const root = dirname(dirname(fileURLToPath(import.meta.url)));

loadEnv(join(root, '.env'));

// Timezone proses disamakan ke Asia/Jakarta (sama seperti date_default_timezone_set
// di PHP) supaya semua Date di Node (format tanggal token, log, dsb) konsisten,
// terlepas dari timezone OS tempat proses ini berjalan.
process.env.TZ = 'Asia/Jakarta';

export const ROOT = root;
