import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { staffMiddleware } from '../middleware/admin';
import {
  getAllSettings,
  getSetting,
  updateSetting,
  bulkUpdateSettings,
} from '../controllers/settings';

const router = Router();

router.get('/', authMiddleware, staffMiddleware, getAllSettings);
router.get('/:key', authMiddleware, staffMiddleware, getSetting);
router.put('/:key', authMiddleware, staffMiddleware, updateSetting);
router.post('/bulk', authMiddleware, staffMiddleware, bulkUpdateSettings);

export default router;
