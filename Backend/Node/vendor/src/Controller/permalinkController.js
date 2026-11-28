import { readFileSync, existsSync } from 'node:fs';
import { CrudRepository } from '../Repository/crudRepository.js';
import { ogBlock } from '../Core/openGraph.js';
import { siteTitle } from '../Core/settings.js';
import { PageController } from './pageController.js';

/**
 * Satu segmen URL. Berkas public/<nama>.html tetap dilayani. Segmen yang
 * cocok dengan slug Model menampilkan halaman tautan, tanpa id. Padanan
 * App\Controller\PermalinkController.
 */
export class PermalinkController {
  #database;
  #models;
  #modelsByName;
  #publicDir;
  #templatePath;

  constructor(database, models, modelsByName, publicDir, templatePath) {
    this.#database = database;
    this.#models = models;
    this.#modelsByName = modelsByName;
    this.#publicDir = publicDir;
    this.#templatePath = templatePath;
  }

  async show(params, request) {
    const pages = new PageController(this.#publicDir);
    const page = String(params.page ?? '').replace(/[^a-z0-9_-]/gi, '');
    await this.#fillSlugs();

    if (page !== '' && pages.has(page)) return pages.show({ page }, request);

    const found = await this.#find(page.toLowerCase(), request);
    if (found === null) return pages.missing(request);

    if (!existsSync(this.#templatePath)) return pages.missing(request);

    let html = readFileSync(this.#templatePath, 'utf8');
    for (const [key, value] of Object.entries(found.replace)) {
      html = html.split(key).join(value);
    }

    return pages.html(html, request);
  }

  async #fillSlugs() {
    for (const model of this.#models) {
      if (!model.exposed() || !model.fields().slug) continue;
      await new CrudRepository(this.#database, model, this.#modelsByName, this.#publicDir).ensureSlugs();
    }
  }

  async #find(slug, request) {
    if (slug === '') return null;

    for (const model of this.#models) {
      if (!model.exposed() || !model.fields().slug || !model.fields().title) continue;

      let sql = `SELECT * FROM \`${model.table()}\` WHERE slug = :slug`;
      if (model.softDeletes()) sql += ' AND deleted_at IS NULL';

      const row = await this.#database.first(sql + ' LIMIT 1', { slug });
      if (row === null) continue;

      return { replace: await this.#markup(model, row, request) };
    }

    return null;
  }

  async #markup(model, row, request) {
    const title = String(row.title ?? '').trim();
    const description = excerpt(this.#text(model, row, ['body', 'content', 'description', 'excerpt']));
    const image = this.#absolute(this.#text(model, row, ['image', 'cover', 'thumbnail', 'picture']), request);
    const section = this.#text(model, row, ['category', 'section']);
    const author = await this.#author(row);
    const url = request.appOrigin() + '/' + String(row.slug ?? '');
    const published = isoDate(row.created_at);
    const modified = isoDate(row.updated_at ?? row.created_at);

    const values = {
      title, description, url, type: 'article', image,
      site_name: await siteTitle(), section, published, modified, author,
    };

    const linked = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description: description || title,
      datePublished: published,
      dateModified: modified,
      inLanguage: 'id-ID',
      mainEntityOfPage: url,
      publisher: { '@type': 'Organization', name: await siteTitle() },
    };
    if (section) linked.articleSection = section;
    if (author) linked.author = { '@type': 'Person', name: author };
    if (image) linked.image = [image];

    const json = JSON.stringify(linked).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/'/g, '\\u0027');

    return {
      __TITLE__: e(title),
      __DESCRIPTION__: e(description || title),
      __LIST__: e(model.resource()),
      __META__: (await ogBlock(values)) + `<script type="application/ld+json">${json}</script>`,
    };
  }

  #text(model, row, names) {
    const fields = model.fields();
    for (const name of names) {
      if (fields[name]) return String(row[name] ?? '').trim();
    }
    return '';
  }

  async #author(row) {
    const userId = Number(row.user_id ?? 0);
    if (userId <= 0) return '';
    const user = await this.#database.first('SELECT name FROM users WHERE id = :id LIMIT 1', { id: userId });
    return String(user?.name ?? '').trim();
  }

  #absolute(image, request) {
    if (!image) return '';
    if (/^https?:\/\//i.test(image)) return image;
    return request.appOrigin() + '/' + image.replace(/^\/+/, '');
  }
}

function excerpt(body) {
  const text = body.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (text.length <= 180) return text;
  return text.slice(0, 177).trimEnd() + '…';
}

function isoDate(value) {
  if (!value) return '';
  const time = new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(time.getTime()) ? '' : time.toISOString();
}

function e(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
