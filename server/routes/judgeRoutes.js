import { Router } from 'express';
import * as ctrl from '../controllers/judgeCtrl.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly, judgeOrAdmin } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { judgeCreateSchema } from '../validators/schemas.js';

const router = Router();

router.use(protect);

router.get('/me', judgeOrAdmin, ctrl.myJudgeProfile);
router.get('/', judgeOrAdmin, ctrl.listJudges);
router.post('/', adminOnly, validate(judgeCreateSchema), ctrl.createJudge);
router.patch('/:id', adminOnly, ctrl.updateJudge);
router.delete('/:id', adminOnly, ctrl.deleteJudge);

export default router;
