import { query } from '../config/db.js';
import PageView, { dayExpr } from '../models/PageView.js';
import { asyncHandler } from '../utils/ApiError.js';

/** Public: record one page visit. Fire-and-forget from the client. */
export const trackVisit = asyncHandler(async (req, res) => {
  const path = typeof req.body?.path === 'string' ? req.body.path : '/';
  await PageView.record(path);
  res.status(204).end();
});

const toDayMap = (rows) =>
  rows.reduce((acc, row) => {
    acc[String(row.day)] = Number(row.total);
    return acc;
  }, {});

/** Admin: visits, signups and teams per day for the last N days. */
export const analytics = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(Number(req.query.days) || 30, 7), 90);

  const today = new Date();
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - (days - 1));
  const startStr = start.toISOString().slice(0, 10);

  const [visitRows, signupRows, teamRows] = await Promise.all([
    PageView.dailySince(startStr),
    query(
      `SELECT ${dayExpr()} AS day, COUNT(*) AS total
       FROM users WHERE role = 'participant' AND created_at >= ?
       GROUP BY ${dayExpr()}`,
      [startStr]
    ),
    query(
      `SELECT ${dayExpr()} AS day, COUNT(*) AS total
       FROM teams WHERE created_at >= ?
       GROUP BY ${dayExpr()}`,
      [startStr]
    ),
  ]);

  const vMap = toDayMap(visitRows);
  const sMap = toDayMap(signupRows);
  const tMap = toDayMap(teamRows);

  const series = [];
  const totals = { visits: 0, signups: 0, teams: 0 };
  for (let i = 0; i < days; i += 1) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    const visits = vMap[key] || 0;
    const signups = sMap[key] || 0;
    const teams = tMap[key] || 0;
    totals.visits += visits;
    totals.signups += signups;
    totals.teams += teams;
    series.push({ date: key, visits, signups, teams });
  }

  // What people read, and which events they actually want to attend.
  const todayStr = new Date().toISOString().slice(0, 10);
  const [topPageRows, eventRows] = await Promise.all([
    query(
      `SELECT path, COUNT(*) AS total FROM page_views
       WHERE created_at >= ? GROUP BY path ORDER BY total DESC LIMIT 8`,
      [startStr]
    ),
    query(
      `SELECT e.id, e.title, e.slug, e.start_at, e.capacity,
              (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id) AS registrations
       FROM events e
       WHERE e.status = 'published' AND (e.end_at IS NULL OR e.end_at >= ?)
       ORDER BY e.start_at ASC LIMIT 8`,
      [todayStr]
    ),
  ]);

  const topPages = topPageRows.map((row) => ({ path: row.path || '/', total: Number(row.total) }));
  const eventInterest = eventRows.map((row) => ({
    id: Number(row.id),
    title: row.title,
    slug: row.slug,
    start_at: row.start_at,
    capacity: row.capacity == null ? null : Number(row.capacity),
    registrations: Number(row.registrations),
  }));

  res.json({ success: true, data: { days, series, totals, topPages, eventInterest } });
});
