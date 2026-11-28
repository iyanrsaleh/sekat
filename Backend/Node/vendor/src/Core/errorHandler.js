import { existsSync, mkdirSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { Response } from './response.js';
import { HttpException } from './httpException.js';

/**
 * Padanan App\Core\ErrorHandler. Beda dari PHP: tidak ada exception-handler
 * global proses (satu error di satu request tidak boleh mematikan server
 * Node yang melayani request lain) — dipanggil per-request dari pemanggil
 * router (vendor/public/index.js) lewat try/catch, bukan set_exception_handler.
 */
export function handleError(error, debug, logDirectory) {
  log(error, logDirectory);

  if (error instanceof HttpException) {
    return error.toResponse();
  }

  const message = debug ? error.message : 'Terjadi kesalahan pada server';
  return Response.error('INTERNAL_ERROR', message, 500);
}

function log(error, logDirectory) {
  try {
    if (!existsSync(logDirectory)) mkdirSync(logDirectory, { recursive: true });
    const line = `[${new Date().toISOString()}] ${error.constructor.name}: ${error.message}\n${error.stack ?? ''}\n`;
    const date = new Date().toISOString().slice(0, 10);
    appendFileSync(join(logDirectory, `app-${date}.log`), line);
  } catch {
    // jangan sampai gagal logging mematikan response error itu sendiri
  }
}
