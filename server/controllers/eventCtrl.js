import Event from '../models/Event.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { uniqueSlug, toSqlDateTime } from '../utils/helpers.js';
import { uploadBuffer } from '../config/cloudinary.js';

const serialize = (event) => ({ ...event, id: Number(event.id) });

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

  res.json({ success: true, data: { event: serialize(event), related } });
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
