import { query } from '../config/db.js';

const Contact = {
  async findAll({ status } = {}) {
    const rows = await query(
      `SELECT * FROM contacts ${status ? 'WHERE status = ?' : ''} ORDER BY created_at DESC LIMIT 300`,
      status ? [status] : []
    );
    return rows;
  },

  async findById(id) {
    const rows = await query('SELECT * FROM contacts WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create(data) {
    const result = await query(
      'INSERT INTO contacts (name, email, subject, message) VALUES (?,?,?,?)',
      [data.name, String(data.email).toLowerCase(), data.subject, data.message]
    );
    const rows = await query('SELECT * FROM contacts WHERE id = ?', [result.insertId]);
    return rows[0];
  },

  async update(id, data) {
    const allowed = ['status', 'reply_message', 'replied_by'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (data[key] === undefined) continue;
      sets.push(`\`${key}\` = ?`);
      params.push(data[key]);
    }
    if (!sets.length) return Contact.findById(id);
    params.push(id);
    await query(`UPDATE contacts SET ${sets.join(', ')} WHERE id = ?`, params);
    return Contact.findById(id);
  },

  async remove(id) {
    await query('DELETE FROM contacts WHERE id = ?', [id]);
  },

  async countNew() {
    const rows = await query("SELECT COUNT(*) AS total FROM contacts WHERE status = 'new'");
    return Number(rows[0].total);
  },
};

export default Contact;
