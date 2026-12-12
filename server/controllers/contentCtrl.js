import Setting from '../models/Setting.js';
import Announcement from '../models/Announcement.js';
import Contact from '../models/Contact.js';
import Feedback from '../models/Feedback.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { sendEmail } from '../utils/sendEmail.js';

/* ------------------------------- public -------------------------------- */

export const getSettings = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: { settings: await Setting.get() } });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await Setting.update(req.body);
  res.json({ success: true, message: 'Site settings saved', data: { settings } });
});

export const listAnnouncements = asyncHandler(async (req, res) => {
  const isStaff = req.user && ['admin', 'judge'].includes(req.user.role);
  const announcements = await Announcement.findAll({
    publishedOnly: !isStaff,
    limit: req.query.limit ? Number(req.query.limit) : 30,
  });
  res.json({ success: true, data: { announcements } });
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.create({ ...req.body, author_id: req.user.id });
  res.status(201).json({ success: true, message: 'Announcement published', data: { announcement } });
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const existing = await Announcement.findById(req.params.id);
  if (!existing) throw ApiError.notFound('Announcement not found');
  const announcement = await Announcement.update(existing.id, req.body);
  res.json({ success: true, message: 'Announcement updated', data: { announcement } });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const existing = await Announcement.findById(req.params.id);
  if (!existing) throw ApiError.notFound('Announcement not found');
  await Announcement.remove(existing.id);
  res.json({ success: true, message: 'Announcement deleted' });
});

export const submitFeedback = asyncHandler(async (req, res) => {
  const { q1, q2, page } = req.body;
  // `q1` is the rating, `q2` the free-text answer from the widget.
  const feedback = await Feedback.create({ rating: q1, message: q2, page });
  res.status(201).json({ success: true, message: 'Feedback received', data: { feedback } });
});

export const listFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findAll({ status: req.query.status || undefined });
  res.json({ success: true, data: { feedback, total: feedback.length } });
});

export const updateFeedbackStatus = asyncHandler(async (req, res) => {
  const existing = await Feedback.findById(req.params.id);
  if (!existing) throw ApiError.notFound('Feedback not found');
  const status = req.body.status === 'read' ? 'read' : 'new';
  const feedback = await Feedback.setStatus(existing.id, status);
  res.json({ success: true, data: { feedback } });
});

export const deleteFeedback = asyncHandler(async (req, res) => {
  const existing = await Feedback.findById(req.params.id);
  if (!existing) throw ApiError.notFound('Feedback not found');
  await Feedback.remove(existing.id);
  res.json({ success: true, message: 'Feedback deleted' });
});

export const submitContact = asyncHandler(async (req, res) => {
  const contact = await Contact.create(req.body);

  const settings = await Setting.get();
  sendEmail({
    to: process.env.CONTACT_INBOX || settings.email || process.env.SMTP_USER || 'kitc@kasturicollege.com',
    subject: `New KITC contact message: ${contact.subject}`,
    html: `<p><strong>${contact.name}</strong> (${contact.email}) wrote:</p><p>${contact.message}</p>`,
    text: `${contact.name} (${contact.email}): ${contact.message}`,
  }).catch((err) => console.warn('[mail] contact notification failed:', err.message));

  res.status(201).json({ success: true, message: "Message sent — we'll get back to you soon" });
});

export const listContacts = asyncHandler(async (req, res) => {
  const contacts = await Contact.findAll({ status: req.query.status || undefined });
  res.json({ success: true, data: { contacts } });
});

export const replyToContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) throw ApiError.notFound('Message not found');

  await sendEmail({
    to: contact.email,
    subject: `Re: ${contact.subject}`,
    html: `<p>Hi ${contact.name},</p><p>${req.body.reply_message.replace(/\n/g, '<br/>')}</p><p>— KITC Team</p>`,
  });

  const updated = await Contact.update(contact.id, {
    status: 'replied',
    reply_message: req.body.reply_message,
    replied_by: req.user.id,
  });
  res.json({ success: true, message: 'Reply sent', data: { contact: updated } });
});

export const updateContactStatus = asyncHandler(async (req, res) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) throw ApiError.notFound('Message not found');
  const updated = await Contact.update(contact.id, { status: req.body.status });
  res.json({ success: true, data: { contact: updated } });
});

export const deleteContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) throw ApiError.notFound('Message not found');
  await Contact.remove(contact.id);
  res.json({ success: true, message: 'Message deleted' });
});
