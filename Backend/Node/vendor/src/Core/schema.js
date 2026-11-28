const TYPES = {
  string: (max) => `VARCHAR(${max})`,
  text: () => 'TEXT',
  int: () => 'INT',
  bigint: () => 'BIGINT',
  bool: () => 'TINYINT(1)',
  datetime: () => 'DATETIME',
  decimal: () => 'DECIMAL(12,2)',
};

/**
 * Membuat tabel dari metadata Model, menambah kolom/index yang belum ada.
 * Tidak mengubah tipe atau menghapus kolom lama. Padanan App\Core\Schema::sync().
 */
export async function syncSchema(database, model) {
  const table = model.table();
  const existed = await tableExists(database, table);

  const columns = ['`id` INT UNSIGNED NOT NULL AUTO_INCREMENT'];
  const keys = ['PRIMARY KEY (`id`)'];

  for (const [name, field] of Object.entries(model.fields())) {
    columns.push(columnSql(name, field));
    if (field.unique === true) keys.push(`UNIQUE KEY \`uniq_${name}\` (\`${name}\`)`);
  }

  columns.push('`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP');
  columns.push('`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

  await database.pool().query(
    `CREATE TABLE IF NOT EXISTS \`${table}\` (${[...columns, ...keys].join(', ')}) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci`,
  );

  const addedColumns = [];
  const addedIndexes = [];

  if (existed) {
    const existing = await existingColumns(database, table);

    if (model.softDeletes() && !existing.includes('deleted_at')) {
      await database.pool().query(`ALTER TABLE \`${table}\` ADD COLUMN \`deleted_at\` TIMESTAMP NULL DEFAULT NULL`);
      addedColumns.push('deleted_at');
    }

    for (const [name, field] of Object.entries(model.fields())) {
      if (existing.includes(name)) continue;
      await database.pool().query(`ALTER TABLE \`${table}\` ADD COLUMN ${columnSql(name, field)}`);
      addedColumns.push(name);
    }

    const uniqueIndexes = await existingUniqueIndexes(database, table);

    for (const [name, field] of Object.entries(model.fields())) {
      if (field.unique !== true || uniqueIndexes.includes(name)) continue;
      await database.pool().query(`ALTER TABLE \`${table}\` ADD UNIQUE KEY \`uniq_${name}\` (\`${name}\`)`);
      addedIndexes.push(name);
    }
  }

  return { created: !existed, columns: addedColumns, indexes: addedIndexes };
}

function columnSql(name, field) {
  const type = field.type ?? 'string';
  const builder = TYPES[type] ?? TYPES.string;
  let sqlType = type === 'string' ? builder(field.max ?? 255) : builder();

  if (field.unsigned === true && (type === 'int' || type === 'bigint')) {
    sqlType += ' UNSIGNED';
  }

  const nullable = field.required === true ? 'NOT NULL' : 'NULL';
  let defaultClause = '';

  if (Object.hasOwn(field, 'default')) {
    const value = field.default;
    defaultClause = ' DEFAULT ' + (value === null ? 'NULL' : `'${String(value).replace(/'/g, "\\'")}'`);
  }

  return `\`${name}\` ${sqlType} ${nullable}${defaultClause}`;
}

/** Menambah foreign key untuk relasi belongsTo yang kolomnya sudah ada. Padanan Schema::syncForeignKeys(). */
export async function syncForeignKeys(database, model, modelsByName) {
  const table = model.table();
  const added = [];

  for (const relation of Object.values(model.relations())) {
    if ((relation.type ?? 'belongsTo') !== 'belongsTo') continue;

    const related = modelsByName(relation.model);
    const column = relation.foreignKey;
    const constraint = `fk_${table}_${column}`.slice(0, 64);

    const exists = await database.first(
      `SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE() AND CONSTRAINT_NAME = :name`,
      { name: constraint },
    );

    if (Number(exists?.total ?? 0) > 0) continue;

    const field = model.fields()[column] ?? {};
    const onDelete = field.required === true ? 'RESTRICT' : 'SET NULL';

    await database.pool().query(
      `ALTER TABLE \`${table}\` ADD CONSTRAINT \`${constraint}\` FOREIGN KEY (\`${column}\`) REFERENCES \`${related.table()}\` (\`id\`) ON DELETE ${onDelete} ON UPDATE CASCADE`,
    );

    added.push(constraint);
  }

  return added;
}

async function tableExists(database, table) {
  const row = await database.first(
    'SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table',
    { table },
  );
  return Number(row?.total ?? 0) > 0;
}

async function existingColumns(database, table) {
  const rows = await database.select(
    'SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table',
    { table },
  );
  return rows.map((row) => row.COLUMN_NAME);
}

async function existingUniqueIndexes(database, table) {
  const rows = await database.select(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND NON_UNIQUE = 0`,
    { table },
  );
  return rows.map((row) => row.COLUMN_NAME);
}
