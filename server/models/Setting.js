import { query } from '../config/db.js';
import { parseJson } from '../utils/helpers.js';

const shape = (row) =>
  row
    ? {
        ...row,
        socials: parseJson(row.socials, {}),
        stats: parseJson(row.stats, []),
        achievers: parseJson(row.achievers, []),
        moments: parseJson(row.moments, []),
        wings: parseJson(row.wings, []),
        team: parseJson(row.team, []),
        projects: parseJson(row.projects, []),
        packages: parseJson(row.packages, []),
      }
    : null;

const JSON_FIELDS = ['socials', 'stats', 'achievers', 'moments', 'wings', 'team', 'projects', 'packages'];

const Setting = {
  async get() {
    const rows = await query('SELECT * FROM settings WHERE id = 1');
    if (rows[0]) return shape(rows[0]);
    await query('INSERT IGNORE INTO settings (id) VALUES (1)');
    const created = await query('SELECT * FROM settings WHERE id = 1');
    return shape(created[0]);
  },

  async update(data) {
    const allowed = [
      'club_name',
      'tagline',
      'about',
      'mission',
      'email',
      'phone',
      'address',
      'socials',
      'stats',
      'hero_image',
      'hero_title',
      'hero_subtitle',
      'achievers',
      'moments',
      'wings',
      'team',
      'projects',
      'packages',
    ];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (data[key] === undefined) continue;
      sets.push(`\`${key}\` = ?`);
      if (JSON_FIELDS.includes(key)) params.push(JSON.stringify(data[key]));
      else params.push(data[key]);
    }
    await Setting.get();
    if (sets.length) await query(`UPDATE settings SET ${sets.join(', ')} WHERE id = 1`, params);
    return Setting.get();
  },
};

export default Setting;
