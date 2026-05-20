import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { upload } from '../middleware/upload';
import {
  getFaults,
  getFaultById,
  createFault,
  updateFault,
  updateFaultStatus,
  deleteFault,
  getCategories,
  getStatistics,
  getFaultsByRoom,
  getFaultLogs,
} from '../controllers/faults';

const router = Router();

// Public routes - no auth required (guests can submit faults, check categories)
router.post('/', upload.single('photo'), createFault);
router.get('/categories', getCategories);
router.get('/room/:roomId', getFaultsByRoom);
router.get('/:id', getFaultById);

// Protected routes - auth required (staff/admin operations)
router.get('/', authMiddleware, getFaults);
router.get('/statistics', authMiddleware, getStatistics);
router.put('/:id', authMiddleware, updateFault);
router.patch('/:id/status', authMiddleware, updateFaultStatus);
router.delete('/:id', authMiddleware, deleteFault);
router.get('/:id/logs', authMiddleware, getFaultLogs);

export default router;
