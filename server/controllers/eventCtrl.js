import Event from '../models/Event.js';
import EventRegistration from '../models/EventRegistration.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { uniqueSlug, toSqlDateTime } from '../utils/helpers.js';
import { uploadBuffer } from '../config/cloudinary.js';
import { toCsv, sendCsv } from '../utils/csv.js';
import { sendEventRegistrationEmail } from '../utils/sendEmail.js';

const serialize = (event) => ({
  ...event,
  id: Number(event.id),
  registration_count: Number(event.registration_count || 0),
});

const seatsLeft = (event) => {
  if (!event.capacity) return null;
  return Math.max(0, Number(event.capacity) - Number(event.registration_count || 0));
};

const normalize = (body) => {
  const data = { ...body };
  if (data.start_at) data.start_at = toSqlDateTime(data.start_at);
  if (data.end_at) data.end_at = toSqlDateTime(data.end_at);
  if (data.capacity === '' || data.capacity === undefined) data.capacity = null;
  for (const key of ['summary', 'description', 'venue', 'registration_url', 'cover_url']) {
    if (data[key] === '') data[key] = null;
  }
  return data;
};

export const listEvents = asyncHandler(async (req, res) => {
  const isStaff = req.user && ['admin', 'judge'].includes(req.user.role);
  const { category, featured, status, limit } = req.query;

  const events = await Event.findAll({
    status: isStaff && status ? status : 'published',
    category: category || undefined,
    featured: featured === 'true',
    limit: limit ? Math.min(Number(limit), 200) : 100,
  });

  res.json({ success: true, data: { events: events.map(serialize) } });
});

export const listAdminEvents = asyncHandler(async (req, res) => {
  const events = await Event.findAll({
    status: req.query.status || undefined,
    category: req.query.category || undefined,
    limit: 200,
  });
  res.json({ success: true, data: { events: events.map(serialize) } });
});

export const getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findBySlug(req.params.slug);
  if (!event) throw ApiError.notFound('Event not found');
  const isStaff = req.user && ['admin', 'judge'].includes(req.user.role);
  if (event.status !== 'published' && !isStaff) throw ApiError.notFound('Event not found');

  const related = (await Event.findAll({ status: 'published', category: event.category, limit: 4 }))
    .filter((e) => e.id !== event.id)
    .slice(0, 3)
    .map(serialize);

  res.json({
    success: true,
    data: { event: { ...serialize(event), seats_left: seatsLeft(event) }, related },
  });
});

export const registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findBySlug(req.params.slug);
  if (!event || event.status !== 'published') throw ApiError.notFound('Event not found');
  if (new Date(event.end_at || event.start_at) < new Date()) {
    throw ApiError.badRequest('This event has already ended');
  }

  const existing = await EventRegistration.findForEventEmail(event.id, req.body.email);
  if (existing) {
    return res.status(200).json({
      success: true,
      message: 'You are already registered for this event',
      data: { registration: existing },
    });
  }

  if (event.capacity && (await EventRegistration.countForEvent(event.id)) >= event.capacity) {
    throw ApiError.badRequest('This event is full');
  }

  const registration = await EventRegistration.create({
    eventId: event.id,
    userId: req.user?.id,
    ...req.body,
  });

  sendEventRegistrationEmail(req.body, event).catch((error) =>
    console.warn('[mail] event registration email failed:', error.message)
  );

  res.status(201).json({
    success: true,
    message: 'You are registered — a confirmation email is on its way',
    data: { registration },
  });
});

export const myEventRegistrations = asyncHandler(async (req, res) => {
  if (!req.user) return res.json({ success: true, data: { registrations: [] } });
  const registrations = await EventRegistration.listForUser(req.user.id);
  res.json({ success: true, data: { registrations } });
});

export const listRegistrations = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw ApiError.notFound('Event not found');
  const registrations = await EventRegistration.listByEvent(event.id);
  res.json({
    success: true,
    data: { event: serialize(event), registrations, total: registrations.length },
  });
});

export const exportRegistrations = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw ApiError.notFound('Event not found');
  const rows = await EventRegistration.listByEvent(event.id);
  const csv = toCsv(rows, [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'college', label: 'College' },
    { key: 'status', label: 'Status' },
    { key: 'checked_in_at', label: 'Checked in at' },
    { key: 'created_at', label: 'Registered at' },
  ]);
  const safeSlug = String(event.slug || 'event').replace(/[^a-z0-9-]/gi, '-');
  sendCsv(res, `event-${safeSlug}-registrations.csv`, csv);
});

export const checkInRegistration = asyncHandler(async (req, res) => {
  const registration = await EventRegistration.setCheckIn(
    req.params.id,
    Boolean(req.body.checked_in)
  );
  if (!registration) throw ApiError.notFound('Registration not found');
  res.json({ success: true, message: 'Check-in saved', data: { registration } });
});

export const createEvent = asyncHandler(async (req, res) => {
  const data = normalize(req.body);
  if (!data.slug) {
    data.slug = await uniqueSlug(data.title, async (slug) => Boolean(await Event.findBySlug(slug)));
  }
  data.created_by = req.user.id;
  const event = await Event.create(data);
  res.status(201).json({ success: true, message: 'Event created', data: { event: serialize(event) } });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw ApiError.notFound('Event not found');

  const data = normalize(req.body);
  if (data.title && !data.slug) {
    data.slug = await uniqueSlug(data.title, async (slug) =>
      Boolean(await Event.findBySlug(slug)) && slug !== event.slug
    );
  }
  const updated = await Event.update(event.id, data);
  res.json({ success: true, message: 'Event updated', data: { event: serialize(updated) } });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw ApiError.notFound('Event not found');
  await Event.remove(event.id);
  res.json({ success: true, message: 'Event deleted' });
});

export const uploadEventCover = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No file uploaded');
  const result = await uploadBuffer(req.file.buffer, 'events', req.file);
  res.status(201).json({ success: true, data: { url: result.url } });
});
