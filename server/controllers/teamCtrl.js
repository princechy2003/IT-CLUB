import Team from '../models/Team.js';
import Hackathon from '../models/Hackathon.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { randomCode, toSqlDateTime } from '../utils/helpers.js';
import { sendTeamRegistrationEmail } from '../utils/sendEmail.js';

const isRegistrationOpen = (hackathon) => {
  if (!hackathon.registration_open) return false;
  if (hackathon.registration_deadline && new Date(hackathon.registration_deadline) < new Date()) return false;
  return true;
};

const ensureCanManage = (team, user) => {
  if (user.role === 'admin') return;
  if (Number(team.leader_id) !== Number(user.id)) {
    throw ApiError.forbidden('Only the team leader can do that');
  }
};

const generateInviteCode = async () => {
  for (let i = 0; i < 6; i += 1) {
    const code = randomCode(8);
    if (!(await Team.findByInviteCode(code))) return code;
  }
  throw ApiError.internal('Could not generate an invite code, please retry');
};

export const createTeam = asyncHandler(async (req, res) => {
  const { name, track, members = [] } = req.body;
  const hackathonId = req.body.hackathon_id || req.body.hackathonId;

  const hackathon = hackathonId ? await Hackathon.findById(hackathonId) : await Hackathon.findCurrent();
  if (!hackathon) throw ApiError.notFound('No hackathon is accepting registrations');
  if (!isRegistrationOpen(hackathon)) throw ApiError.badRequest('Team registration is currently closed');

  const existing = await Team.findForUser(req.user.id, hackathon.id);
  if (existing) throw ApiError.conflict(`You are already registered with team "${existing.name}"`);
  const emailTaken = await Team.findByMemberEmail(req.user.email, hackathon.id);
  if (emailTaken) throw ApiError.conflict('Your email is already registered on another team');

  const min = Number(hackathon.min_team_size);
  const max = Number(hackathon.max_team_size);
  const totalMembers = 1 + members.length;
  if (totalMembers < min) throw ApiError.badRequest(`A team needs at least ${min} members`);
  if (totalMembers > max) throw ApiError.badRequest(`A team can have at most ${max} members`);

  const emails = new Set([req.user.email.toLowerCase()]);
  for (const member of members) {
    const email = member.email.toLowerCase();
    if (emails.has(email)) throw ApiError.badRequest(`Duplicate member email: ${email}`);
    emails.add(email);
    const onTeam = await Team.findByMemberEmail(email, hackathon.id);
    if (onTeam) throw ApiError.conflict(`${member.email} is already registered with team "${onTeam.name}"`);
  }

  const team = await Team.create({
    name,
    track,
    hackathon_id: hackathon.id,
    leader_id: req.user.id,
    invite_code: await generateInviteCode(),
    status: 'pending',
  });

  await Team.addMember(team.id, {
    user_id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    phone: req.user.phone,
    college: req.user.college,
    is_leader: true,
  });

  for (const member of members) {
    const knownUser = await User.findByEmail(member.email);
    await Team.addMember(team.id, {
      user_id: knownUser ? knownUser.id : null,
      name: member.name,
      email: member.email,
      phone: member.phone,
      college: member.college,
    });
  }

  const full = await Team.findWithMembers(team.id);
  sendTeamRegistrationEmail(req.user, { ...full, members: full.members }, hackathon).catch((err) =>
    console.warn('[mail] team registration failed:', err.message)
  );

  res.status(201).json({
    success: true,
    message: 'Team registered. An admin will review it shortly.',
    data: { team: full, hackathon: { id: hackathon.id, name: hackathon.name } },
  });
});

export const myTeam = asyncHandler(async (req, res) => {
  const hackathon = req.query.hackathon_id
    ? await Hackathon.findById(req.query.hackathon_id)
    : await Hackathon.findCurrent();
  if (!hackathon) return res.json({ success: true, data: { team: null, hackathon: null } });

  const team = await Team.findForUser(req.user.id, hackathon.id);
  if (!team) return res.json({ success: true, data: { team: null, hackathon } });

  const members = await Team.members(team.id);
  const submission = await Submission.findByTeam(team.id);
  res.json({
    success: true,
    data: { team: { ...team, members }, submission, hackathon },
  });
});

export const joinTeam = asyncHandler(async (req, res) => {
  const team = await Team.findByInviteCode(req.body.invite_code);
  if (!team) throw ApiError.notFound('No team matches that invite code');
  if (['rejected', 'disqualified'].includes(team.status)) throw ApiError.badRequest('This team is not accepting members');

  const hackathon = await Hackathon.findById(team.hackathon_id);
  if (!isRegistrationOpen(hackathon) && team.status !== 'approved') {
    throw ApiError.badRequest('Registration for this hackathon is closed');
  }

  const already = await Team.findForUser(req.user.id, team.hackathon_id);
  if (already) throw ApiError.conflict(`You are already on team "${already.name}"`);

  const members = await Team.members(team.id);
  if (members.length >= Number(hackathon.max_team_size)) throw ApiError.badRequest('This team is already full');
  if (members.some((m) => m.email.toLowerCase() === req.user.email.toLowerCase())) {
    throw ApiError.conflict('You are already a member of this team');
  }

  await Team.addMember(team.id, {
    user_id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    phone: req.user.phone,
    college: req.user.college,
  });

  const full = await Team.findWithMembers(team.id);
  res.json({ success: true, message: `Joined team "${team.name}"`, data: { team: full } });
});

