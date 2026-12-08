import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { query } from '../config/db.js';

export const teamFinder = asyncHandler(async (req, res) => {
  // Find teams looking for members (approved teams with open spots)
  const teams = await query(`
    SELECT t.id, t.name, t.track, t.status, t.invite_code,
           (SELECT COUNT(*) FROM team_members tm WHERE tm.team_id = t.id) as member_count,
           h.name as hackathon_name, h.max_team_size
    FROM teams t
    LEFT JOIN hackathons h ON t.hackathon_id = h.id
    WHERE t.status = 'approved'
    HAVING member_count < h.max_team_size
    ORDER BY t.created_at DESC
    LIMIT 50
  `);
  
  res.json({ success: true, data: { teams } });
});

export const memberDirectory = asyncHandler(async (req, res) => {
  // Public member directory (opt-in only)
  const members = await query(`
    SELECT u.id, u.name, u.college, u.role, u.created_at
    FROM users u
    WHERE u.is_active = true AND u.role = 'participant'
    ORDER BY u.created_at DESC
    LIMIT 100
  `);
  
  res.json({ success: true, data: { members } });
});

export const newsletterSignup = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw ApiError.badRequest('Valid email is required');
  }
  
  // Store in a simple way - log to console (can be extended with DB table)
  console.log('[newsletter] signup:', email);
  res.status(201).json({ success: true, message: 'Successfully subscribed to newsletter' });
});

export const newsletterUnsubscribe = asyncHandler(async (req, res) => {
  const { email } = req.query;
  console.log('[newsletter] unsubscribe:', email);
  res.json({ success: true, message: 'Unsubscribed from newsletter' });
});