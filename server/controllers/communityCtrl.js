import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { query } from '../config/db.js';

export const teamFinder = asyncHandler(async (_req, res) => {
  const teams = await query(`
    SELECT t.id, t.name, t.track, t.invite_code,
           (SELECT COUNT(*) FROM team_members tm WHERE tm.team_id = t.id) AS member_count,
           h.name AS hackathon_name, h.max_team_size
    FROM teams t
    LEFT JOIN hackathons h ON t.hackathon_id = h.id
    WHERE t.status = 'approved'
    HAVING member_count < h.max_team_size
    ORDER BY t.created_at DESC
    LIMIT 50
  `);

  res.json({ success: true, data: { teams } });
});

export const memberDirectory = asyncHandler(async (_req, res) => {
  const members = await query(`
    SELECT id, name, college, role, created_at
    FROM users
    WHERE is_active = true AND role = 'participant'
    ORDER BY created_at DESC
    LIMIT 100
  `);

  res.json({ success: true, data: { members } });
});

export const newsletterSignup = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw ApiError.badRequest('A valid email is required');
  }

  // Check if already subscribed
  const existing = await query(
    'SELECT id FROM newsletter_subscribers WHERE email = ?',
    [email]
  );
  if (existing.length > 0) {
    return res.status(200).json({ success: true, message: 'Already subscribed' });
  }

  // Insert into database
  await query(
    'INSERT INTO newsletter_subscribers (email) VALUES (?)',
    [email]
  );

  res.status(201).json({ success: true, message: 'Subscribed successfully' });
});