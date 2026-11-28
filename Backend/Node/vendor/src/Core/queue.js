import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync, renameSync, globSync } from 'node:fs';
import { join, basename } from 'node:path';

/** Antrian job berbasis file: pending -> working -> selesai/failed. Padanan App\Core\Queue. */
let directory = null;

export function setQueueDirectory(dir) {
  directory = dir.replace(/[/\\]+$/, '');
}

export function queuePush(type, payload = {}) {
  const dir = ensureDir('pending');
  const id = randomBytes(16).toString('hex');
  const path = join(dir, `${id}.json`);
  const body = { id, type, payload, attempts: 0, created_at: new Date().toISOString() };
  writeFileSync(path, JSON.stringify(body));
  return id;
}

export function queueClaim() {
  const pending = ensureDir('pending');
  const working = ensureDir('working');
  const files = globSync(join(pending, '*.json')).sort();

  for (const file of files) {
    const target = join(working, basename(file));
    try {
      renameSync(file, target);
    } catch {
      continue;
    }

    let data;
    try {
      data = JSON.parse(readFileSync(target, 'utf8'));
    } catch {
      data = null;
    }

    if (!data || !data.id || !data.type) {
      try { unlinkSync(target); } catch { /* noop */ }
      continue;
    }

    data.attempts = (data.attempts ?? 0) + 1;
    data.path = target;
    data.payload = typeof data.payload === 'object' && data.payload !== null ? data.payload : {};
    writeFileSync(target, JSON.stringify(data));
    return data;
  }

  return null;
}

export function queueDone(job) {
  const path = jobPath(job);
  if (path && existsSync(path)) unlinkSync(path);
}

export function queueFail(job, error = '') {
  const path = jobPath(job);
  if (!path || !existsSync(path)) return;
  let data;
  try {
    data = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    data = {};
  }
  data.failed_at = new Date().toISOString();
  data.error = error;
  writeFileSync(join(ensureDir('failed'), basename(path)), JSON.stringify(data));
  try { unlinkSync(path); } catch { /* noop */ }
}

export function queuePendingCount() {
  return globSync(join(ensureDir('pending'), '*.json')).length;
}

function root() {
  if (directory === null) throw new Error('Queue directory belum diset.');
  return directory;
}

function ensureDir(name) {
  const dir = join(root(), name);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return dir;
}

function jobPath(job) {
  if (job?.path) return job.path;
  if (job?.id) {
    const candidate = join(ensureDir('working'), `${job.id}.json`);
    return existsSync(candidate) ? candidate : null;
  }
  return null;
}
