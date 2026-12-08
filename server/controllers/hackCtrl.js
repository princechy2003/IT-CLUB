import Hackathon from '../models/Hackathon.js';
import Team from '../models/Team.js';
import Submission from '../models/Submission.js';
import Inspector from '../models/Judge.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { uniqueSlug, toSqlDateTime } from '../utils/helpers.js';
import { uploadBuffer } from '../config/cloudinary.js';

const shape = (hack) => ({ ...hack, id: Number(hack.id) });

const normalize = (body) => {
  const data = { ...body };
  for (const key of ['start_at', 'end_at', 'registration_opens_at', 'registration_deadline', 'submission_deadline']) {
    if (data[key]) data[key] = toSqlDateTime(data[key]);
    else if (data[key] === null || data[key] === '') data[key] = null;
  }
  for (const key of [
    'tagline', 'description', 'theme', 'edition', 'venue', 'hero_url', 'prize_pool',
    'contact_email', 'contact_phone',
  ]) {
    if (data[key] === '') data[key] = null;
  }
  return data;
};

export const getCurrent = asyncHandler(async (_req, res) => {
  const hackathon = await Hackathon.findCurrent();
  if (!hackathon) throw ApiError.notFound('No hackathon has been published yet');

  const stats = {
    teams: await Team.count({ }),
    approvedTeams: await Team.count({ status: 'approved' }),
    submissions: await Submission.count({ hackathonId: hackathon.id }),
    judges: await Inspector.count({ hackathonId: hackathon.id }),
  };

  res.json({ success: true, data: { hackathon: shape(hackathon), stats } });
});

export const listHackathons = asyncHandler(async (req, res) => {
  const isStaff = req.user && ['admin', 'judge'].includes(req.user.role);
  const hackathons = await Hackathon.findAll({
    status: isStaff && req.query.status ? req.query.status : 'live',
  });
  res.json({ success: true, data: { hackathons: hackathons.map(shape) } });
});

export const listAllHackathons = asyncHandler(async (_req, res) => {
  const hackathons = await Hackathon.findAll();
  res.json({ success: true, data: { hackathons: hackathons.map(shape) } });
});

export const getHackathon = asyncHandler(async (req, res) => {
  const hackathon = await Hackathon.findBySlug(req.params.slug);
  if (!hackathon) throw ApiError.notFound('Hackathon not found');
  const isStaff = req.user && ['admin', 'judge'].includes(req.user.role);
  if (hackathon.status === 'draft' && !isStaff) throw ApiError.notFound('Hackathon not found');

  const stats = {
    teams: await Team.count({}),
    submissions: await Submission.count({ hackathonId: hackathon.id }),
  };
  res.json({ success: true, data: { hackathon: shape(hackathon), stats } });
});

export const createHackathon = asyncHandler(async (req, res) => {
  const data = normalize(req.body);
  if (data.max_team_size < data.min_team_size) {
    throw ApiError.badRequest('Minimum team size cannot be greater than the maximum');
  }
  data.slug = await uniqueSlug(data.name, async (slug) => Boolean(await Hackathon.findBySlug(slug)));
  const hackathon = await Hackathon.create(data);
  res.status(201).json({ success: true, message: 'Hackathon created', data: { hackathon: shape(hackathon) } });
});

export const updateHackathon = asyncHandler(async (req, res) => {
  const hackathon = await Hackathon.findById(req.params.id);
  if (!hackathon) throw ApiError.notFound('Hackathon not found');

  const data = normalize(req.body);
  const min = data.min_team_size ?? hackathon.min_team_size;
  const max = data.max_team_size ?? hackathon.max_team_size;
  if (Number(min) > Number(max)) throw ApiError.badRequest('Minimum team size cannot be greater than the maximum');

  if (data.name && data.name !== hackathon.name && !data.slug) {
    data.slug = await uniqueSlug(data.name, async (slug) =>
      Boolean(await Hackathon.findBySlug(slug)) && slug !== hackathon.slug
    );
  }

  const updated = await Hackathon.update(hackathon.id, data);
  res.json({ success: true, message: 'Hackathon updated', data: { hackathon: shape(updated) } });
});

export const deleteHackathon = asyncHandler(async (req, res) => {
  const hackathon = await Hackathon.findById(req.params.id);
  if (!hackathon) throw ApiError.notFound('Hackathon not found');
  await Hackathon.remove(hackathon.id);
  res.json({ success: true, message: 'Hackathon deleted' });
});

export const uploadHero = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No file uploaded');
  const result = await uploadBuffer(req.file.buffer, 'hackathon', req.file);
  res.status(201).json({ success: true, data: { url: result.url } });
});
