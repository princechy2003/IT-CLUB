import { query, queryOne } from '../config/db.js';

const shapeTeam = (row) =>
  row
    ? {
        ...row,
        id: Number(row.id),
        hackathon_id: Number(row.hackathon_id),
        leader_id: Number(row.leader_id),
        member_count: row.member_count != null ? Number(row.member_count) : undefined,
      }
    : null;

const Team = {
  async findById(id) {
    const row = await queryOne('SELECT * FROM teams WHERE id = ?', [id]);
    return shapeTeam(row);
  },

  async findWithMembers(id) {
    const team = await Team.findById(id);
    if (!team) return null;
    const members = await query(
      'SELECT * FROM team_members WHERE team_id = ? ORDER BY is_leader DESC, id ASC',
      [id]
    );
    return { ...team, members };
  },

  async findByInviteCode(code) {
    const row = await queryOne('SELECT * FROM teams WHERE invite_code = ?', [String(code).toUpperCase()]);
    return shapeTeam(row);
  },

  async findByLeader(userId, hackathonId) {
    const row = await queryOne('SELECT * FROM teams WHERE leader_id = ? AND hackathon_id = ?', [
      userId,
      hackathonId,
    ]);
    return shapeTeam(row);
  },

  /** Any team (as leader or member) the user belongs to for a hackathon. */
  async findForUser(userId, hackathonId) {
    const row = await queryOne(
      `SELECT t.* FROM teams t
       JOIN team_members m ON m.team_id = t.id
       WHERE m.user_id = ? AND t.hackathon_id = ?
       LIMIT 1`,
      [userId, hackathonId]
    );
    return shapeTeam(row);
  },

  async findByMemberEmail(email, hackathonId) {
    const row = await queryOne(
      `SELECT t.* FROM teams t
       JOIN team_members m ON m.team_id = t.id
       WHERE m.email = ? AND t.hackathon_id = ?
       LIMIT 1`,
      [String(email).toLowerCase(), hackathonId]
    );
    return shapeTeam(row);
  },

  async list({ hackathonId, status, search, limit = 200 } = {}) {
    const where = [];
    const params = [];
    if (hackathonId) {
      where.push('t.hackathon_id = ?');
      params.push(hackathonId);
    }
    if (status) {
      where.push('t.status = ?');
      params.push(status);
    }
    if (search) {
      where.push('(t.name LIKE ? OR t.invite_code LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    const rows = await query(
      `SELECT t.*, u.name AS leader_name, u.email AS leader_email,
              (SELECT COUNT(*) FROM team_members m WHERE m.team_id = t.id) AS member_count,
              h.name AS hackathon_name
       FROM teams t
       JOIN users u ON u.id = t.leader_id
       JOIN hackathons h ON h.id = t.hackathon_id
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY t.created_at DESC LIMIT ${Number(limit) || 200}`,
      params
    );
    return rows.map(shapeTeam);
  },

  async create(data) {
    const result = await query(
      `INSERT INTO teams (name, hackathon_id, track, leader_id, invite_code, status, table_no)
       VALUES (?,?,?,?,?,?,?)`,
      [
        data.name,
        data.hackathon_id,
        data.track,
        data.leader_id,
        data.invite_code,
        data.status || 'pending',
        data.table_no || null,
      ]
    );
    return Team.findById(result.insertId);
  },

  async addMember(teamId, member) {
    await query(
      `INSERT INTO team_members (team_id, user_id, name, email, phone, college, is_leader)
       VALUES (?,?,?,?,?,?,?)`,
      [
        teamId,
        member.user_id || null,
        member.name,
        String(member.email).toLowerCase(),
        member.phone || null,
        member.college || null,
        member.is_leader ? 1 : 0,
      ]
    );
  },

  async removeMember(teamId, memberId) {
    await query('DELETE FROM team_members WHERE id = ? AND team_id = ?', [memberId, teamId]);
  },

  async countMembers(teamId) {
    const rows = await query('SELECT COUNT(*) AS total FROM team_members WHERE team_id = ?', [teamId]);
    return Number(rows[0].total);
  },

  async members(teamId) {
    return query('SELECT * FROM team_members WHERE team_id = ? ORDER BY is_leader DESC, id ASC', [teamId]);
  },

  async update(id, data) {
    const allowed = ['name', 'track', 'status', 'rejection_reason', 'table_no', 'checked_in_at'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (data[key] === undefined) continue;
      sets.push(`\`${key}\` = ?`);
      params.push(data[key]);
    }
    if (!sets.length) return Team.findById(id);
    params.push(id);
    await query(`UPDATE teams SET ${sets.join(', ')} WHERE id = ?`, params);
    return Team.findById(id);
  },

  async remove(id) {
    await query('DELETE FROM teams WHERE id = ?', [id]);
  },

  async count({ status } = {}) {
    const rows = status
      ? await query('SELECT COUNT(*) AS total FROM teams WHERE status = ?', [status])
      : await query('SELECT COUNT(*) AS total FROM teams');
    return Number(rows[0].total);
  },

  async statusBreakdown(hackathonId) {
    const rows = await query(
      `SELECT status, COUNT(*) AS total FROM teams
       ${hackathonId ? 'WHERE hackathon_id = ?' : ''} GROUP BY status`,
      hackathonId ? [hackathonId] : []
    );
    return rows.reduce((acc, r) => ({ ...acc, [r.status]: Number(r.total) }), {});
  },
};

export default Team;
