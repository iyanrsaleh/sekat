import { existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync, statSync, globSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { HttpException } from '../Core/httpException.js';
import { Response } from '../Core/response.js';

const MAX_BYTES = 2 * 1024 * 1024; // gambar
const MAX_DOC_BYTES = 5 * 1024 * 1024; // dokumen (PDF)

const MIME_TO_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'application/pdf': 'pdf' };

/**
 * Upload gambar/PDF sederhana. Nama file dibuat ulang; nama asli user dibuang.
 * Padanan App\Controller\UploadController. Beda dari PHP: mime disniff dari
 * byte asli file (bukan percaya Content-Type dari request) lewat sniffMime()
 * di bawah — padanan mime_content_type() PHP yang juga baca magic bytes.
 */
export class UploadController {
  #directory;

  constructor(directory) {
    this.#directory = directory;
  }

  async store(params, request) {
    return Response.json(await this.save(request), 201);
  }

  /** @returns {{name, year_month, url, mime, size}} */
  async save(request, allowedExtensions = null) {
    const file = request.file('file');
    if (file === null) throw new HttpException(422, 'FILE_REQUIRED', 'File wajib dikirim pada field "file"');

    const mime = sniffMime(file.data);
    if (!mime || !MIME_TO_EXT[mime]) throw new HttpException(422, 'FILE_TYPE_NOT_ALLOWED', 'Hanya PNG, JPEG, WEBP, atau PDF');

    const extension = MIME_TO_EXT[mime];
    if (allowedExtensions !== null && !allowedExtensions.includes(extension)) {
      throw new HttpException(422, 'FILE_TYPE_NOT_ALLOWED', `Hanya ${allowedExtensions.join('/').toUpperCase()}`);
    }

    const maxBytes = extension === 'pdf' ? MAX_DOC_BYTES : MAX_BYTES;
    const maxLabel = extension === 'pdf' ? '5 MB' : '2 MB';
    if (file.data.length > maxBytes) throw new HttpException(422, 'FILE_TOO_LARGE', `Ukuran file maksimal ${maxLabel}`);

    const name = randomBytes(16).toString('hex') + '.' + extension;
    const now = new Date();
    const yearMonth = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
    const dir = join(this.#directory, yearMonth);

    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

    try {
      writeFileSync(join(dir, name), file.data);
    } catch {
      throw new HttpException(500, 'UPLOAD_FAILED', 'Gagal menyimpan file');
    }

    return { name, year_month: yearMonth, url: `api/uploads/${yearMonth}/${name}`, mime, size: file.data.length };
  }

  async show(params) {
    const path = this.#resolve(params);
    if (path === null || !existsSync(path)) return Response.error('UPLOAD_NOT_FOUND', 'File tidak ditemukan', 404);
    return Response.file(readFileSync(path), mimeForExtension(path));
  }

  /** Daftar file upload (admin). */
  async index() {
    const items = [];
    for (const file of globSync(join(this.#directory, '*', '*', '*'))) {
      if (!statSync(file).isFile()) continue;
      const name = file.split(/[/\\]/).pop();
      const subdir = relative(this.#directory, file.slice(0, file.length - name.length - 1)).split(sep).join('/');
      const stat = statSync(file);
      items.push({ name, year_month: subdir, url: `api/uploads/${subdir}/${name}`, size: stat.size, mtime: stat.mtime.toISOString() });
    }
    return { items };
  }

  async destroy(params) {
    const path = this.#resolve(params);
    if (path === null || !existsSync(path)) return Response.error('UPLOAD_NOT_FOUND', 'File tidak ditemukan', 404);
    unlinkSync(path);
    return Response.noContent();
  }

  /** Memvalidasi parameter {year}/{month}/{name} dan mengembalikan path fisik. */
  #resolve(params) {
    const year = String(params.year ?? '');
    const month = String(params.month ?? '');
    const name = String(params.name ?? '');

    if (!/^\d{4}$/.test(year)) return null;
    if (!/^(0[1-9]|1[0-2])$/.test(month)) return null;
    if (!/^[a-f0-9]{32}\.(png|jpg|webp|pdf)$/.test(name)) return null;

    return join(this.#directory, year, month, name);
  }
}

function sniffMime(buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (buffer.length >= 4 && buffer.subarray(0, 4).toString('ascii') === '%PDF') return 'application/pdf';
  return null;
}

function mimeForExtension(path) {
  if (path.endsWith('.png')) return 'image/png';
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'image/jpeg';
  if (path.endsWith('.webp')) return 'image/webp';
  if (path.endsWith('.pdf')) return 'application/pdf';
  return 'application/octet-stream';
}
