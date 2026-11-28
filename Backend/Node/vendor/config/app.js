import { env } from '../src/Core/env.js';

const environment = env('APP_ENV') || 'local';
const isProduction = environment === 'production';

export const appConfig = {
  name: 'Sekat',
  version: '1.0.0',
  env: environment,
  debug: !isProduction,
  timezone: 'Asia/Jakarta',
};
