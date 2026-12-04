import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) throw new Error('Provide the email of the account that owns the old journal.');
const dir = new URL('./data/private/', import.meta.url);
const db = new DatabaseSync(fileURLToPath(new URL('accounts.sqlite', dir)), { readOnly: true });
const account = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
db.close();
if (!account) throw new Error('Register this account before importing its journal.');
const oldPlaces = JSON.parse(readFileSync(new URL('./data/places.json', import.meta.url), 'utf8'));
const target = new URL('places-' + account.id + '.json', dir);
const current = existsSync(target) ? JSON.parse(readFileSync(target, 'utf8')) : [];
const existingIds = new Set(current.map(place => place.id));
const additions = oldPlaces.filter(place => !existingIds.has(place.id));
if (additions.length) {
  const temp = new URL('places-' + account.id + '.import.tmp', dir);
  writeFileSync(temp, JSON.stringify([...current, ...additions], null, 2) + '\n');
  renameSync(temp, target);
}
console.log('Imported places:', additions.length);
