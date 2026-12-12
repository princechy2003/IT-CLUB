import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as ctrl from '../controllers/communityCtrl.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { newsletterSendSchema } from '../validators/schemas.js';

const router = Router();

const newsletterLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many newsletter subscriptions. Try again later.' },
});

router.get('/team-finder', optionalAuth, ctrl.teamFinder);
router.get('/members', ctrl.memberDirectory);
router.post('/newsletter', newsletterLimiter, ctrl.newsletterSignup);
router.post('/newsletter/unsubscribe', ctrl.unsubscribe);

// Subscriber lists are personal data: admins only.
router.get('/admin/subscribers', protect, adminOnly, ctrl.listSubscribers);
router.get('/admin/export', protect, adminOnly, ctrl.exportSubscribers);
router.post('/admin/preview', protect, adminOnly, ctrl.previewNewsletter);
router.post('/admin/send', protect, adminOnly, validate(newsletterSendSchema), ctrl.sendNewsletter);

export default router;