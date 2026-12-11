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

  res.json({ success: true, data: { days, series, totals } });
});
