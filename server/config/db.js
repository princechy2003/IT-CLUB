import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { toSqlDateTime } from '../utils/helpers.js';

let pool;
let sqliteDb;
let sqliteReady;

/**
 * Two drivers:
 *  - MySQL (default when DB_HOST is set) for local XAMPP / production.
 *  - SQLite (sql.js, no native build) when DB_CLIENT=sqlite, or when no DB_*
 *    setting exists at all, so one process can run with no database server.
 */
export const isSqlite = () =>
  (process.env.DB_CLIENT || '').toLowerCase() === 'sqlite' ||
  (!process.env.DB_CLIENT && !process.env.DB_HOST);

export const sqliteFile = () => {
  if (process.env.SQLITE_FILE) return process.env.SQLITE_FILE;
  const dir = process.env.DATA_DIR || path.resolve(process.cwd(), 'data');
  return path.join(dir, 'kitc.sqlite');
};

const saveSqlite = () => {
  if (!sqliteDb) return;
  const file = sqliteFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(sqliteDb.export()));
};

const getSqlite = async () => {
  if (!sqliteReady) {
    sqliteReady = (async () => {
      const { default: initSqlJs } = await import('sql.js');
      const SQL = await initSqlJs();
      const file = sqliteFile();
      const bytes = fs.existsSync(file) ? fs.readFileSync(file) : undefined;
      sqliteDb = new SQL.Database(bytes);
      sqliteDb.run('PRAGMA foreign_keys = ON');
      return sqliteDb;
    })();
  }
  return sqliteReady;
};

// MySQL-only syntax that SQLite does not know.
const translate = (sql) => sql.replace(/\bNOW\(\)/gi, 'CURRENT_TIMESTAMP');

const toParams = (params = []) =>
  params.map((value) => {
    if (value === undefined) return null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (value instanceof Date) return toSqlDateTime(value);
    return value;
  });

/** Runs one statement. A read returns rows; a write returns { insertId, affectedRows }. */
const runSqlite = async (sql, params = []) => {
  const db = await getSqlite();
  const text = translate(sql);
  const values = toParams(params);

  if (/^\s*(select|with|pragma|explain)/i.test(text)) {
    const statement = db.prepare(text);
    statement.bind(values);
    const rows = [];
    while (statement.step()) rows.push(statement.getAsObject());
    statement.free();
    return rows;
  }

  db.run(text, values);
  const affectedRows = db.getRowsModified();
  const result = db.exec('SELECT last_insert_rowid() AS id');
  const insertId = Number(result[0]?.values?.[0]?.[0] ?? 0);
  saveSqlite();
  return { insertId, affectedRows };
};

const sqlitePool = {
  query: async (sql, params = []) => [await runSqlite(sql, params)],
  execute: async (sql, params = []) => [await runSqlite(sql, params)],
  getConnection: async () => ({
    query: async (sql, params = []) => [await runSqlite(sql, params)],
    execute: async (sql, params = []) => [await runSqlite(sql, params)],
    beginTransaction: async () => {
      const db = await getSqlite();
      db.run('BEGIN');
    },
    commit: async () => {
      const db = await getSqlite();
      db.run('COMMIT');
      saveSqlite();
    },
    rollback: async () => {
      const db = await getSqlite();
      db.run('ROLLBACK');
    },
    release: () => {},
  }),
  ping: async () => {
    await getSqlite();
  },
  end: async () => {
    if (sqliteDb) {
      saveSqlite();
      sqliteDb.close();
      sqliteDb = undefined;
      sqliteReady = undefined;
    }
  },
};

/** Raw sql.js handle, for schema setup only. */
export const getSqliteHandle = async () => getSqlite();

/** Writes the in-memory database to disk. */
export const persistSqlite = () => saveSqlite();

export const getPool = () => {
  if (isSqlite()) return sqlitePool;
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'kitc_hackfest',
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
      queueLimit: 0,
      dateStrings: true,
      charset: 'utf8mb4_general_ci',
      timezone: 'Z',
    });
    pool.on('connection', (conn) => {
      conn.query("SET time_zone = '+00:00'");
    });
  }
  return pool;
};

export const query = async (sql, params = []) => {
  if (isSqlite()) return runSqlite(sql, params);
  const [rows] = await getPool().execute(sql, params);
  return rows;
};

export const queryOne = async (sql, params = []) => {
  const rows = await query(sql, params);
  return rows[0] || null;
};

/** Run a callback inside a transaction; rolls back on any thrown error. */
export const withTransaction = async (fn) => {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const connectDB = async () => {
  if (isSqlite()) {
    const db = await getSqlite();
    const ready = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'");
    if (!ready.length || !ready[0].values.length) {
      const { default: ensureSqlite } = await import('../db/ensureSqlite.js');
      await ensureSqlite();
    }
    console.log(`[db] SQLite ready: ${sqliteFile()}`);
    return;
  }

  const conn = await getPool().getConnection();
  await conn.ping();
  conn.release();
  console.log(
    `[db] MySQL connected: ${process.env.DB_USER || 'root'}@${process.env.DB_HOST || '127.0.0.1'}:${
      process.env.DB_PORT || 3306
    }/${process.env.DB_NAME || 'kitc_hackfest'}`
  );
};

export const closeDB = async () => {
  if (isSqlite()) {
    await sqlitePool.end();
    return;
  }
  if (pool) {
    await pool.end();
    pool = undefined;
  }
};

export default {
  getPool,
  query,
  queryOne,
  withTransaction,
  connectDB,
  closeDB,
  isSqlite,
  sqliteFile,
  getSqliteHandle,
  persistSqlite,
};
