import bcrypt from 'bcryptjs';
import { query, queryOne } from '../config/db.js';

const PUBLIC_FIELDS =
  'id, name, email, role, phone, college, avatar_url, email_verified, is_active, opt_in_directory, created_at, updated_at';

export const shape = (row) => {
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    email_verified: Boolean(row.email_verified),
    is_active: Boolean(row.is_active),
    opt_in_directory: Boolean(row.opt_in_directory),
  };
};

const User = {
  async findByEmail(email, { withPassword = false } = {}) {
    const fields = withPassword ? `${PUBLIC_FIELDS}, password_hash, refresh_version` : PUBLIC_FIELDS;
    const row = await queryOne(`SELECT ${fields} FROM users WHERE email = ?`, [
      String(email).toLowerCase(),
    ]);
    return shape(row);
  },

  async findById(id, { withPassword = false } = {}) {
    const fields = withPassword ? `${PUBLIC_FIELDS}, password_hash, refresh_version` : PUBLIC_FIELDS;
    const row = await queryOne(`SELECT ${fields} FROM users WHERE id = ?`, [id]);
    return shape(row);
  },

  async create({ name, email, password, role = 'participant', phone, college }) {
    const password_hash = await bcrypt.hash(password, 12);
    const result = await query(
      `INSERT INTO users (name, email, password_hash, role, phone, college)
       VALUES (?,?,?,?,?,?)`,
      [name, String(email).toLowerCase(), password_hash, role, phone || null, college || null]
    );
    return User.findById(result.insertId);
  },

  async createRaw({ name, email, passwordHash, role = 'participant' }) {
    const result = await query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)',
      [name, String(email).toLowerCase(), passwordHash, role]
    );
    return User.findById(result.insertId);
  },

  async update(id, data) {
    const allowed = ['name', 'phone', 'college', 'avatar_url', 'email_verified', 'is_active', 'role', 'opt_in_directory'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (data[key] === undefined) continue;
      sets.push(`\`${key}\` = ?`);
      if (key === 'email_verified' || key === 'is_active' || key === 'opt_in_directory') params.push(data[key] ? 1 : 0);
      else params.push(data[key]);
    }
    if (!sets.length) return User.findById(id);
    params.push(id);
    await query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, params);
    return User.findById(id);
  },

  async updatePassword(id, password) {
    const password_hash = await bcrypt.hash(password, 12);
    await query('UPDATE users SET password_hash = ?, refresh_version = refresh_version + 1 WHERE id = ?', [
      password_hash,
      id,
    ]);
  },

  async bumpRefreshVersion(id) {
    await query('UPDATE users SET refresh_version = refresh_version + 1 WHERE id = ?', [id]);
  },

  async verifyPassword(plain, hash) {
    return bcrypt.compare(plain, hash);
  },

  async list({ role, search } = {}) {
    const where = [];
    const params = [];
    if (role) {
      where.push('role = ?');
      params.push(role);
    }
    if (search) {
      where.push('(name LIKE ? OR email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    const rows = await query(
      `SELECT ${PUBLIC_FIELDS} FROM users ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY created_at DESC LIMIT 500`,
      params
    );
    return rows.map(shape);
  },

  async remove(id) {
    await query('DELETE FROM users WHERE id = ?', [id]);
  },

  async count() {
    const rows = await query('SELECT COUNT(*) AS total FROM users');
    return Number(rows[0].total);
  },
};

export default User;
