import Judge from '../models/Judge.js';
import User from '../models/User.js';
import Hackathon from '../models/Hackathon.js';
import Score from '../models/Score.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';

export const listJudges = asyncHandler(async (req, res) => {
  const judges = await Judge.list({
    hackathonId: req.query.hackathon_id ? Number(req.query.hackathon_id) : undefined,
  });
  res.json({ success: true, data: { judges } });
});

export const createJudge = asyncHandler(async (req, res) => {
  const { name, email, password, hackathon_id, expertise, organization, bio } = req.body;

  const hackathon = await Hackathon.findById(hackathon_id);
  if (!hackathon) throw ApiError.notFound('Hackathon not found');

  const existing = await User.findByEmail(email);
  if (existing && existing.role !== 'judge') {
    throw ApiError.conflict('That email already belongs to a participant or admin account');
  }
  if (existing) {
    const already = await Judge.findByUser(existing.id, hackathon.id);
    if (already) throw ApiError.conflict('This judge is already assigned to that hackathon');
  }

  const user = existing || (await User.create({ name, email, password, role: 'judge' }));
  const judge = await Judge.create({ user_id: user.id, hackathon_id: hackathon.id, expertise, bio, organization });

  res.status(201).json({ success: true, message: 'Judge added', data: { judge } });
});

export const updateJudge = asyncHandler(async (req, res) => {
  const judge = await Judge.findById(req.params.id);
  if (!judge) throw ApiError.notFound('Judge not found');

  const updated = await Judge.update(judge.id, req.body);
  if (req.body.name || req.body.email) {
    await User.update(judge.user_id, {
      ...(req.body.name ? { name: req.body.name } : {}),
    });
  }
  res.json({ success: true, message: 'Judge updated', data: { judge: updated } });
});

export const deleteJudge = asyncHandler(async (req, res) => {
  const judge = await Judge.findById(req.params.id);
  if (!judge) throw ApiError.notFound('Judge not found');
  const scored = await Score.count({ judgeId: judge.id });
  if (scored > 0) {
    await Judge.update(judge.id, { is_active: false });
    return res.json({ success: true, message: 'Judge deactivated (existing scores are preserved)' });
  }
  await Judge.remove(judge.id);
  return res.json({ success: true, message: 'Judge removed' });
});

export const myJudgeProfile = asyncHandler(async (req, res) => {
  const judge = await Judge.findByUserId(req.user.id);
  if (!judge) throw ApiError.notFound('No judge profile found for this account');
  const scores = await Score.count({ judgeId: judge.id });
  res.json({ success: true, data: { judge: { ...judge, scored_count: scores } } });
});
