// Sets the password for the hidden owner sign-in page.
//
//   npm run set-password
//
// How it works: the owner panel (the link to the editor) is encrypted with a key made from
// your password, and only the encrypted result is saved in src/data/site.json. The password
// is never stored anywhere. Without the password, the sign-in page holds nothing readable.
//
//   Key:        PBKDF2-SHA256, 600,000 rounds, random 16-byte salt
//   Encryption: AES-256-GCM, random 12-byte nonce
//
// The sign-in page (src/components/AdminDoor.astro) uses the same method in the browser.
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const ROUNDS = 600_000;
const MIN_LENGTH = 10;
const DEFAULT_EDITOR = 'https://app.pagescms.org/';
const file = new URL('../src/data/site.json', import.meta.url);

const flag = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
};

/* ---------- asking questions ---------- */

// Answers piped in from another program (no keyboard attached) are read once, line by line.
let pipedLines = null;
const nextPipedLine = async () => {
  if (pipedLines === null) {
    let all = '';
    for await (const chunk of process.stdin) all += chunk;
    pipedLines = all.split(/\r?\n/);
  }
  return (pipedLines.shift() ?? '').trim();
};

// Characters typed or pasted beyond the end of one answer are kept for the next question.
let pending = '';

// Ask a question at the keyboard. With hidden: true the typed characters are shown as stars.
const ask = (question, { hidden = false } = {}) => {
  if (!process.stdin.isTTY) {
    process.stdout.write(`${question}\n`);
    return nextPipedLine();
  }
  return new Promise((resolve) => {
    const stdin = process.stdin;
    let value = '';

    const finish = (rest) => {
      pending = rest;
      stdin.off('data', feed);
      stdin.setRawMode(false);
      stdin.pause();
      process.stdout.write('\n');
      resolve(value.trim());
    };

    const feed = (chunk) => {
      for (let i = 0; i < chunk.length; i++) {
        const ch = chunk[i];
        if (ch === '\r' || ch === '\n' || ch === '\u0004') {
          let rest = chunk.slice(i + 1);
          if (ch === '\r' && rest.startsWith('\n')) rest = rest.slice(1);
          finish(rest);
          return;
        }
        if (ch === '\u0003') {
          // Ctrl+C
          stdin.setRawMode(false);
          process.stdout.write('\n');
          process.exit(1);
        }
        if (ch === '\u007f' || ch === '\b') {
          if (value) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
        } else if (ch >= ' ') {
          value += ch;
          process.stdout.write(hidden ? '*' : ch);
        }
      }
    };

    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.setEncoding('utf8');
    stdin.resume();
    stdin.on('data', feed);
    if (pending) {
      const saved = pending;
      pending = '';
      feed(saved);
    }
  });
};

const fail = (message) => {
  console.error(`${message} Nothing was changed.`);
  process.exit(1);
};

/* ---------- password ---------- */

let password = flag('password');
let editor = flag('editor');

if (password === undefined) {
  console.log(`Choose a password for the owner sign-in page (${MIN_LENGTH} characters or more).`);
  password = await ask('New password: ', { hidden: true });
  const again = await ask('Repeat the password: ', { hidden: true });
  if (password !== again) fail('The two passwords are different.');
  if (editor === undefined) editor = await ask('Editor link (press Enter to use the default): ');
}

if (!password || password.length < MIN_LENGTH) fail(`Use at least ${MIN_LENGTH} characters.`);
if (editor && !/^https:\/\//i.test(editor)) fail('The editor link must start with https://');

/* ---------- encryption ---------- */

const b64 = (buffer) => buffer.toString('base64url');
const salt = randomBytes(16);
const iv = randomBytes(12);
const key = pbkdf2Sync(password.normalize('NFKC'), salt, ROUNDS, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const payload = JSON.stringify({ editor: editor || DEFAULT_EDITOR });
const data = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final(), cipher.getAuthTag()]);
const passwordCode = `v1.${ROUNDS}.${b64(salt)}.${b64(iv)}.${b64(data)}`;

const site = JSON.parse(readFileSync(file, 'utf8'));
const { passwordHash, editorUrl, ...rest } = site.admin || {}; // drop settings from the earlier version
site.admin = { path: 'admin', footerDoor: true, ...rest, passwordCode };
writeFileSync(file, `${JSON.stringify(site, null, 2)}\n`);

console.log(`Password saved. The sign-in page is at /${site.admin.path}/.`);
console.log('If the site is already online, publish this change so the new password takes effect there too.');
