import { query } from '../config/db.js';

const NewsletterSubscriber = {
  async findAll({ includeUnsubscribed = false } = {}) {
    const rows = await query(
      `SELECT * FROM newsletter_subscribers ${
        includeUnsubscribed ? '' : 'WHERE unsubscribed_at IS NULL'
      } ORDER BY subscribed_at DESC LIMIT 10000`,
      []
    );
    return rows;
  },

  async findByEmail(email) {
    const rows = await query(
      'SELECT * FROM newsletter_subscribers WHERE email = ?',
      [String(email).toLowerCase()]
    );
    return rows[0] || null;
  },

  async create(email) {
    const normalized = String(email).toLowerCase().trim();
    const result = await query(
      'INSERT INTO newsletter_subscribers (email) VALUES (?)',
      [normalized]
    );
    const rows = await query(
      'SELECT * FROM newsletter_subscribers WHERE id = ?',
      [result.insertId]
    );
    return rows[0];
  },

  async unsubscribe(email) {
    await query(
      'UPDATE newsletter_subscribers SET unsubscribed_at = NOW() WHERE email = ?',
      [String(email).toLowerCase()]
    );
  },

  async count() {
    const rows = await query(
      "SELECT COUNT(*) AS total FROM newsletter_subscribers WHERE unsubscribed_at IS NULL"
    );
    return Number(rows[0].total);
  },
};

export default NewsletterSubscriber;