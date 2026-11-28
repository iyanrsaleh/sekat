import { createServer } from 'node:http';
import { ROOT } from './vendor/bootstrap.js';
import { createRequestHandler } from './vendor/public/index.js';

/**
 * Satu pintu masuk: padanan gabungan index.php (bootstrap) + .htaccess
 * (reverse proxy semua request ke index.php). Node tidak punya Apache di
 * depan, jadi proses ini SENDIRI yang jadi web server-nya — tidak ada
 * .htaccess/rewrite rule terpisah.
 */
const PORT = process.env.PORT ? Number(process.env.PORT) : 8000;

const handler = await createRequestHandler(ROOT);

createServer(handler).listen(PORT, () => {
  console.log(`Sekat Backend (Node) -> http://127.0.0.1:${PORT}/`);
});
