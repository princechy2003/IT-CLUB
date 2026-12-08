import { Router } from 'express';
import * as ctrl from '../controllers/teamCtrl.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import {
  teamCreateSchema,
  teamUpdateSchema,
  teamStatusSchema,
  joinTeamSchema,
  addMemberSchema,
} from '../validators/schemas.js';

const router = Router();

// Public: printable certificate data, addressed by the team's invite code.
router.get('/certificate/:code', ctrl.getCertificate);

router.use(protect);

router.get('/my', ctrl.myTeam);
router.post('/', validate(teamCreateSchema), ctrl.createTeam);
router.post('/join', validate(joinTeamSchema), ctrl.joinTeam);

router.get('/', authorize('admin', 'judge'), ctrl.listTeams);
router.get('/:id', ctrl.getTeam);
router.patch('/:id', validate(teamUpdateSchema), ctrl.updateTeam);
router.post('/:id/invite', ctrl.regenerateInvite);
router.post('/:id/members', validate(addMemberSchema), ctrl.addMember);
router.delete('/:id/members/:memberId', ctrl.removeMember);

router.patch('/:id/status', authorize('admin'), validate(teamStatusSchema), ctrl.setTeamStatus);
router.delete('/:id', authorize('admin'), ctrl.deleteTeam);

export default router;
