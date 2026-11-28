import { existsSync, mkdirSync, writeFileSync, unlinkSync, globSync, statSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { Response } from '../Core/response.js';
import { queuePendingCount } from '../Core/queue.js';

/** Padanan App\Controller\SystemController. */
export class SystemController {
  #database;
  #appConfig;
  #cacheDir;
  #queueDir;

  constructor(database, appConfig, cacheDir, queueDir) {
    this.#database = database;
    this.#appConfig = appConfig;
    this.#cacheDir = cacheDir;
    this.#queueDir = queueDir;
  }

  async ping() {
    return Response.json({ pong: true, time: new Date().toISOString() });
  }

  /** Cek hidup untuk pemantau uptime. Tanpa auth. HTTP 503 bila ada yang gagal. */
  async health() {
    const cacheWritable = writableDir(this.#cacheDir);
    let queueWritable = writableDir(this.#queueDir);

    let databaseOk = false;
    try {
      await this.#database.first('SELECT 1 AS ok');
      databaseOk = true;
    } catch {
      databaseOk = false;
    }

    let pending = 0;
    try {
      pending = queuePendingCount();
    } catch {
      queueWritable = false;
    }

    const ok = databaseOk && cacheWritable && queueWritable;

    return Response.json({
      ok,
      version: this.#appConfig.version ?? '',
      time: new Date().toISOString(),
      checks: { database: databaseOk, cache_writable: cacheWritable, queue_writable: queueWritable, queue_pending: pending },
    }, ok ? 200 : 503);
  }

  async notFound() {
    return Response.error('NOT_FOUND', 'Endpoint tidak ditemukan', 404);
  }

  /** Statistik ringkas (admin). */
  async stats() {
    const posts = Number((await this.#database.first('SELECT COUNT(*) AS total FROM posts WHERE deleted_at IS NULL'))?.total ?? 0);
    const users = Number((await this.#database.first('SELECT COUNT(*) AS total FROM users'))?.total ?? 0);

    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    const auditToday = Number((await this.#database.first(
      'SELECT COUNT(*) AS total FROM audit_logs WHERE created_at >= :day',
      { day: dayStart.toISOString().slice(0, 19).replace('T', ' ') },
    ))?.total ?? 0);

    const uploadsDir = join(this.#queueDir, '..', 'uploads');
    const uploadFiles = existsSync(uploadsDir) ? globSync(join(uploadsDir, '*', '*', '*')).filter((f) => statSync(f).isFile()) : [];
    const uploadSize = uploadFiles.reduce((sum, f) => sum + statSync(f).size, 0);

    const recentPosts = await this.#database.select('SELECT id, title, created_at FROM posts WHERE deleted_at IS NULL ORDER BY id DESC LIMIT 5');
    const recentAudit = await this.#database.select(
      `SELECT a.action, a.user_id, a.ip, a.created_at, u.email
       FROM audit_logs a LEFT JOIN users u ON u.id = a.user_id
       ORDER BY a.id DESC LIMIT 5`,
    );

    return Response.json({
      counts: { posts, users, audit_today: auditToday, uploads: uploadFiles.length, upload_bytes: uploadSize },
      recent_posts: recentPosts,
      recent_audit: recentAudit,
    });
  }
}

function writableDir(directory) {
  try {
    if (!existsSync(directory)) mkdirSync(directory, { recursive: true });
    const probe = join(directory, `.health-${randomBytes(4).toString('hex')}`);
    writeFileSync(probe, '1');
    unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}
