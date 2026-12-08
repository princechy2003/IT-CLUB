import { Router } from 'express';
import * as ctrl from '../controllers/submissionCtrl.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize, judgeOrAdmin } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { array as uploadArray } from '../middleware/upload.js';
import { submissionSchema, scoreSchema } from '../validators/schemas.js';

const router = Router();

router.get('/leaderboard/public', ctrl.leaderboard);
router.get('/leaderboard', ctrl.leaderboard);

router.use(protect);

router.get('/my', ctrl.mySubmission);
router.get('/summary', ctrl.participantSummary);
router.post('/', uploadArray('screenshots', 3), validate(submissionSchema), ctrl.submitProject);

router.get('/', judgeOrAdmin, ctrl.listSubmissions);
router.get('/:id', ctrl.getSubmission);
router.post('/:id/score', authorize('judge', 'admin'), validate(scoreSchema), ctrl.scoreSubmission);
router.patch('/:id/status', authorize('admin'), ctrl.setSubmissionStatus);

export default router;
