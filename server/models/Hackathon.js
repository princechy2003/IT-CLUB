import { query } from '../config/db.js';
import { parseJson } from '../utils/helpers.js';

const BASE = 'SELECT * FROM hackathons';

export const shape = (row) => {
  if (!row) return null;
  return {
    ...row,
    prizes: parseJson(row.prizes),
    timeline: parseJson(row.timeline),
    tracks: parseJson(row.tracks),
    rules: parseJson(row.rules),
    faqs: parseJson(row.faqs),
    sponsors: parseJson(row.sponsors),
    min_team_size: Number(row.min_team_size),
    max_team_size: Number(row.max_team_size),
    registration_fee: Number(row.registration_fee),
    registration_open: Boolean(row.registration_open),
  };
};

const Hackathon = {
  async findById(id) {
    const rows = await query(`${BASE} WHERE id = ?`, [id]);
    return shape(rows[0]);
  },

  async findBySlug(slug) {
    const rows = await query(`${BASE} WHERE slug = ?`, [slug]);
    return shape(rows[0]);
  },

  /** The live/current edition, falling back to the most recent one. */
  async findCurrent() {
    const rows = await query(
      `${BASE} WHERE status = 'live' ORDER BY start_at DESC LIMIT 1`
    );
    if (rows[0]) return shape(rows[0]);
    const fallback = await query(`${BASE} ORDER BY start_at DESC LIMIT 1`);
    return shape(fallback[0]);
  },

  async findAll({ status } = {}) {
    const where = status ? 'WHERE status = ?' : '';
    const rows = await query(`${BASE} ${where} ORDER BY start_at DESC`, status ? [status] : []);
    return rows.map(shape);
  },

  async create(data) {
    const sql = `INSERT INTO hackathons
      (name, slug, tagline, description, theme, edition, year, start_at, end_at,
       registration_opens_at, registration_deadline, submission_deadline, venue, mode,
       hero_url, prize_pool, prizes, timeline, tracks, rules, faqs, sponsors,
       min_team_size, max_team_size, registration_fee, registration_open, status,
       contact_email, contact_phone)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
    const result = await query(sql, [
      data.name,
      data.slug,
      data.tagline ?? null,
      data.description ?? null,
      data.theme ?? null,
      data.edition ?? null,
      data.year ?? null,
      data.start_at,
      data.end_at ?? null,
      data.registration_opens_at ?? null,
      data.registration_deadline ?? null,
      data.submission_deadline ?? null,
      data.venue ?? null,
      data.mode ?? 'offline',
      data.hero_url ?? null,
      data.prize_pool ?? null,
      JSON.stringify(data.prizes ?? []),
      JSON.stringify(data.timeline ?? []),
      JSON.stringify(data.tracks ?? []),
      JSON.stringify(data.rules ?? []),
      JSON.stringify(data.faqs ?? []),
      JSON.stringify(data.sponsors ?? []),
      data.min_team_size ?? 2,
      data.max_team_size ?? 4,
      data.registration_fee ?? 0,
      data.registration_open ? 1 : 0,
      data.status ?? 'draft',
      data.contact_email ?? null,
      data.contact_phone ?? null,
    ]);
    return Hackathon.findById(result.insertId);
  },

  async update(id, data) {
    const jsonFields = ['prizes', 'timeline', 'tracks', 'rules', 'faqs', 'sponsors'];
    const allowed = [
      'name', 'slug', 'tagline', 'description', 'theme', 'edition', 'year', 'start_at',
      'end_at', 'registration_opens_at', 'registration_deadline', 'submission_deadline',
      'venue', 'mode', 'hero_url', 'prize_pool', ...jsonFields, 'min_team_size',
      'max_team_size', 'registration_fee', 'registration_open', 'status', 'contact_email',
      'contact_phone',
    ];

    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (data[key] === undefined) continue;
      sets.push(`\`${key}\` = ?`);
      if (jsonFields.includes(key)) params.push(JSON.stringify(data[key] ?? []));
      else if (key === 'registration_open') params.push(data[key] ? 1 : 0);
      else params.push(data[key]);
    }
    if (!sets.length) return Hackathon.findById(id);
    params.push(id);
    await query(`UPDATE hackathons SET ${sets.join(', ')} WHERE id = ?`, params);
    return Hackathon.findById(id);
  },

  async remove(id) {
    await query('DELETE FROM hackathons WHERE id = ?', [id]);
  },

  async count() {
    const rows = await query('SELECT COUNT(*) AS total FROM hackathons');
    return Number(rows[0].total);
  },
};

export default Hackathon;
