import { query, queryOne } from '../config/db.js';

export const CRITERIA = ['innovation', 'technical', 'design', 'impact', 'presentation'];
export const MAX_PER_CRITERION = 10;

export const computeTotal = (scores) =>
  Math.round(
    CRITERIA.reduce((sum, key) => sum + Number(scores[key] || 0), 0) * 100
  ) / 100;

const Score = {
  async findById(id) {
    const rows = await query('SELECT * FROM scores WHERE id = ?', [id]);
    return rows[0] ? { ...rows[0], total: Number(rows[0].total) } : null;
  },

  async findBySubmissionAndJudge(submissionId, judgeId) {
    const rows = await query(
      'SELECT * FROM scores WHERE submission_id = ? AND judge_id = ?',
      [submissionId, judgeId]
    );
    return rows[0] ? { ...rows[0], total: Number(rows[0].total) } : null;
  },

  async forSubmission(submissionId) {
    const rows = await query(
      `SELECT sc.*, u.name AS judge_name
       FROM scores sc
       JOIN judges j ON j.id = sc.judge_id
       JOIN users u ON u.id = j.user_id
       WHERE sc.submission_id = ? ORDER BY sc.created_at ASC`,
      [submissionId]
    );
    return rows.map((r) => ({ ...r, total: Number(r.total) }));
  },

  async upsert({ submission_id, judge_id, hackathon_id, scores, feedback }) {
    const total = computeTotal(scores);
    const existing = await Score.findBySubmissionAndJudge(submission_id, judge_id);
    if (existing) {
      await query(
        `UPDATE scores SET innovation = ?, technical = ?, design = ?, impact = ?, presentation = ?,
           total = ?, feedback = ? WHERE id = ?`,
        [
          scores.innovation,
          scores.technical,
          scores.design,
          scores.impact,
          scores.presentation,
          total,
          feedback ?? null,
          existing.id,
        ]
      );
      return Score.findById(existing.id);
    }
    const result = await query(
      `INSERT INTO scores
        (submission_id, judge_id, hackathon_id, innovation, technical, design, impact, presentation, total, feedback)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [
        submission_id,
        judge_id,
        hackathon_id,
        scores.innovation,
        scores.technical,
        scores.design,
        scores.impact,
        scores.presentation,
        total,
        feedback ?? null,
      ]
    );
    return Score.findById(result.insertId);
  },

  async count({ judgeId } = {}) {
    const rows = await query(
      `SELECT COUNT(*) AS total FROM scores ${judgeId ? 'WHERE judge_id = ?' : ''}`,
      judgeId ? [judgeId] : []
    );
    return Number(rows[0].total);
  },

  async averageForHackathon(hackathonId) {
    const rows = await queryOne(
      'SELECT ROUND(AVG(total), 2) AS avg FROM scores WHERE hackathon_id = ?',
      [hackathonId]
    );
    return rows?.avg == null ? null : Number(rows.avg);
  },
};

export default Score;
