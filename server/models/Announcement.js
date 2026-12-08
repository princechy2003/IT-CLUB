import { query, queryOne } from '../config/db.js';

const shape = (row) =>
  row ? { ...row, is_pinned: Boolean(row.is_pinned), is_published: Boolean(row.is_published) } : null;

const Announcement = {
  async findAll({ publishedOnly = true, limit = 50 } = {}) {
    const rows = await query(
      `SELECT a.*, u.name AS author_name, h.name AS hackathon_name
       FROM announcements a
       LEFT JOIN users u ON u.id = a.author_id
       LEFT JOIN hackathons h ON h.id = a.hackathon_id
       ${publishedOnly ? 'WHERE a.is_published = 1' : ''}
       ORDER BY a.is_pinned DESC, a.published_at DESC
       LIMIT ${Number(limit) || 50}`
    );
    return rows.map(shape);
  },

  async findById(id) {
    const rows = await query('SELECT * FROM announcements WHERE id = ?', [id]);
    return shape(rows[0]);
  },

  async create(data) {
    const result = await query(
      `INSERT INTO announcements (title, body, category, hackathon_id, is_pinned, is_published, author_id, published_at)
       VALUES (?,?,?,?,?,?,?,?)`,
      [
        data.title,
        data.body,
        data.category || 'general',
        data.hackathon_id || null,
        data.is_pinned ? 1 : 0,
        data.is_published === false ? 0 : 1,
        data.author_id || null,
        data.published_at || new Date(),
      ]
    );
    return Announcement.findById(result.insertId);
  },

  async update(id, data) {
    const allowed = ['title', 'body', 'category', 'hackathon_id', 'is_pinned', 'is_published'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (data[key] === undefined) continue;
      sets.push(`\`${key}\` = ?`);
      if (key === 'is_pinned' || key === 'is_published') params.push(data[key] ? 1 : 0);
      else params.push(data[key]);
    }
    if (!sets.length) return Announcement.findById(id);
    params.push(id);
    await query(`UPDATE announcements SET ${sets.join(', ')} WHERE id = ?`, params);
    return Announcement.findById(id);
  },

  async remove(id) {
    await query('DELETE FROM announcements WHERE id = ?', [id]);
  },

  async count() {
    const row = await queryOne('SELECT COUNT(*) AS total FROM announcements');
    return Number(row.total);
  },
};

export default Announcement;
