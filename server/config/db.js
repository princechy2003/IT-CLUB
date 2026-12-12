import mysql from 'mysql2/promise';

/**
 * One driver: MySQL. The connection settings come from DB_* in server/.env
 * (XAMPP defaults work out of the box).
 */
let pool;

export const getPool = () => {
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
};
