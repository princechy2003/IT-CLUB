import { query, isSqlite } from '../config/db.js';

// Both MySQL and SQLite can return a day key as text, but the function names
// differ. Keep it in one place so every daily query matches.
export const dayExpr = () =>
  isSqlite() ? "strftime('%Y-%m-%d', created_at)" : "DATE_FORMAT(created_at, '%Y-%m-%d')";

const PageView = {
  /** Create the table on boot. Safe to run every start (IF NOT EXISTS). */
  async ensureTable() {
    if (isSqlite()) {
      await query(
        `CREATE TABLE IF NOT EXISTS page_views (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          path       TEXT,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`
      );
      await query('CREATE INDEX IF NOT EXISTS idx_page_views_created ON page_views (created_at)');
    } else {
      await query(
        `CREATE TABLE IF NOT EXISTS page_views (
          id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          path       VARCHAR(300) DEFAULT NULL,
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_page_views_created (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
      );
    }
  },

  async record(path) {
    const clean = String(path || '/').slice(0, 300);
    await query('INSERT INTO page_views (path) VALUES (?)', [clean]);
  },

  /** Daily visit totals since a YYYY-MM-DD date. */
  async dailySince(startDate) {
    return query(
      `SELECT ${dayExpr()} AS day, COUNT(*) AS total
       FROM page_views WHERE created_at >= ?
       GROUP BY ${dayExpr()}`,
      [startDate]
    );
  },
};

export default PageView;
