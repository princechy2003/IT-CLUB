import { query } from '../config/db.js';
import { parseJson } from '../utils/helpers.js';

const BASE = `SELECT events.*,
  (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = events.id) AS registration_count
  FROM events`;

const shape = (row) => (row ? { ...row, tags: parseJson(row.tags), is_featured: Boolean(row.is_featured) } : null);

const Event = {
  async findById(id) {
    const rows = await query(`${BASE} WHERE id = ?`, [id]);
    return shape(rows[0]);
  },

  async findBySlug(slug) {
    const rows = await query(`${BASE} WHERE slug = ?`, [slug]);
    return shape(rows[0]);
  },

  async findAll({ status, category, featured, limit = 100 } = {}) {
    const where = [];
    const params = [];
    if (status) {
      where.push('status = ?');
      params.push(status);
    }
    if (category) {
      where.push('category = ?');
      params.push(category);
    }
    if (featured) where.push('is_featured = 1');
    const rows = await query(
      `${BASE} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY is_featured DESC, start_at ASC LIMIT ${Number(limit) || 100}`,
      params
    );
    return rows.map(shape);
  },

  async upcoming(limit = 3) {
    const rows = await query(
      `${BASE} WHERE status = 'published' AND start_at >= NOW()
       ORDER BY start_at ASC LIMIT ${Number(limit)}`
    );
    return rows.map(shape);
  },

  async create(data) {
    const result = await query(
      `INSERT INTO events
        (title, slug, summary, description, category, cover_url, start_at, end_at,
         venue, mode, registration_url, capacity, status, is_featured, tags, created_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        data.title,
        data.slug,
        data.summary ?? null,
        data.description ?? null,
        data.category ?? 'workshop',
        data.cover_url ?? null,
        data.start_at,
        data.end_at ?? null,
        data.venue ?? null,
        data.mode ?? 'offline',
        data.registration_url ?? null,
        data.capacity ?? null,
        data.status ?? 'draft',
        data.is_featured ? 1 : 0,
        JSON.stringify(data.tags ?? []),
        data.created_by ?? null,
      ]
    );
    return Event.findById(result.insertId);
  },

  async update(id, data) {
    const allowed = [
      'title', 'slug', 'summary', 'description', 'category', 'cover_url', 'start_at', 'end_at',
      'venue', 'mode', 'registration_url', 'capacity', 'status', 'is_featured', 'tags',
    ];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (data[key] === undefined) continue;
      sets.push(`\`${key}\` = ?`);
      if (key === 'tags') params.push(JSON.stringify(data[key] ?? []));
      else if (key === 'is_featured') params.push(data[key] ? 1 : 0);
      else params.push(data[key]);
    }
    if (!sets.length) return Event.findById(id);
    params.push(id);
    await query(`UPDATE events SET ${sets.join(', ')} WHERE id = ?`, params);
    return Event.findById(id);
  },

  async remove(id) {
    await query('DELETE FROM events WHERE id = ?', [id]);
  },

  async count() {
    const rows = await query('SELECT COUNT(*) AS total FROM events');
    return Number(rows[0].total);
  },
};

export default Event;
