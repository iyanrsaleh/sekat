import { existsSync } from 'node:fs';
import { HttpException } from '../Core/httpException.js';
import { checkRules } from '../Core/validator.js';

const RESERVED_SLUGS = ['api', 'assets', 'dashboard', 'vendor', 'deps', 'theme'];

/**
 * Repository generik untuk semua Model. Padanan App\Repository\CrudRepository.
 * `modelsByName` resolve string nama relasi ('User') -> objek Model, karena
 * relasi di Model Node ditulis sebagai string (lihat Model/post.js) bukan
 * referensi kelas langsung (hindari circular import antar-Model).
 */
export class CrudRepository {
  #database;
  #model;
  #modelsByName;
  #publicRoot;

  constructor(database, model, modelsByName, publicRoot) {
    this.#database = database;
    this.#model = model;
    this.#modelsByName = modelsByName;
    this.#publicRoot = publicRoot;
  }

  async all(withRelations = []) {
    const rows = await this.#database.select(`SELECT * FROM \`${this.#model.table()}\` ORDER BY id DESC`);
    const out = [];
    for (const row of rows) out.push(await this.#attach(this.#model.serialize(row), withRelations));
    return out;
  }

  async paginate(page = 1, perPage = 20, filters = {}, sort = 'id', order = 'desc', withRelations = [], publishedOnly = false) {
    const table = this.#model.table();
    page = Math.max(1, page);
    perPage = Math.min(100, Math.max(1, perPage));
    const offset = (page - 1) * perPage;

    const validSorts = [...this.#model.fieldNames(), 'id', 'created_at', 'updated_at'];
    sort = validSorts.includes(sort) ? sort : 'id';
    order = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    const { where, params } = this.#where(filters, publishedOnly);

    const totalRow = await this.#database.first(`SELECT COUNT(*) AS total FROM \`${table}\`${where}`, params);
    const total = Number(totalRow?.total ?? 0);

    const rows = await this.#database.select(
      `SELECT * FROM \`${table}\`${where} ORDER BY \`${sort}\` ${order} LIMIT ${perPage} OFFSET ${offset}`,
      params,
    );

    const items = [];
    for (const row of rows) items.push(await this.#attach(this.#model.serialize(row), withRelations));

    return {
      items,
      meta: { page, per_page: perPage, total, pages: perPage > 0 ? Math.ceil(total / perPage) : 0 },
    };
  }

  async find(id, withRelations = [], withDeleted = false) {
    let sql = `SELECT * FROM \`${this.#model.table()}\` WHERE id = :id`;
    if (this.#model.softDeletes() && !withDeleted) sql += ' AND deleted_at IS NULL';
    const row = await this.#database.first(sql, { id });
    return row === null ? null : this.#attach(this.#model.serialize(row), withRelations);
  }

  /** Baris yang boleh dibaca orang luar: status published dan sudah mencapai tanggal tayang. */
  async findPublished(id, withRelations = []) {
    if (!this.#model.fieldNames().includes('status')) return this.find(id, withRelations);

    let sql = `SELECT * FROM \`${this.#model.table()}\` WHERE id = :id AND status = 'published'`;
    if (this.#model.softDeletes()) sql += ' AND deleted_at IS NULL';
    if (this.#model.fieldNames().includes('published_at')) sql += ' AND (published_at IS NULL OR published_at <= NOW())';

    const row = await this.#database.first(sql, { id });
    return row === null ? null : this.#attach(this.#model.serialize(row), withRelations);
  }

  async create(input) {
    const data = await this.#withSlug(await this.#validated(input), input, null);
    const columns = Object.keys(data);
    const sql = `INSERT INTO \`${this.#model.table()}\` (\`${columns.join('`, `')}\`) VALUES (${columns.map((c) => ':' + c).join(', ')})`;

    try {
      await this.#database.execute(sql, data);
    } catch (error) {
      this.#rethrowDuplicate(error);
    }

    return (await this.find(this.#database.lastInsertId())) ?? {};
  }

  async update(id, input) {
    if ((await this.find(id)) === null) return null;

    const data = await this.#withSlug(await this.#validated(input, id), input, id);

    if (Object.keys(data).length > 0) {
      const assignments = Object.keys(data).map((c) => `\`${c}\` = :${c}`).join(', ');
      try {
        await this.#database.execute(`UPDATE \`${this.#model.table()}\` SET ${assignments} WHERE id = :id`, { ...data, id });
      } catch (error) {
        this.#rethrowDuplicate(error);
        throw error;
      }
    }

    return this.find(id);
  }

  async delete(id, force = false) {
    if (this.#model.softDeletes() && !force) {
      if ((await this.find(id)) === null) return false;
      await this.#database.execute(`UPDATE \`${this.#model.table()}\` SET deleted_at = NOW() WHERE id = :id`, { id });
      return true;
    }

    return (await this.#database.execute(`DELETE FROM \`${this.#model.table()}\` WHERE id = :id`, { id })) > 0;
  }

  async restore(id) {
    if (!this.#model.softDeletes() || (await this.find(id, [], true)) === null) return null;
    await this.#database.execute(`UPDATE \`${this.#model.table()}\` SET deleted_at = NULL WHERE id = :id`, { id });
    return this.find(id);
  }

  /** Mengisi slug kosong dari judul — dipanggil ResourceController.index() sebelum paginate. */
  async ensureSlugs() {
    if (!this.#model.fields().slug || !this.#model.fieldNames().includes('title')) return 0;

    const rows = await this.#database.select(`SELECT id, title FROM \`${this.#model.table()}\` WHERE slug IS NULL OR slug = ''`);
    let filled = 0;

    for (const row of rows) {
      const slug = await this.#uniqueSlug(slugify(row.title ?? ''), row.id);
      await this.#database.execute(`UPDATE \`${this.#model.table()}\` SET slug = :slug WHERE id = :id`, { slug, id: row.id });
      filled++;
    }

    return filled;
  }

  async #attach(row, withRelations) {
    if (withRelations.length === 0) return row;

    const relations = this.#model.relations();

    for (const name of withRelations) {
      const relation = relations[name];
      if (!relation) continue;

      const related = this.#modelsByName(relation.model);
      const foreignKey = relation.foreignKey;
      const type = relation.type ?? 'belongsTo';

      if (type === 'hasMany') {
        const rows = await this.#database.select(`SELECT * FROM \`${related.table()}\` WHERE \`${foreignKey}\` = :id`, { id: row.id });
        row[name] = rows.map((item) => related.serialize(item));
        continue;
      }

      const value = row[foreignKey] ?? null;
      if (value === null || value === '') {
        row[name] = null;
        continue;
      }

      const item = await this.#database.first(`SELECT * FROM \`${related.table()}\` WHERE id = :id`, { id: value });
      row[name] = item === null ? null : related.serialize(item);
    }

    return row;
  }

  #where(filters, publishedOnly) {
    const clauses = [];
    const params = {};

    if (publishedOnly && this.#model.fieldNames().includes('status')) {
      delete filters.status;
      clauses.push("`status` = 'published'");
      if (this.#model.fieldNames().includes('published_at')) {
        clauses.push('(published_at IS NULL OR published_at <= NOW())');
      }
    }

    for (const [field, value] of Object.entries(filters)) {
      if (!this.#model.fieldNames().includes(field) || value === '') continue;
      const alias = 'f_' + field;
      clauses.push(`\`${field}\` = :${alias}`);
      params[alias] = value;
    }

    if (this.#model.softDeletes()) clauses.push('deleted_at IS NULL');

    return { where: clauses.length === 0 ? '' : ' WHERE ' + clauses.join(' AND '), params };
  }

  /** Validasi otomatis dari metadata Model. */
  async #validated(input, id = null) {
    const data = {};
    const fields = this.#model.fields();

    for (const [name, field] of Object.entries(fields)) {
      const label = field.label ?? name;
      const type = field.type ?? 'string';
      const required = field.required === true;
      const exists = Object.hasOwn(input, name);

      if (!exists) {
        if (required && id === null) throw new HttpException(422, 'VALIDATION_ERROR', `${label} wajib diisi`);
        continue;
      }

      let value = input[name];
      if (typeof value === 'string') value = value.trim();

      if (value === '' || value === null) {
        if (required) throw new HttpException(422, 'VALIDATION_ERROR', `${label} wajib diisi`);
        data[name] = null;
        continue;
      }

      if (type === 'string' || type === 'text') {
        if (!['string', 'number'].includes(typeof value)) {
          throw new HttpException(422, 'VALIDATION_ERROR', `${label} harus berupa teks`);
        }
        value = String(value);
        const max = field.max ?? 0;
        if (max > 0 && [...value].length > max) {
          throw new HttpException(422, 'VALIDATION_ERROR', `${label} maksimal ${max} karakter`);
        }
      }

      if (type === 'int' && !/^-?\d+$/.test(String(value))) {
        throw new HttpException(422, 'VALIDATION_ERROR', `${label} harus berupa angka`);
      }

      if (type === 'decimal' && Number.isNaN(Number(value))) {
        throw new HttpException(422, 'VALIDATION_ERROR', `${label} harus berupa angka`);
      }

      value = this.#model.castValue(name, value);

      if (field.unique === true) await this.#assertUnique(name, value, id, label);

      data[name] = value;
    }

    this.#applyRules(data, fields);

    return data;
  }

  #applyRules(data, fields) {
    for (const [name, field] of Object.entries(fields)) {
      if (!field.rules) continue;
      const label = field.label ?? name;
      const message = checkRules(data[name] ?? null, field.rules, data);
      if (message !== null) throw new HttpException(422, 'VALIDATION_ERROR', `${label} ${message}`);
    }
  }

  async #withSlug(data, input, id) {
    if (!this.#model.fields().slug) return data;

    const incoming = data.slug ?? null;

    if (typeof incoming === 'string' && incoming !== '') {
      data.slug = await this.#uniqueSlug(slugify(incoming), id);
      return data;
    }

    if (id !== null && !Object.hasOwn(input, 'slug')) {
      delete data.slug;
      return data;
    }

    let title = data.title !== undefined ? String(data.title) : '';
    if (title === '' && id !== null) {
      const current = await this.find(id);
      title = String(current?.title ?? '');
    }

    data.slug = await this.#uniqueSlug(slugify(title), id);
    return data;
  }

  async #uniqueSlug(base, id) {
    let candidate = base;
    let number = 2;

    while ((await this.#slugTaken(candidate, id)) || this.#slugReserved(candidate)) {
      const suffix = '-' + number;
      candidate = base.slice(0, 180 - suffix.length) + suffix;
      number++;
      if (number > 100) break;
    }

    return candidate;
  }

  async #slugTaken(slug, id) {
    let sql = `SELECT id FROM \`${this.#model.table()}\` WHERE slug = :slug`;
    const params = { slug };
    if (id !== null) {
      sql += ' AND id <> :id';
      params.id = id;
    }
    return (await this.#database.first(sql + ' LIMIT 1', params)) !== null;
  }

  #slugReserved(slug) {
    if (RESERVED_SLUGS.includes(slug)) return true;
    if (!this.#publicRoot) return false;
    return existsAny(this.#publicRoot, slug);
  }

  async #assertUnique(field, value, id, label) {
    let sql = `SELECT id FROM \`${this.#model.table()}\` WHERE \`${field}\` = :${field}`;
    const params = { [field]: value };
    if (id !== null) {
      sql += ' AND id <> :id';
      params.id = id;
    }
    if ((await this.#database.first(sql + ' LIMIT 1', params)) !== null) {
      throw new HttpException(422, 'DUPLICATE_VALUE', `${label} sudah dipakai`);
    }
  }

  #rethrowDuplicate(error) {
    const code = error?.errno;
    if (code === 1062) throw new HttpException(422, 'DUPLICATE_VALUE', 'Nilai sudah dipakai');
    if (code === 1452) throw new HttpException(422, 'INVALID_RELATION', 'Data relasi tidak ditemukan');
    if (code === 1451) throw new HttpException(409, 'RELATION_CONFLICT', 'Data masih dipakai oleh tabel lain');
    if (code !== undefined) throw new HttpException(409, 'CONSTRAINT_VIOLATION', 'Data melanggar aturan database');
  }
}

function slugify(value) {
  value = String(value).toLowerCase().trim();
  const map = { à: 'a', á: 'a', â: 'a', ä: 'a', å: 'a', ā: 'a', è: 'e', é: 'e', ê: 'e', ë: 'e', ē: 'e', ì: 'i', í: 'i', î: 'i', ï: 'i', ī: 'i', ò: 'o', ó: 'o', ô: 'o', ö: 'o', ō: 'o', ù: 'u', ú: 'u', û: 'u', ü: 'u', ū: 'u', ç: 'c', ñ: 'n', ý: 'y', ÿ: 'y' };
  value = [...value].map((ch) => map[ch] ?? ch).join('');
  value = value.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (value === '' || /^\d+$/.test(value)) value = value === '' ? 'item' : value + '-item';
  return value.slice(0, 180);
}

function existsAny(publicRoot, slug) {
  return existsSync(publicRoot + '/theme/' + slug + '.html') || existsSync(publicRoot + '/' + slug + '.html');
}
