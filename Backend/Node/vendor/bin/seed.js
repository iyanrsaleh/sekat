import '../bootstrap.js';
import { databaseConfig } from '../config/database.js';
import { models } from '../config/models.js';
import { Database } from '../src/Core/database.js';
import { CrudRepository } from '../src/Repository/crudRepository.js';
import { UserRepository } from '../src/Repository/userRepository.js';
import { Role } from '../src/Core/role.js';
import { roles } from '../config/roles.js';
import { env } from '../src/Core/env.js';

/** Padanan vendor/bin/seed.php: node vendor/bin/seed.js */
const database = Database.fromConfig(databaseConfig);

function modelsByName(name) {
  const model = models[name];
  if (!model) throw new Error(`Model "${name}" tidak terdaftar`);
  return model;
}

const posts = new CrudRepository(database, models.Post, modelsByName);

if ((await posts.all()).length === 0) {
  await posts.create({ title: 'Post pertama', body: 'Isi post pertama dari seed.', status: 'published' });
  await posts.create({ title: 'Post kedua', body: 'Isi post kedua dari seed.', status: 'published' });
  console.log('Seed post: 2 data.');
} else {
  console.log('Post sudah ada, dilewati.');
}

const users = new UserRepository(database, roles);

if ((await users.count()) === 0) {
  const production = env('APP_ENV') === 'production';
  const password = production ? env('SEED_ADMIN_PASSWORD') : 'admin123';

  if (production && (!password || password.length < 12)) {
    console.error('Produksi menolak sandi admin bawaan. Isi SEED_ADMIN_PASSWORD minimal 12 karakter.');
    process.exit(1);
  }

  await users.create('Admin', 'admin@example.com', password, Role.ADMIN);
  console.log(production
    ? 'Seed user: admin@example.com (role admin, sandi dari SEED_ADMIN_PASSWORD)'
    : 'Seed user: admin@example.com / admin123 (role admin)');
} else {
  console.log('User sudah ada, dilewati.');
}

process.exit(0);
