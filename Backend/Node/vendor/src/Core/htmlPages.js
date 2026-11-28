import { existsSync, realpathSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Memetakan path URL ke berkas HTML di bawah satu folder. Padanan App\Core\HtmlPages.
 * public/<nama>.html menang atas public/<nama>/index.html.
 */
export function locatePage(root, urlPath) {
  root = root.replace(/\\/g, '/').replace(/\/+$/, '');
  const segments = splitSegments(urlPath);
  if (segments === null) return null;

  const relative = segments.join('/');
  const candidates = relative === ''
    ? [{ file: join(root, 'index.html'), directory: '' }]
    : [
        { file: join(root, `${relative}.html`), directory: parentDir(relative) },
        { file: join(root, relative, 'index.html'), directory: relative },
      ];

  let rootReal;
  try {
    rootReal = realpathSync(root).replace(/\\/g, '/').replace(/\/+$/, '');
  } catch {
    return null;
  }

  for (const candidate of candidates) {
    if (!existsSync(candidate.file)) continue;
    let real;
    try {
      real = realpathSync(candidate.file).replace(/\\/g, '/');
    } catch {
      continue;
    }
    if (!real.startsWith(rootReal + '/')) continue;
    return { file: real, directory: candidate.directory };
  }

  return null;
}

function splitSegments(urlPath) {
  urlPath = urlPath.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (urlPath === '') return [];
  const clean = [];
  for (const segment of urlPath.split('/')) {
    if (segment === '' || segment === '.' || segment === '..') return null;
    if (!/^[a-z0-9_-]+$/i.test(segment)) return null;
    clean.push(segment);
  }
  return clean;
}

function parentDir(relative) {
  const slash = relative.lastIndexOf('/');
  return slash === -1 ? '' : relative.slice(0, slash);
}
