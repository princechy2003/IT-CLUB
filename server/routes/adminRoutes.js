import { Router } from 'express';
import * as admin from '../controllers/adminCtrl.js';
import * as content from '../controllers/contentCtrl.js';
import * as report from '../controllers/reportCtrl.js';
import { analytics } from '../controllers/analyticsCtrl.js';
import { setCheckIn } from '../controllers/teamCtrl.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { single as uploadSingle } from '../middleware/upload.js';
import { announcementSchema, replyContactSchema, settingSchema } from '../validators/schemas.js';
import { listFeedback, updateFeedbackStatus, deleteFeedback } from '../controllers/contentCtrl.js';
import { listRegistrations, exportRegistrations, checkInRegistration } from '../controllers/eventCtrl.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', admin.stats);
router.get('/analytics', analytics);

router.get('/users', admin.listUsers);
router.patch('/users/:id', admin.updateUser);
router.delete('/users/:id', admin.deleteUser);

router.get('/settings', content.getSettings);
router.put('/settings', validate(settingSchema), content.updateSettings);

router.get('/announcements', content.listAnnouncements);
router.post('/announcements', validate(announcementSchema), content.createAnnouncement);
router.patch('/announcements/:id', validate(announcementSchema.partial()), content.updateAnnouncement);
router.delete('/announcements/:id', content.deleteAnnouncement);

router.get('/feedback', listFeedback);
router.patch('/feedback/:id', updateFeedbackStatus);
router.delete('/feedback/:id', deleteFeedback);

router.get('/contacts', content.listContacts);
router.post('/contacts/:id/reply', validate(replyContactSchema), content.replyToContact);
router.patch('/contacts/:id', content.updateContactStatus);
router.delete('/contacts/:id', content.deleteContact);

router.post('/upload', uploadSingle('image'), admin.uploadImage);

// Event-day operations
router.get('/export/teams.csv', report.exportTeams);
router.get('/export/participants.csv', report.exportParticipants);
router.get('/export/submissions.csv', report.exportSubmissions);
router.get('/events/:id/registrations', listRegistrations);
router.get('/export/events/:id.csv', exportRegistrations);
router.patch('/registrations/:id/check-in', checkInRegistration);
router.patch('/teams/:id/check-in', setCheckIn);

export default router;
