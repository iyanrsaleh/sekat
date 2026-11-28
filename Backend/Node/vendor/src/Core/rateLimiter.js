import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Membatasi jumlah request per key (IP + path). Padanan App\Core\RateLimiter. */
export class RateLimiter {
  #directory;

  constructor(directory) {
    this.#directory = directory;
  }

  /** true = boleh lanjut, false = sudah melewati batas. */
  allow(key, max, windowSeconds) {
    const file = this.#path(key);
    const now = Math.floor(Date.now() / 1000);
    let state = { start: now, count: 0 };

    if (existsSync(file)) {
      try {
        const decoded = JSON.parse(readFileSync(file, 'utf8'));
        if (decoded && typeof decoded.start === 'number' && typeof decoded.count === 'number') {
          const elapsed = now - decoded.start;
          if (elapsed >= 0 && elapsed < windowSeconds) {
            state = { start: decoded.start, count: decoded.count };
          }
        }
      } catch {
        // file corrupt — mulai ulang jendela
      }
    }

    state.count += 1;
    writeFileSync(file, JSON.stringify(state));

    return state.count <= max;
  }

  #path(key) {
    if (!existsSync(this.#directory)) mkdirSync(this.#directory, { recursive: true });
    const hash = createHash('sha256').update(key).digest('hex');
    return join(this.#directory, `${hash}.json`);
  }
}
