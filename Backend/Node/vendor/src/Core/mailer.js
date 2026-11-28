import { connect as tlsConnect } from 'node:tls';
import { connect as netConnect } from 'node:net';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { env } from './env.js';

/**
 * Padanan App\Core\Mailer. Tanpa MAIL_HOST, pesan ditulis ke storage/mail
 * (outbox .eml). Dengan MAIL_HOST, dikirim lewat SMTP mentah (node:net/tls,
 * AUTH LOGIN, STARTTLS) — tanpa dependency npm, meniru fsockopen di PHP.
 * TIDAK diuji end-to-end terhadap SMTP sungguhan di sesi ini (butuh kredensial
 * nyata) — sama seperti catatan di README PHP-nya.
 */
let directory = null;

export function setMailDirectory(dir) {
  directory = dir.replace(/[/\\]+$/, '');
}

export async function sendMail(to, subject, body, mailConfig) {
  const config = { ...mailConfig, ...overridesFromEnv() };

  if (config.host) {
    return sendSmtp(to, subject, body, config);
  }

  return sendOutbox(to, subject, body);
}

function overridesFromEnv() {
  const out = {};
  if (env('MAIL_HOST')) out.host = env('MAIL_HOST');
  if (env('MAIL_PORT')) out.port = Number(env('MAIL_PORT'));
  if (env('MAIL_USER')) out.user = env('MAIL_USER');
  if (env('MAIL_PASS')) out.pass = env('MAIL_PASS').replace(/ /g, '');
  if (env('MAIL_FROM')) out.from = env('MAIL_FROM');
  if (env('MAIL_FROM_NAME')) out.from_name = env('MAIL_FROM_NAME');
  if (env('MAIL_SECURE')) out.secure = env('MAIL_SECURE');
  return out;
}

function sendOutbox(to, subject, body) {
  if (directory === null) throw new Error('Direktori mail belum diset.');
  if (!existsSync(directory)) mkdirSync(directory, { recursive: true });
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15);
  const path = join(directory, `${stamp}_${randomBytes(4).toString('hex')}.eml`);
  writeFileSync(path, `To: ${to}\nSubject: ${subject}\n\n${body}\n`);
  return path;
}

async function sendSmtp(to, subject, body, mail) {
  const host = mail.host;
  const port = mail.port > 0 ? mail.port : 587;
  const secure = mail.secure;
  const from = mail.from || `no-reply@${host}`;
  const timeout = mail.timeout > 0 ? mail.timeout : 15000;

  const socket = await openSocket(host, port, secure === 'ssl', timeout);

  try {
    await readResponse(socket);
    await command(socket, `EHLO ${ehloName()}`, '250');

    let activeSocket = socket;

    if (secure === 'tls') {
      await command(activeSocket, 'STARTTLS', '220');
      activeSocket = await upgradeToTls(activeSocket, host, timeout);
      await command(activeSocket, `EHLO ${ehloName()}`, '250');
    }

    if (mail.user) {
      await command(activeSocket, 'AUTH LOGIN', '334');
      await command(activeSocket, Buffer.from(mail.user).toString('base64'), '334');
      await command(activeSocket, Buffer.from(mail.pass ?? '').toString('base64'), '235');
    }

    await command(activeSocket, `MAIL FROM:<${from}>`, '250');
    await command(activeSocket, `RCPT TO:<${to}>`, '250');
    await command(activeSocket, 'DATA', '354');

    const fromHeader = mail.from_name
      ? `"${String(mail.from_name).replace(/["\r\n]/g, '')}" <${from}>`
      : from;
    const headers = `Subject: ${subject}\r\nTo: ${to}\r\nFrom: ${fromHeader}\r\n`;
    await command(activeSocket, `${headers}\r\n${body.replace(/\n\./g, '\n..')}\r\n.`, '250');
    await command(activeSocket, 'QUIT', '221');
    activeSocket.end();
  } catch (error) {
    socket.destroy();
    throw error;
  }

  return `smtp:${to}`;
}

function openSocket(host, port, useSsl, timeout) {
  return new Promise((resolve, reject) => {
    const socket = useSsl
      ? tlsConnect({ host, port, servername: host, timeout })
      : netConnect({ host, port, timeout });
    socket.once('connect', () => resolve(socket));
    socket.once('secureConnect', () => resolve(socket));
    socket.once('error', reject);
    socket.once('timeout', () => reject(new Error('SMTP koneksi timeout')));
  });
}

function upgradeToTls(socket, host, timeout) {
  return new Promise((resolve, reject) => {
    const secureSocket = tlsConnect({ socket, servername: host, timeout });
    secureSocket.once('secureConnect', () => resolve(secureSocket));
    secureSocket.once('error', reject);
  });
}

function readResponse(socket) {
  return new Promise((resolve, reject) => {
    let buffer = '';
    const onData = (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\r\n').filter(Boolean);
      const last = lines[lines.length - 1] ?? '';
      if (last.length >= 4 && last[3] === ' ') {
        socket.removeListener('data', onData);
        socket.removeListener('error', onError);
        resolve(buffer);
      }
    };
    const onError = (error) => {
      socket.removeListener('data', onData);
      reject(error);
    };
    socket.on('data', onData);
    socket.once('error', onError);
  });
}

async function command(socket, line, expect) {
  socket.write(line + '\r\n');
  const response = await readResponse(socket);
  if (!response.startsWith(expect)) {
    throw new Error(`SMTP menolak perintah: ${response.split('\r\n')[0]}`);
  }
  return response;
}

function ehloName() {
  return 'localhost';
}
