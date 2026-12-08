import { query, queryOne } from '../config/db.js';

const Judge = {
  async findById(id) {
    const row = await queryOne(
      `SELECT j.*, u.name, u.email, u.avatar_url
       FROM judges j JOIN users u ON u.id = j.user_id WHERE j.id = ?`,
      [id]
    );
    return row ? { ...row, is_active: Boolean(row.is_active) } : null;
  },

  async findByUser(userId, hackathonId) {
    const row = await queryOne('SELECT * FROM judges WHERE user_id = ? AND hackathon_id = ?', [
      userId,
      hackathonId,
    ]);
    return row ? { ...row, is_active: Boolean(row.is_active) } : null;
  },

  async findByUserId(userId) {
    const row = await queryOne('SELECT * FROM judges WHERE user_id = ? ORDER BY id ASC LIMIT 1', [userId]);
    return row ? { ...row, is_active: Boolean(row.is_active) } : null;
  },

  async list({ hackathonId } = {}) {
    const rows = await query(
      `SELECT j.*, u.name, u.email, u.avatar_url, h.name AS hackathon_name,
              (SELECT COUNT(*) FROM scores sc WHERE sc.judge_id = j.id) AS scored_count
       FROM judges j
       JOIN users u ON u.id = j.user_id
       JOIN hackathons h ON h.id = j.hackathon_id
       ${hackathonId ? 'WHERE j.hackathon_id = ?' : ''}
       ORDER BY j.created_at DESC`,
      hackathonId ? [hackathonId] : []
    );
    return rows.map((r) => ({ ...r, is_active: Boolean(r.is_active), scored_count: Number(r.scored_count) }));
  },

  async create({ user_id, hackathon_id, expertise, bio, organization }) {
    const result = await query(
      `INSERT INTO judges (user_id, hackathon_id, expertise, bio, organization)
       VALUES (?,?,?,?,?)`,
      [user_id, hackathon_id, expertise || null, bio || null, organization || null]
    );
    return Judge.findById(result.insertId);
  },

  async update(id, data) {
    const allowed = ['expertise', 'bio', 'organization', 'is_active', 'hackathon_id', 'user_id'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (data[key] === undefined) continue;
      sets.push(`\`${key}\` = ?`);
      if (key === 'is_active') params.push(data[key] ? 1 : 0);
      else params.push(data[key]);
    }
    if (!sets.length) return Judge.findById(id);
    params.push(id);
    await query(`UPDATE judges SET ${sets.join(', ')} WHERE id = ?`, params);
    return Judge.findById(id);
  },

  async remove(id) {
    await query('DELETE FROM judges WHERE id = ?', [id]);
  },

  async count({ hackathonId } = {}) {
    const rows = await query(
      `SELECT COUNT(*) AS total FROM judges ${hackathonId ? 'WHERE hackathon_id = ?' : ''}`,
      hackathonId ? [hackathonId] : []
    );
    return Number(rows[0].total);
  },
};

export default Judge;
