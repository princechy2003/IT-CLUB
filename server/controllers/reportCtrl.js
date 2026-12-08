import { query } from '../config/db.js';
import { asyncHandler } from '../utils/ApiError.js';
import { toCsv, sendCsv } from '../utils/csv.js';

const stamp = () => new Date().toISOString().slice(0, 10);

export const exportTeams = asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT t.*, h.name AS hackathon_name, u.name AS leader_name, u.email AS leader_email, u.phone AS leader_phone,
            (SELECT COUNT(*) FROM team_members m WHERE m.team_id = t.id) AS member_count,
            s.project_name
     FROM teams t
     JOIN hackathons h ON h.id = t.hackathon_id
     JOIN users u ON u.id = t.leader_id
     LEFT JOIN submissions s ON s.team_id = t.id
     ORDER BY t.created_at ASC`
  );

  sendCsv(
    res,
    `kitc-teams-${stamp()}.csv`,
    toCsv(rows, [
      { label: 'Team', key: 'name' },
      { label: 'Invite code', key: 'invite_code' },
      { label: 'Hackathon', key: 'hackathon_name' },
      { label: 'Track', key: 'track' },
      { label: 'Status', key: 'status' },
      { label: 'Table', key: 'table_no' },
      { label: 'Members', key: 'member_count' },
      { label: 'Leader', key: 'leader_name' },
      { label: 'Leader email', key: 'leader_email' },
      { label: 'Leader phone', key: 'leader_phone' },
      { label: 'Project', key: 'project_name' },
      { label: 'Registered at', key: 'created_at' },
      { label: 'Checked in at', key: 'checked_in_at' },
    ])
  );
});

export const exportParticipants = asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT m.*, t.name AS team_name, t.track, t.status AS team_status, t.checked_in_at
     FROM team_members m
     JOIN teams t ON t.id = m.team_id
     ORDER BY t.name ASC, m.is_leader DESC, m.id ASC`
  );

  sendCsv(
    res,
    `kitc-participants-${stamp()}.csv`,
    toCsv(rows, [
      { label: 'Team', key: 'team_name' },
      { label: 'Track', key: 'track' },
      { label: 'Team status', key: 'team_status' },
      { label: 'Name', key: 'name' },
      { label: 'Email', key: 'email' },
      { label: 'Phone', key: 'phone' },
      { label: 'College', key: 'college' },
      { label: 'Leader', value: (row) => (row.is_leader ? 'yes' : 'no') },
      { label: 'Checked in at', key: 'checked_in_at' },
    ])
  );
});

export const exportSubmissions = asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT s.*, t.name AS team_name, t.track,
            (SELECT COUNT(*) FROM scores sc WHERE sc.submission_id = s.id) AS judge_count,
            (SELECT ROUND(AVG(sc.total), 2) FROM scores sc WHERE sc.submission_id = s.id) AS avg_total
     FROM submissions s
     JOIN teams t ON t.id = s.team_id
     ORDER BY s.submitted_at ASC`
  );

  sendCsv(
    res,
    `kitc-submissions-${stamp()}.csv`,
    toCsv(rows, [
      { label: 'Project', key: 'project_name' },
      { label: 'Tagline', key: 'tagline' },
      { label: 'Team', key: 'team_name' },
      { label: 'Track', key: 'track' },
      { label: 'Status', key: 'status' },
      { label: 'Tech stack', key: 'tech_stack' },
      { label: 'Repo', key: 'repo_url' },
      { label: 'Demo', key: 'demo_url' },
      { label: 'Video', key: 'video_url' },
      { label: 'Average score', key: 'avg_total' },
      { label: 'Judges', key: 'judge_count' },
      { label: 'Submitted at', key: 'submitted_at' },
    ])
  );
});
