import { query, queryOne, isSqlite } from '../config/db.js';

/**
 * In-app workshop registration. Events already have seats (capacity); this
 * table is the attendee list for those seats.
 */
const EventRegistration = {
  /** Create the table on boot so an existing database keeps working. */
  async ensureTable() {
    if (isSqlite()) {
      await query(
        `CREATE TABLE IF NOT EXISTS event_registrations (
          id             INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id       INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
          user_id        INTEGER REFERENCES users (id) ON DELETE SET NULL,
          name           TEXT NOT NULL,
          email          TEXT NOT NULL,
          phone          TEXT,
          college        TEXT,
          status         TEXT NOT NULL DEFAULT 'confirmed',
          checked_in_at  TEXT,
          created_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          UNIQUE (event_id, email)
        )`
      );
      await query(
        'CREATE INDEX IF NOT EXISTS idx_event_regs_event ON event_registrations (event_id)'
      );
    } else {
      await query(
        `CREATE TABLE IF NOT EXISTS event_registrations (
          id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          event_id       BIGINT UNSIGNED NOT NULL,
          user_id        BIGINT UNSIGNED DEFAULT NULL,
          name           VARCHAR(120) NOT NULL,
          email          VARCHAR(190) NOT NULL,
          phone          VARCHAR(30) DEFAULT NULL,
          college        VARCHAR(160) DEFAULT NULL,
          status         VARCHAR(20) NOT NULL DEFAULT 'confirmed',
          checked_in_at  DATETIME DEFAULT NULL,
          created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY uq_event_registration_email (event_id, email),
          KEY idx_event_regs_event (event_id),
          CONSTRAINT fk_event_regs_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
          CONSTRAINT fk_event_regs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
      );
    }
  },

  async findForEventEmail(eventId, email) {
    return queryOne(
      'SELECT * FROM event_registrations WHERE event_id = ? AND email = ?',
      [eventId, String(email).toLowerCase().trim()]
    );
  },

  async create({ eventId, userId, name, email, phone, college }) {
    const result = await query(
      `INSERT INTO event_registrations (event_id, user_id, name, email, phone, college)
       VALUES (?,?,?,?,?,?)`,
      [
        eventId,
        userId || null,
        name,
        String(email).toLowerCase().trim(),
        phone || null,
        college || null,
      ]
    );
    return queryOne('SELECT * FROM event_registrations WHERE id = ?', [result.insertId]);
  },

  async listByEvent(eventId) {
    return query(
      `SELECT * FROM event_registrations WHERE event_id = ?
       ORDER BY created_at ASC LIMIT 2000`,
      [eventId]
    );
  },

  async countForEvent(eventId) {
    const rows = await query(
      "SELECT COUNT(*) AS total FROM event_registrations WHERE event_id = ? AND status = 'confirmed'",
      [eventId]
    );
    return Number(rows[0].total);
  },

  async countsSince() {
    const rows = await query(
      `SELECT event_id, COUNT(*) AS total FROM event_registrations
       GROUP BY event_id`
    );
    return rows.reduce((acc, row) => {
      acc[Number(row.event_id)] = Number(row.total);
      return acc;
    }, {});
  },

  async listForUser(userId) {
    return query(
      `SELECT er.*, e.title, e.slug, e.start_at, e.end_at
       FROM event_registrations er
       JOIN events e ON e.id = er.event_id
       WHERE er.user_id = ?
       ORDER BY e.start_at ASC`,
      [userId]
    );
  },

  async setCheckIn(id, checkedIn) {
    if (checkedIn) {
      await query('UPDATE event_registrations SET checked_in_at = NOW() WHERE id = ?', [id]);
    } else {
      await query('UPDATE event_registrations SET checked_in_at = NULL WHERE id = ?', [id]);
    }
    return queryOne('SELECT * FROM event_registrations WHERE id = ?', [id]);
  },

  async remove(id) {
    await query('DELETE FROM event_registrations WHERE id = ?', [id]);
  },
};

export default EventRegistration;
