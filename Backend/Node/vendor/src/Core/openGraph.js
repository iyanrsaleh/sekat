import { siteTitle } from './settings.js';

/** Tag berbagi untuk jejaring sosial. Padanan App\Core\OpenGraph. */
export async function ogBlock(values) {
  const title = (values.title ?? '').trim();
  const description = ((values.description ?? '').trim()) || title;
  const url = (values.url ?? '').trim();
  const type = (values.type ?? 'website').trim();
  const image = (values.image ?? '').trim();
  const site = (values.site_name ?? '').trim() || (await siteTitle());
  const locale = (values.locale ?? '').trim() || 'id_ID';

  let html = '';
  if (url) html += `<link rel="canonical" href="${e(url)}">\n`;

  html += meta('property', 'og:type', type)
    + meta('property', 'og:locale', locale)
    + meta('property', 'og:site_name', site)
    + meta('property', 'og:title', title)
    + meta('property', 'og:description', description);

  if (url) html += meta('property', 'og:url', url);

  html += meta('name', 'twitter:card', image ? 'summary_large_image' : 'summary')
    + meta('name', 'twitter:title', title)
    + meta('name', 'twitter:description', description);

  if (image) {
    html += meta('property', 'og:image', image)
      + meta('property', 'og:image:alt', title)
      + meta('name', 'twitter:image', image);
  }

  const articleMeta = { section: 'article:section', published: 'article:published_time', modified: 'article:modified_time', author: 'article:author' };
  for (const [key, property] of Object.entries(articleMeta)) {
    const value = (values[key] ?? '').trim();
    if (value) html += meta('property', property, value);
  }

  return html;
}

export async function ogEnsure(html, pageUrl) {
  if (html.includes('property="og:title"') || !/<\/head>/i.test(html)) return html;

  let title = '';
  const titleMatch = /<title>([\s\S]*?)<\/title>/i.exec(html);
  if (titleMatch) title = decodeEntities(stripTags(titleMatch[1])).trim();

  let description = '';
  const descMatch = /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i.exec(html)
    ?? /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i.exec(html);
  if (descMatch) description = decodeEntities(descMatch[1]).trim();

  if (!description) {
    const pMatch = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(html);
    if (pMatch) description = decodeEntities(stripTags(pMatch[1])).trim().replace(/\s+/g, ' ');
  }

  if (description.length > 180) {
    description = description.slice(0, 177).trimEnd() + '…';
  }

  const block = await ogBlock({ title, description, url: pageUrl, type: 'website' });
  return html.replace(/<\/head>/i, block + '</head>');
}

function meta(attribute, name, content) {
  return `<meta ${attribute}="${e(name)}" content="${e(content)}">\n`;
}

function e(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function stripTags(value) {
  return value.replace(/<[^>]*>/g, '');
}

function decodeEntities(value) {
  return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}
