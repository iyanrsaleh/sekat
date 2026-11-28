import mysql from 'mysql2/promise';

/**
 * Padanan App\Core\Database (PDO). mysql2 dipakai sebagai driver MySQL —
 * satu-satunya dependency npm di seluruh proyek ini, karena Node (beda dari
 * PHP+PDO) tidak punya driver MySQL built-in.
 *
 * Named parameter (:nama) diterjemahkan ke placeholder `?` mysql2 di sini,
 * supaya kode pemanggil (repository/controller) tetap menulis SQL dengan
 * :nama seperti PHP — bukan kebetulan, supaya port dari PHP minim perubahan.
 */
export class Database {
  #config;
  #pool = null;

  constructor(config) {
    this.#config = config;
  }

  static fromConfig(config) {
    return new Database(config);
  }

  pool() {
    if (this.#pool) return this.#pool;
    this.#pool = mysql.createPool({
      host: this.#config.host,
      port: this.#config.port,
      database: this.#config.database,
      user: this.#config.username,
      password: this.#config.password,
      charset: this.#config.charset ?? 'utf8mb4',
      timezone: this.#config.timezone ?? '+07:00',
      namedPlaceholders: false,
      decimalNumbers: true,
      // String, bukan Date JS, supaya cocok dengan PDO (PHP) yang juga
      // mengembalikan DATETIME/TIMESTAMP sebagai string 'YYYY-MM-DD HH:mm:ss'.
      dateStrings: true,
    });
    return this.#pool;
  }

  async select(sql, params = {}) {
    const [query, values] = toPositional(sql, params);
    const [rows] = await this.pool().query(query, values);
    return rows;
  }

  async first(sql, params = {}) {
    const rows = await this.select(sql, params);
    return rows.length === 0 ? null : rows[0];
  }

  async execute(sql, params = {}) {
    const [query, values] = toPositional(sql, params);
    const [result] = await this.pool().query(query, values);
    this.#lastInsertId = result.insertId;
    return result.affectedRows ?? 0;
  }

  #lastInsertId = 0;

  lastInsertId() {
    return this.#lastInsertId;
  }

  setLastInsertId(id) {
    this.#lastInsertId = id;
  }

  /** Menjalankan beberapa query dalam satu transaksi (koneksi khusus). */
  async transaction(callback) {
    const connection = await this.pool().getConnection();
    await connection.beginTransaction();
    const scoped = new TransactionDatabase(connection, this);
    try {
      const result = await callback(scoped);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}

/** Database yang dipakai di dalam transaction(): query lewat koneksi yang sama. */
class TransactionDatabase {
  #connection;
  #parent;

  constructor(connection, parent) {
    this.#connection = connection;
    this.#parent = parent;
  }

  async select(sql, params = {}) {
    const [query, values] = toPositional(sql, params);
    const [rows] = await this.#connection.query(query, values);
    return rows;
  }

  async first(sql, params = {}) {
    const rows = await this.select(sql, params);
    return rows.length === 0 ? null : rows[0];
  }

  async execute(sql, params = {}) {
    const [query, values] = toPositional(sql, params);
    const [result] = await this.#connection.query(query, values);
    this.#parent.setLastInsertId(result.insertId);
    return result.affectedRows ?? 0;
  }

  lastInsertId() {
    return this.#parent.lastInsertId();
  }
}

/**
 * Terjemahkan "...WHERE id = :id" + {id: 7} menjadi "...WHERE id = ?" + [7].
 * Satu nama parameter cuma boleh muncul sekali, sama seperti batasan
 * PDO::ATTR_EMULATE_PREPARES = false di versi PHP — jaga konsistensi SQL
 * antar port, bukan karena mysql2 punya batasan itu.
 */
function toPositional(sql, params) {
  const values = [];
  const query = sql.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g, (_, name) => {
    if (!(name in params)) {
      throw new Error(`Parameter :${name} tidak diisi untuk query`);
    }
    values.push(params[name]);
    return '?';
  });
  return [query, values];
}
