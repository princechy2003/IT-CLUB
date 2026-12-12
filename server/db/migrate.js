import 'dotenv/config';
import mysql from 'mysql2/promise';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isSqlite, getSqliteHandle, closeDB } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RESET = process.argv.includes('--reset');

const TABLES = [
  'scores',
  'judges',
  'submissions',
  'team_members',
  'teams',
  'announcements',
  'contacts',
  'events',
  'hackathons',
  'settings',
  'users',
  'feedback',
  'event_registrations',
  'newsletter_subscribers',
];

const run = async () => {
  if (isSqlite()) {
    const db = await getSqliteHandle();
    if (RESET) {
      console.log('[migrate] dropping existing tables…');
      for (const table of TABLES) db.exec(`DROP TABLE IF EXISTS ${table}`);
    }
    const sqliteSql = await fs.readFile(path.join(__dirname, 'schema.sqlite.sql'), 'utf8');
    db.exec(sqliteSql);
    console.log('[migrate] SQLite schema ready');
    await closeDB();
    return;
  }

  const dbName = process.env.DB_NAME || 'kitc_hackfest';
  const base = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  };

  const root = await mysql.createConnection(base);
  await root.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`
  );
  await root.query(`USE \`${dbName}\``);

  if (RESET) {
    console.log('[migrate] dropping existing tables…');
    await root.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const table of TABLES) await root.query(`DROP TABLE IF EXISTS \`${table}\``);
    await root.query('SET FOREIGN_KEY_CHECKS = 1');
  }

  const sql = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
  await root.query(sql);
  console.log(`[migrate] schema ready in database "${dbName}"`);

  // Bring an existing install up to date without dropping data: CREATE TABLE
  // IF NOT EXISTS never adds columns to a table that already exists.
  const columns = [
    ['settings', 'hero_title', 'VARCHAR(200) DEFAULT NULL'],
    ['settings', 'hero_subtitle', 'VARCHAR(600) DEFAULT NULL'],
    ['settings', 'achievers', 'LONGTEXT'],
    ['settings', 'moments', 'LONGTEXT'],
    ['settings', 'wings', 'LONGTEXT'],
    ['settings', 'team', 'LONGTEXT'],
    ['settings', 'projects', 'LONGTEXT'],
    ['settings', 'packages', 'LONGTEXT'],
    ['teams', 'checked_in_at', 'DATETIME DEFAULT NULL'],
  ];
  for (const [table, column, definition] of columns) {
    const [rows] = await root.query(
      'SELECT 1 FROM information_schema.columns WHERE table_schema = ? AND table_name = ? AND column_name = ?',
      [dbName, table, column]
    );
    if (rows.length) continue;
    await root.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    console.log(`[migrate] added ${table}.${column}`);
  }

  await root.end();
};

run().catch((err) => {
  console.error('[migrate] failed:', err.message);
  process.exit(1);
});
