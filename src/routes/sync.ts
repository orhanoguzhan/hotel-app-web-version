import { Router } from 'express';
import { syncController } from '../controllers/sync';
import { authMiddleware } from '../middleware/auth';
import { staffMiddleware } from '../middleware/admin';

const router = Router();

router.get('/rooms', authMiddleware, staffMiddleware, syncController.getRoomStatuses);
router.get('/guests', authMiddleware, staffMiddleware, syncController.getGuests);
router.get('/guest/:tc', authMiddleware, staffMiddleware, syncController.getGuestDetail);
router.get('/test', syncController.testConnection);
router.post('/reconnect', authMiddleware, staffMiddleware, syncController.reconnect);
router.post('/sync-rooms', authMiddleware, staffMiddleware, syncController.syncRooms);
router.get('/sync-status', authMiddleware, staffMiddleware, syncController.getSyncStatus);

export default router;
