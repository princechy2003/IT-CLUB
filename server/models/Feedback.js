import { query, isSqlite } from '../config/db.js';

/**
 * Feedback from the on-site widget. It used to be printed to the console and
 * lost; this stores every answer so the admin panel can read and act on it.
 */
const Feedback = {
  /** Create the table on boot so an existing database keeps working. */
  async ensureTable() {
    if (isSqlite()) {
      await query(
        `CREATE TABLE IF NOT EXISTS feedback (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          rating     TEXT,
          message    TEXT NOT NULL,
          page       TEXT,
          status     TEXT NOT NULL DEFAULT 'new',
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`
      );
      await query('CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback (created_at)');
    } else {
      await query(
        `CREATE TABLE IF NOT EXISTS feedback (
          id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          rating     VARCHAR(60) DEFAULT NULL,
          message    TEXT NOT NULL,
          page       VARCHAR(300) DEFAULT NULL,
          status     VARCHAR(20) NOT NULL DEFAULT 'new',
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_feedback_created (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
      );
    }
  },

  async create({ rating, message, page }) {
    const result = await query(
      'INSERT INTO feedback (rating, message, page) VALUES (?,?,?)',
      [rating || null, message, page || null]
    );
    const rows = await query('SELECT * FROM feedback WHERE id = ?', [result.insertId]);
    return rows[0] || null;
  },

  async findAll({ status } = {}) {
    return query(
      `SELECT * FROM feedback ${status ? 'WHERE status = ?' : ''}
       ORDER BY created_at DESC LIMIT 500`,
      status ? [status] : []
    );
  },

  async findById(id) {
    const rows = await query('SELECT * FROM feedback WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async setStatus(id, status) {
    await query('UPDATE feedback SET status = ? WHERE id = ?', [status, id]);
    return Feedback.findById(id);
  },

  async remove(id) {
    await query('DELETE FROM feedback WHERE id = ?', [id]);
  },

  async countNew() {
    const rows = await query("SELECT COUNT(*) AS total FROM feedback WHERE status = 'new'");
    return Number(rows[0].total);
  },
};

export default Feedback;
