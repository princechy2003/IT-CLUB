import { query } from '../config/db.js';

// One place for the day key so every daily query groups the same way.
export const dayExpr = () => "DATE_FORMAT(created_at, '%Y-%m-%d')";

const PageView = {
  /** Create the table on boot. Safe to run every start (IF NOT EXISTS). */
  async ensureTable() {
    await query(
      `CREATE TABLE IF NOT EXISTS page_views (
        id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        path       VARCHAR(300) DEFAULT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_page_views_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
    );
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
