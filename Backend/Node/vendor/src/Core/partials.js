import { existsSync, realpathSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';

const MAX_DEPTH = 5;

/**
 * Elemen dengan atribut partial="PATH" diganti isi file partial saat halaman
 * dikirim server. Padanan App\Core\Partials. Path dicegah keluar dari folder
 * web (realpath harus tetap di bawah baseDir/fallbackDir).
 */
export function renderPartials(html, baseDir, depth = 0, fallbackDir = null) {
  if (depth >= MAX_DEPTH) return html;

  return html.replace(/<([a-z][a-z0-9-]*)[^>]*\bpartial="([^"]+)"[^>]*>[\s\S]*?<\/\1>/gi, (match, _tag, path) => {
    let from = baseDir;
    let content = load(baseDir, path);

    if (content === null && fallbackDir !== null && fallbackDir !== baseDir) {
      content = load(fallbackDir, path);
      from = fallbackDir;
    }

    if (content === null) return match;
    return renderPartials(content, from, depth + 1, fallbackDir);
  });
}

function load(baseDir, path) {
  let root;
  try {
    root = realpathSync(baseDir);
  } catch {
    return null;
  }

  const resolvedPath = join(root, path.replace(/^[/\\]+/, ''));
  let resolved;
  try {
    resolved = realpathSync(resolvedPath);
  } catch {
    return null;
  }

  if (!resolved.startsWith(root + sep)) return null;
  if (!existsSync(resolved)) return null;

  try {
    return readFileSync(resolved, 'utf8');
  } catch {
    return null;
  }
}
