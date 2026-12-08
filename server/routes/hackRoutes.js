import { Router } from 'express';
import * as ctrl from '../controllers/hackCtrl.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { single as uploadSingle } from '../middleware/upload.js';
import { hackathonSchema, hackathonUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.get('/current', optionalAuth, ctrl.getCurrent);
router.get('/', optionalAuth, ctrl.listHackathons);
router.get('/all', protect, adminOnly, ctrl.listAllHackathons);
router.get('/:slug', optionalAuth, ctrl.getHackathon);

router.post('/', protect, adminOnly, validate(hackathonSchema), ctrl.createHackathon);
router.patch('/:id', protect, adminOnly, validate(hackathonUpdateSchema), ctrl.updateHackathon);
router.delete('/:id', protect, adminOnly, ctrl.deleteHackathon);
router.post('/upload/hero', protect, adminOnly, uploadSingle('hero'), ctrl.uploadHero);

export default router;