export const updateTeam = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');
  ensureCanManage(team, req.user);

  const updated = await Team.update(team.id, req.body);
  res.json({ success: true, message: 'Team updated', data: { team: updated } });
});

export const addMember = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');
  ensureCanManage(team, req.user);

  const hackathon = await Hackathon.findById(team.hackathon_id);
  const members = await Team.members(team.id);
  if (members.length >= Number(hackathon.max_team_size)) throw ApiError.badRequest('This team is already full');
  if (members.some((m) => m.email.toLowerCase() === req.body.email.toLowerCase())) {
    throw ApiError.conflict('That email is already on this team');
  }

  const knownUser = await User.findByEmail(req.body.email);
  await Team.addMember(team.id, { ...req.body, user_id: knownUser ? knownUser.id : null });
  res.status(201).json({ success: true, message: 'Member added', data: { team: await Team.findWithMembers(team.id) } });
});

export const removeMember = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');

  const members = await Team.members(team.id);
  const target = members.find((m) => Number(m.id) === Number(req.params.memberId));
  if (!target) throw ApiError.notFound('Member not found');

  const isLeader = Number(team.leader_id) === Number(req.user.id);
  const isSelf = Number(target.user_id) === Number(req.user.id);
  if (!isLeader && !isSelf) throw ApiError.forbidden('You cannot remove this member');
  if (target.is_leader) throw ApiError.badRequest('The team leader cannot be removed. Transfer or delete the team instead.');

  await Team.removeMember(team.id, target.id);
  res.json({ success: true, message: 'Member removed', data: { team: await Team.findWithMembers(team.id) } });
});

export const listTeams = asyncHandler(async (req, res) => {
  const teams = await Team.list({
    hackathonId: req.query.hackathon_id ? Number(req.query.hackathon_id) : undefined,
    status: req.query.status || undefined,
    search: req.query.search || undefined,
  });
  res.json({ success: true, data: { teams } });
});

export const getTeam = asyncHandler(async (req, res) => {
  const team = await Team.findWithMembers(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');

  const isOwner = Number(team.leader_id) === Number(req.user.id);
  const isMember = team.members.some((m) => Number(m.user_id) === Number(req.user.id));
  if (!isOwner && !isMember && !['admin', 'judge'].includes(req.user.role)) {
    throw ApiError.forbidden('You cannot view this team');
  }

  const submission = await Submission.findByTeam(team.id);
  res.json({ success: true, data: { team, submission } });
});

export const setTeamStatus = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');

  const { status, rejection_reason, table_no } = req.body;
  const updated = await Team.update(team.id, {
    status,
    rejection_reason: status === 'rejected' ? rejection_reason || null : null,
    ...(table_no !== undefined ? { table_no } : {}),
  });
  res.json({ success: true, message: `Team marked ${status}`, data: { team: updated } });
});

/** Admin: mark a team as present at the venue (or clear it). */
export const setCheckIn = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');

  const checkedIn = Boolean(req.body.checked_in);
  const updated = await Team.update(team.id, {
    checked_in_at: checkedIn ? toSqlDateTime(new Date()) : null,
  });
  res.json({
    success: true,
    message: checkedIn ? 'Team checked in' : 'Check-in cleared',
    data: { team: updated },
  });
});

/** Public: participation certificate data, addressed by the team invite code. */
export const getCertificate = asyncHandler(async (req, res) => {
  const team = await Team.findByInviteCode(req.params.code);
  if (!team) throw ApiError.notFound('No team matches that code');
  if (team.status !== 'approved') {
    throw ApiError.badRequest('Certificates are issued once the team is approved');
  }

  const hackathon = await Hackathon.findById(team.hackathon_id);
  const members = await Team.members(team.id);
  res.json({ success: true, data: { team: { ...team, members }, hackathon } });
});

export const deleteTeam = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');
  await Team.remove(team.id);
  res.json({ success: true, message: 'Team deleted' });
});

export const regenerateInvite = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');
  ensureCanManage(team, req.user);
  const invite_code = await generateInviteCode();
  const updated = await Team.update(team.id, {});
  await (await import('../config/db.js')).query('UPDATE teams SET invite_code = ? WHERE id = ?', [
    invite_code,
    team.id,
  ]);
  res.json({ success: true, message: 'Invite code regenerated', data: { team: { ...updated, invite_code } } });
});
