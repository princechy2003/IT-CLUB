import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as ctrl from '../controllers/communityCtrl.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';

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
router.get('/newsletter/unsubscribe', ctrl.newsletterUnsubscribe);

export default router;