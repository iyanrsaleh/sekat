import { env } from '../src/Core/env.js';

/** Akun SMTP. Kosongkan host bila email cukup masuk ke storage/mail. Padanan vendor/config/mail.php. */
export const mailConfig = {
  host: env('MAIL_HOST', ''),
  port: Number(env('MAIL_PORT', '587')),
  user: env('MAIL_USER', ''),
  pass: env('MAIL_PASS', ''),
  from: env('MAIL_FROM', ''),
  from_name: env('MAIL_FROM_NAME', 'Sekat'),
  secure: env('MAIL_SECURE', 'tls'),
  timeout: 15000,
};
