import { Router } from 'express';
import * as ctrl from '../controllers/eventCtrl.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { single as uploadSingle } from '../middleware/upload.js';
import { eventSchema, eventUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', optionalAuth, ctrl.listEvents);
router.get('/admin/all', protect, adminOnly, ctrl.listAdminEvents);
router.get('/:slug', optionalAuth, ctrl.getEvent);

router.post('/', protect, adminOnly, validate(eventSchema), ctrl.createEvent);
router.patch('/:id', protect, adminOnly, validate(eventUpdateSchema), ctrl.updateEvent);
router.delete('/:id', protect, adminOnly, ctrl.deleteEvent);
router.post('/upload/cover', protect, adminOnly, uploadSingle('cover'), ctrl.uploadEventCover);

export default router;
