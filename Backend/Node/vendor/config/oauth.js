import { env } from '../src/Core/env.js';

/** Padanan vendor/config/oauth.php. Isi lewat environment GOOGLE_CLIENT_ID. */
export const oauthConfig = {
  google: { client_id: env('GOOGLE_CLIENT_ID', '') },
};
