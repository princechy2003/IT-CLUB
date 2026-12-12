import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as ctrl from '../controllers/contentCtrl.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { announcementSchema, contactSchema, feedbackSchema } from '../validators/schemas.js';
import { trackVisit } from '../controllers/analyticsCtrl.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages from this address. Try again later.' },
});

router.get('/settings', ctrl.getSettings);
router.get('/announcements', optionalAuth, ctrl.listAnnouncements);
router.post('/contact', contactLimiter, validate(contactSchema), ctrl.submitContact);
router.post('/feedback', validate(feedbackSchema), ctrl.submitFeedback);
router.post('/visit', trackVisit);

// Staff-only content management entry points (kept here so both admin and
// judge-facing clients can load announcement drafts).
router.post('/announcements', protect, authorize('admin'), validate(announcementSchema), ctrl.createAnnouncement);

export default router;
