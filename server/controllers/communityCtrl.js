import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { query } from '../config/db.js';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import { sendNewsletterEmail, newsletterHtml } from '../utils/sendEmail.js';
import { unsubscribeUrl, verifyUnsubscribeToken } from '../utils/newsletterToken.js';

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
  res.send(`\uFEFF${lines.join('\n')}`);
});

/** Admin: preview or send one campaign to every active subscriber. */
export const sendNewsletter = asyncHandler(async (req, res) => {
  const { subject, message, testEmail } = req.body;

  if (testEmail) {
    const result = await sendNewsletterEmail({
      to: testEmail,
      subject: `[Test] ${subject}`,
      message,
      unsubscribeUrl: unsubscribeUrl(testEmail),
    });
    return res.json({
      success: true,
      message: 'Test email sent',
      data: { sent: 1, failed: 0, total: 1, preview: Boolean(result?.preview) },
    });
  }

  const subscribers = await NewsletterSubscriber.findAll();
  let sent = 0;
  let failed = 0;

  // Send in small batches so a large list does not open hundreds of sockets.
  for (let index = 0; index < subscribers.length; index += 20) {
    const batch = subscribers.slice(index, index + 20);
    const results = await Promise.allSettled(
      batch.map((subscriber) =>
        sendNewsletterEmail({
          to: subscriber.email,
          subject,
          message,
          unsubscribeUrl: unsubscribeUrl(subscriber.email),
        })
      )
    );
    for (const result of results) {
      if (result.status === 'fulfilled') sent += 1;
      else failed += 1;
    }
  }

  res.json({
    success: true,
    message: `Campaign sent to ${sent} subscriber${sent === 1 ? '' : 's'}`,
    data: { sent, failed, total: subscribers.length },
  });
});

/** Admin: a rendered preview of the campaign email. */
export const previewNewsletter = asyncHandler(async (req, res) => {
  const { subject, message } = req.body;
  if (!subject || !message) throw ApiError.badRequest('Subject and message are required');
  res.json({
    success: true,
    data: {
      html: newsletterHtml({ subject, message, unsubscribeUrl: unsubscribeUrl('preview@example.com') }),
      total: await NewsletterSubscriber.count(),
    },
  });
});

/** Public: one-click unsubscribe from a campaign footer. */
export const unsubscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || req.query.email || '').toLowerCase().trim();
  const token = String(req.body.token || req.query.token || '');
  if (!email || !verifyUnsubscribeToken(email, token)) {
    throw ApiError.badRequest('This unsubscribe link is not valid');
  }
  await NewsletterSubscriber.unsubscribe(email);
  res.json({ success: true, message: 'You are unsubscribed' });
});