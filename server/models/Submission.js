import { query, queryOne } from '../config/db.js';
import { parseJson } from '../utils/helpers.js';

export const shape = (row) =>
  row
    ? {
        ...row,
        id: Number(row.id),
        tech_stack: parseJson(row.tech_stack),
        average_score: row.average_score == null ? null : Number(row.average_score),
      }
    : null;

const Submission = {
  async findById(id) {
    const row = await queryOne('SELECT * FROM submissions WHERE id = ?', [id]);
    return shape(row);
  },

  async findByTeam(teamId) {
    const row = await queryOne('SELECT * FROM submissions WHERE team_id = ?', [teamId]);
    return shape(row);
  },

  async findDetail(id) {
    const row = await queryOne(
      `SELECT s.*, t.name AS team_name, t.track, t.status AS team_status, t.table_no,
              h.name AS hackathon_name, h.submission_deadline, u.name AS submitted_by_name
       FROM submissions s
       JOIN teams t ON t.id = s.team_id
       JOIN hackathons h ON h.id = s.hackathon_id
       JOIN users u ON u.id = s.submitted_by
       WHERE s.id = ?`,
      [id]
    );
    return shape(row);
  },

  async list({ hackathonId, status, judgeId, limit = 200 } = {}) {
    const where = [];
    const params = [];
    if (hackathonId) {
      where.push('s.hackathon_id = ?');
      params.push(hackathonId);
    }
    if (status) {
      where.push('s.status = ?');
      params.push(status);
    }
    if (judgeId) {
      where.push('(SELECT COUNT(*) FROM scores sc WHERE sc.submission_id = s.id AND sc.judge_id = ?) = 0');
      params.push(judgeId);
    }
    const rows = await query(
      `SELECT s.*, t.name AS team_name, t.track, u.name AS submitted_by_name,
              (SELECT COUNT(*) FROM scores sc WHERE sc.submission_id = s.id) AS score_count
       FROM submissions s
       JOIN teams t ON t.id = s.team_id
       JOIN users u ON u.id = s.submitted_by
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY s.submitted_at DESC LIMIT ${Number(limit) || 200}`,
      params
    );
    return rows.map(shape);
  },

  async leaderboard({ hackathonId, limit = 50 } = {}) {
    const rows = await query(
      `SELECT s.id, s.project_name, s.tagline, s.average_score, s.status, s.rank_no,
              t.name AS team_name, t.track, t.id AS team_id,
              (SELECT COUNT(*) FROM scores sc WHERE sc.submission_id = s.id) AS judge_count
       FROM submissions s
       JOIN teams t ON t.id = s.team_id
       WHERE s.hackathon_id = ?
         AND s.status IN ('submitted','under_review','scored')
         AND s.average_score IS NOT NULL
       ORDER BY s.average_score DESC, s.submitted_at ASC
       LIMIT ${Number(limit) || 50}`,
      [hackathonId]
    );
    return rows.map((r, i) => ({
      ...r,
      rank: i + 1,
      average_score: Number(r.average_score),
      judge_count: Number(r.judge_count),
    }));
  },

  async upsert({ teamId, hackathonId, userId, data }) {
    const existing = await Submission.findByTeam(teamId);
    const payload = [
      data.project_name,
      data.tagline ?? null,
      data.description ?? null,
      data.problem_statement ?? null,
      JSON.stringify(data.tech_stack ?? []),
      data.repo_url ?? null,
      data.demo_url ?? null,
      data.video_url ?? null,
      data.screenshot_url ?? null,
      data.ppt_url ?? null,
      data.status || 'submitted',
    ];

    if (existing) {
      await query(
        `UPDATE submissions SET project_name = ?, tagline = ?, description = ?, problem_statement = ?,
           tech_stack = ?, repo_url = ?, demo_url = ?, video_url = ?, screenshot_url = ?, ppt_url = ?,
           status = ?, submitted_at = NOW()
         WHERE id = ?`,
        [...payload, existing.id]
      );
      return Submission.findById(existing.id);
    }

    const result = await query(
      `INSERT INTO submissions
        (project_name, tagline, description, problem_statement, tech_stack, repo_url, demo_url,
         video_url, screenshot_url, ppt_url, status, team_id, hackathon_id, submitted_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [...payload, teamId, hackathonId, userId]
    );
    return Submission.findById(result.insertId);
  },

  async recalculateAverage(submissionId) {
    const rows = await query(
      'SELECT ROUND(AVG(total), 2) AS avg, COUNT(*) AS total FROM scores WHERE submission_id = ?',
      [submissionId]
    );
    const avg = rows[0]?.avg == null ? null : Number(rows[0].avg);
    const count = Number(rows[0]?.total || 0);
    await query('UPDATE submissions SET average_score = ?, status = ? WHERE id = ?', [
      avg,
      count > 0 ? 'scored' : 'submitted',
      submissionId,
    ]);
    return avg;
  },

  async setStatus(id, status) {
    await query('UPDATE submissions SET status = ? WHERE id = ?', [status, id]);
    return Submission.findById(id);
  },

  async count({ hackathonId, status } = {}) {
    const where = [];
    const params = [];
    if (hackathonId) {
      where.push('hackathon_id = ?');
      params.push(hackathonId);
    }
    if (status) {
      where.push('status = ?');
      params.push(status);
    }
    const rows = await query(
      `SELECT COUNT(*) AS total FROM submissions ${where.length ? `WHERE ${where.join(' AND ')}` : ''}`,
      params
    );
    return Number(rows[0].total);
  },
};

export default Submission;
