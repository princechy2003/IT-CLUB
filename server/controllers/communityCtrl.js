import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { query } from '../config/db.js';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';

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
    WHERE is_active = true AND role = 'participant' AND opt_in_directory = 1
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

  const existing = await NewsletterSubscriber.findByEmail(email);
  if (existing) {
    return res.status(200).json({ success: true, message: 'Already subscribed' });
  }

  await NewsletterSubscriber.create(email);
  res.status(201).json({ success: true, message: 'Subscribed successfully' });
});

export const listSubscribers = asyncHandler(async (_req, res) => {
  const subscribers = await NewsletterSubscriber.findAll();
  res.json({ success: true, data: { subscribers, total: subscribers.length } });
});

export const exportSubscribers = asyncHandler(async (_req, res) => {
  const subscribers = await NewsletterSubscriber.findAll();
  const lines = ['email,subscribed_at'];
  for (const s of subscribers) {
    lines.push(`${s.email},${s.subscribed_at}`);
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="newsletter_subscribers.csv"');
  res.send(lines.join('\n'));
});