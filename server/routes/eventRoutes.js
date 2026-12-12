import { Router } from 'express';
import Event from '../models/Event.js';
import * as ctrl from '../controllers/eventCtrl.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { single as uploadSingle } from '../middleware/upload.js';
import { eventSchema, eventUpdateSchema, eventRegistrationSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', optionalAuth, ctrl.listEvents);
router.get('/admin/all', protect, adminOnly, ctrl.listAdminEvents);
router.get('/registration/mine', protect, ctrl.myEventRegistrations);
router.get('/:slug', optionalAuth, ctrl.getEvent);
router.post('/:slug/register', optionalAuth, validate(eventRegistrationSchema), ctrl.registerForEvent);

router.post('/', protect, adminOnly, validate(eventSchema), ctrl.createEvent);
router.patch('/:id', protect, adminOnly, validate(eventUpdateSchema), ctrl.updateEvent);
router.delete('/:id', protect, adminOnly, ctrl.deleteEvent);
router.post('/upload/cover', protect, adminOnly, uploadSingle('cover'), ctrl.uploadEventCover);

router.get('/sse/announcements', optionalAuth, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  let announcedIds = new Set();
  const interval = setInterval(async () => {
    try {
      const announcements = await Event.findAll({ status: 'published', limit: 50 });
      for (const ann of announcements) {
        if (!announcedIds.has(ann.id)) {
          announcedIds.add(ann.id);
          res.write(`data: ${JSON.stringify({ id: ann.id, title: ann.title, category: ann.category })}\n\n`);
        }
      }
    } catch (e) {
      console.error('[sse] error:', e.message);
    }
  }, 15000);
  
  req.on('close', () => {
    clearInterval(interval);
  });
});

export default router;
