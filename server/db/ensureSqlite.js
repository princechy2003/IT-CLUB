import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSqliteHandle, persistSqlite } from '../config/db.js';

/**
 * First boot on SQLite: create the tables and load the demo content, so a
 * fresh deploy has a working site instead of an empty database.
 */
export default async function ensureSqlite() {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const sql = await fs.readFile(path.join(dir, 'schema.sqlite.sql'), 'utf8');
  const db = await getSqliteHandle();
  db.exec(sql);
  persistSqlite();
  console.log('[db] SQLite schema created');

  const { seedDatabase } = await import('./seed.js');
  await seedDatabase();
  persistSqlite();
  console.log('[db] SQLite demo content loaded');
}
