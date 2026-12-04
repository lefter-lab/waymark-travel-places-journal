import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const deriveKey = promisify(scrypt);
const lifetime = 30 * 24 * 60 * 60;
const privateDir = new URL('./data/private/', import.meta.url);
mkdirSync(privateDir, { recursive: true });
const db = new DatabaseSync(fileURLToPath(new URL('accounts.sqlite', privateDir)));
db.exec(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash BLOB NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  digest TEXT PRIMARY KEY, userId INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
);`);

function digest(token) {
  return createHash('sha256').update(token).digest('hex');
}

function tokenFrom(request) {
  return request.headers.authorization?.match(/^Bearer ([0-9a-f]{64})$/)?.[1]
    ?? request.headers.cookie?.match(/(?:^|;\s*)waymark_session=([0-9a-f]{64})(?:;|$)/)?.[1];
}

export function currentUser(request) {
  const token = tokenFrom(request);
  return token && db.prepare(`SELECT users.id, name, email FROM sessions JOIN users ON users.id = userId
    WHERE digest = ? AND expires > ?`).get(digest(token), Date.now());
}

function cookie(response, token, age) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader('Set-Cookie', `waymark_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${secure}`);
}

export async function authenticate(action, data, request, response) {
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = data.password;
  if (!email || typeof password !== 'string' || !password || password.length > 256) {
    throw new HttpError(400, 'Enter a valid email and password (up to 256 characters).');
  }
  if (action === 'register') {
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    if (!name || name.length > 120 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpError(400, 'Enter your name and a valid email address.');
    }
    if (password.length < 8) throw new HttpError(400, 'Use at least 8 characters for your password.');
    const salt = randomBytes(16).toString('hex');
    const hash = await deriveKey(password, salt, 64);
    const result = db.prepare('INSERT OR IGNORE INTO users (name, email, salt, hash) VALUES (?, ?, ?, ?)').run(name, email, salt, hash);
    if (!result.changes) throw new HttpError(409, 'An account already uses this email.');
  } else {
    const row = db.prepare('SELECT salt, hash FROM users WHERE email = ?').get(email);
    const key = await deriveKey(password, row?.salt ?? 'waymark-missing-account', 64);
    if (!row || !timingSafeEqual(row.hash, key)) throw new HttpError(401, 'Incorrect email or password.');
  }
  const user = db.prepare('SELECT id, name, email FROM users WHERE email = ?').get(email);
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires <= ?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(digest(token), user.id, Date.now() + lifetime * 1000);
  if (request.headers['x-waymark-client'] === 'native') return { user, token };
  cookie(response, token, lifetime);
  return { user };
}

export function endSession(request, response) {
  const token = tokenFrom(request);
  if (token) db.prepare('DELETE FROM sessions WHERE digest = ?').run(digest(token));
  cookie(response, '', 0);
}
