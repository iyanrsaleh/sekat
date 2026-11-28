import { env } from '../src/Core/env.js';

export const databaseConfig = {
  host: env('DB_HOST', '127.0.0.1'),
  port: Number(env('DB_PORT', '3310')),
  database: env('DB_NAME', 'framework_node'),
  username: env('DB_USER', 'root'),
  password: env('DB_PASS', ''),
  charset: 'utf8mb4',
};
