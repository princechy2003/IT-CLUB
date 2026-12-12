import { query } from '../config/db.js';
import User from '../models/User.js';
import Team from '../models/Team.js';
import Submission from '../models/Submission.js';
import Judge from '../models/Judge.js';
import Hackathon from '../models/Hackathon.js';
import Contact from '../models/Contact.js';
import Announcement from '../models/Announcement.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { uploadBuffer } from '../config/cloudinary.js';

export const stats = asyncHandler(async (_req, res) => {
  const hackathon = await Hackathon.findCurrent();
  const hackathonId = hackathon?.id;

  const [userRows] = await Promise.all([
    query('SELECT role, COUNT(*) AS total FROM users GROUP BY role'),
  ]);
  const roleCounts = userRows.reduce((acc, r) => ({ ...acc, [r.role]: Number(r.total) }), {});

  const [teams, pendingTeams, submissions, judgedSubmissions, judges, contactsNew, announcements, avgRow] =
    await Promise.all([
      Team.count({}),
      Team.count({ status: 'pending' }),
      Submission.count({ hackathonId }),
      Submission.count({ hackathonId, status: 'scored' }),
      Judge.count({ hackathonId }),
      Contact.countNew(),
      Announcement.count(),
      query(
        'SELECT ROUND(AVG(average_score), 2) AS avg FROM submissions WHERE hackathon_id = ? AND average_score IS NOT NULL',
        [hackathonId || 0]
      ),
    ]);

  const recentTeams = await Team.list({ hackathonId, limit: 5 });
  const statusBreakdown = await Team.statusBreakdown(hackathonId);

  res.json({
    success: true,
    data: {
      users: {
        total: Object.values(roleCounts).reduce((a, b) => a + b, 0),
        participants: roleCounts.participant || 0,
        judges: roleCounts.judge || 0,
        admins: roleCounts.admin || 0,
      },
      teams,
      pendingTeams,
      submissions,
      judgedSubmissions,
      judges,
      contactsNew,
      announcements,
      averageScore: avgRow[0]?.avg == null ? null : Number(avgRow[0].avg),
      hackathon: hackathon
        ? {
            id: hackathon.id,
            name: hackathon.name,
            status: hackathon.status,
            start_at: hackathon.start_at,
            registration_deadline: hackathon.registration_deadline,
            submission_deadline: hackathon.submission_deadline,
          }
        : null,
      statusBreakdown,
      recentTeams,
    },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.list({ role: req.query.role || undefined, search: req.query.search || undefined });
  res.json({ success: true, data: { users } });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  if (Number(user.id) === Number(req.user.id) && req.body.is_active === false) {
    throw ApiError.badRequest('You cannot deactivate your own account');
  }
  const updated = await User.update(user.id, req.body);
  res.json({ success: true, message: 'User updated', data: { user: updated } });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  if (Number(user.id) === Number(req.user.id)) throw ApiError.badRequest('You cannot delete your own account');
  await User.remove(user.id);
  res.json({ success: true, message: 'User deleted' });
});

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No file uploaded');
  const folder = req.body.folder ? String(req.body.folder).replace(/[^a-z0-9_-]/gi, '') : 'misc';
  const result = await uploadBuffer(req.file.buffer, folder, req.file);
  res.status(201).json({ success: true, data: { url: result.url } });
});
