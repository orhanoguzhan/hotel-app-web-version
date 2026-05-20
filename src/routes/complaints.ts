import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { staffMiddleware } from '../middleware/admin';
import {
  createRequest,
  getRoomRequests,
  getAllRequests,
  updateRequestStatus,
  deleteRequest,
} from '../controllers/complaints';

const router = Router();

// Guest routes - no auth needed (guests use room_code)
router.post('/request', createRequest);
router.get('/requests/:roomCode', getRoomRequests);

// Admin routes - requires staff+
router.get('/admin/requests', authMiddleware, staffMiddleware, getAllRequests);
router.patch('/admin/requests/:id/status', authMiddleware, staffMiddleware, updateRequestStatus);
router.delete('/admin/requests/:id', authMiddleware, staffMiddleware, deleteRequest);

export default router;
