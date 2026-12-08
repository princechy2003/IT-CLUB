import Submission from '../models/Submission.js';
import Team from '../models/Team.js';
import Hackathon from '../models/Hackathon.js';
import Judge from '../models/Judge.js';
import Score from '../models/Score.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { uploadBuffer } from '../config/cloudinary.js';
import { sendSubmissionEmail } from '../utils/sendEmail.js';

const submissionWindowOpen = (hackathon) => {
  if (!hackathon?.submission_deadline) return true;
  return new Date(hackathon.submission_deadline) >= new Date();
};

export const submitProject = asyncHandler(async (req, res) => {
  const hackathon = req.body.hackathon_id
    ? await Hackathon.findById(req.body.hackathon_id)
    : await Hackathon.findCurrent();
  if (!hackathon) throw ApiError.notFound('No active hackathon');

  const team = await Team.findForUser(req.user.id, hackathon.id);
  if (!team) throw ApiError.badRequest('You must be part of a team to submit a project');
  if (Number(team.leader_id) !== Number(req.user.id)) {
    throw ApiError.forbidden('Only the team leader can submit the project');
  }
  if (team.status !== 'approved') {
    throw ApiError.badRequest(
      team.status === 'pending'
        ? 'Your team is still awaiting admin approval'
        : 'Only approved teams can submit a project'
    );
  }
  if (!submissionWindowOpen(hackathon)) throw ApiError.badRequest('The submission deadline has passed');

  let screenshot_url = req.body.screenshot_url || null;
  if (req.files?.length) {
    const uploaded = await Promise.all(
      req.files.slice(0, 3).map((file) => uploadBuffer(file.buffer, 'submissions', file))
    );
    screenshot_url = uploaded.map((u) => u.url).join(',');
  }

  const submission = await Submission.upsert({
    teamId: team.id,
    hackathonId: hackathon.id,
    userId: req.user.id,
    data: { ...req.body, screenshot_url, status: 'submitted' },
  });

  sendSubmissionEmail(req.user, submission, hackathon).catch((err) =>
    console.warn('[mail] submission email failed:', err.message)
  );

  res.status(201).json({ success: true, message: 'Project submitted', data: { submission } });
});

export const mySubmission = asyncHandler(async (req, res) => {
  const hackathon = await Hackathon.findCurrent();
  if (!hackathon) return res.json({ success: true, data: { submission: null, team: null } });

  const team = await Team.findForUser(req.user.id, hackathon.id);
  if (!team) return res.json({ success: true, data: { submission: null, team: null, hackathon } });

  const submission = await Submission.findByTeam(team.id);
  const members = await Team.members(team.id);
  res.json({ success: true, data: { submission, team: { ...team, members }, hackathon } });
});

export const listSubmissions = asyncHandler(async (req, res) => {
  let hackathonId = req.query.hackathon_id ? Number(req.query.hackathon_id) : undefined;
  let judgeId;

  if (req.user.role === 'judge') {
    const judge = await Judge.findByUserId(req.user.id);
    if (!judge) throw ApiError.forbidden('Your judge profile is not set up yet');
    hackathonId = judge.hackathon_id;
    judgeId = judge.id;
  }

  const submissions = await Submission.list({
    hackathonId,
    status: req.query.status || undefined,
    judgeId,
  });

  let scoredMap = new Map();
  if (req.user.role === 'judge') {
    const { query } = await import('../config/db.js');
    const rows = await query(
      'SELECT submission_id, total, feedback FROM scores WHERE judge_id = ?',
      [judgeId]
    );
    scoredMap = new Map(rows.map((r) => [Number(r.submission_id), r]));
  }

  res.json({
    success: true,
    data: {
      submissions: submissions.map((s) => ({
        ...s,
        my_score: scoredMap.get(Number(s.id)) || null,
      })),
    },
  });
});

export const getSubmission = asyncHandler(async (req, res) => {
  const submission = await Submission.findDetail(req.params.id);
  if (!submission) throw ApiError.notFound('Submission not found');

  if (req.user.role === 'participant') {
    const team = await Team.findById(submission.team_id);
    const members = await Team.members(team.id);
    const allowed =
      Number(team.leader_id) === Number(req.user.id) ||
      members.some((m) => Number(m.user_id) === Number(req.user.id));
    if (!allowed) throw ApiError.forbidden('You cannot view this submission');
  }

  const scores = ['admin', 'judge'].includes(req.user.role)
    ? await Score.forSubmission(submission.id)
    : [];

  res.json({ success: true, data: { submission: { ...submission, scores } } });
});

export const scoreSubmission = asyncHandler(async (req, res) => {
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw ApiError.notFound('Submission not found');

  const judge = await Judge.findByUserId(req.user.id);
  if (!judge || !judge.is_active) throw ApiError.forbidden('Only an active judge can score submissions');
  if (Number(judge.hackathon_id) !== Number(submission.hackathon_id)) {
    throw ApiError.forbidden('You are not assigned to this hackathon');
  }

  const { innovation, technical, design, impact, presentation, feedback } = req.body;
  const score = await Score.upsert({
    submission_id: submission.id,
    judge_id: judge.id,
    hackathon_id: submission.hackathon_id,
    scores: { innovation, technical, design, impact, presentation },
    feedback,
  });

  const average = await Submission.recalculateAverage(submission.id);
  res.status(201).json({
    success: true,
    message: 'Score saved',
    data: { score, average_score: average },
  });
});

export const setSubmissionStatus = asyncHandler(async (req, res) => {
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw ApiError.notFound('Submission not found');
  const allowed = ['draft', 'submitted', 'under_review', 'scored', 'disqualified'];
  if (!allowed.includes(req.body.status)) throw ApiError.badRequest('Invalid status');
  const updated = await Submission.setStatus(submission.id, req.body.status);
  res.json({ success: true, message: 'Submission updated', data: { submission: updated } });
});

export const leaderboard = asyncHandler(async (req, res) => {
  let hackathonId = req.query.hackathon_id ? Number(req.query.hackathon_id) : null;
  let hackathon = null;

  if (hackathonId) hackathon = await Hackathon.findById(hackathonId);
  else {
    hackathon = await Hackathon.findCurrent();
    hackathonId = hackathon?.id;
  }
  if (!hackathon) throw ApiError.notFound('No hackathon found');

  const entries = await Submission.leaderboard({
    hackathonId: hackathon.id,
    limit: req.query.limit ? Number(req.query.limit) : 50,
  });

  res.json({
    success: true,
    data: {
      hackathon: {
        id: hackathon.id,
        name: hackathon.name,
        slug: hackathon.slug,
        status: hackathon.status,
        end_at: hackathon.end_at,
      },
      entries,
      published: entries.length > 0,
    },
  });
});

export const participantSummary = asyncHandler(async (req, res) => {
  const hackathon = await Hackathon.findCurrent();
  if (!hackathon) return res.json({ success: true, data: { team: null, submission: null, hackathon: null } });

  const team = await Team.findForUser(req.user.id, hackathon.id);
  const members = team ? await Team.members(team.id) : [];
  const submission = team ? await Submission.findByTeam(team.id) : null;

  res.json({
    success: true,
    data: {
      hackathon,
      team: team ? { ...team, members } : null,
      submission: submission || null,
      deadlines: {
        registration: hackathon.registration_deadline,
        submission: hackathon.submission_deadline,
        start: hackathon.start_at,
        end: hackathon.end_at,
      },
    },
  });
});
