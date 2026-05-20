import { Router } from 'express';
import {
  getHousekeepingTasks,
  createHousekeepingTask,
  updateHousekeepingTask,
  deleteHousekeepingTask,
  getHousekeepingStats,
  getHousekeepingLogs,
} from '../controllers/housekeeping';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, getHousekeepingTasks);
router.post('/', authMiddleware, createHousekeepingTask);
router.put('/:id', authMiddleware, updateHousekeepingTask);
router.delete('/:id', authMiddleware, deleteHousekeepingTask);
router.get('/stats', authMiddleware, getHousekeepingStats);
router.get('/:id/logs', authMiddleware, getHousekeepingLogs);

export default router;
