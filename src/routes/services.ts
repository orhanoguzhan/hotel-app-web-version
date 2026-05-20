import { Router } from 'express';
import {
  getServices,
  createService,
  createServiceRequest,
  getUserRequests,
  getRequestsByRoom,
  getAllRequests,
  updateService,
  deleteService,
  updateRequestStatus,
  deleteRequest,
} from '../controllers/services';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Public routes - no auth required (guests can list services and create requests)
router.get('/services', getServices);
router.post('/requests', createServiceRequest);
router.get('/requests-by-room/:roomCode', getRequestsByRoom);

// Protected routes - auth required (staff/admin operations)
router.get('/', authMiddleware, getServices);
router.get('/requests', authMiddleware, getUserRequests);
router.post('/', authMiddleware, createService);
router.put('/:id', authMiddleware, updateService);
router.delete('/:id', authMiddleware, deleteService);
router.put('/requests/:id', authMiddleware, updateRequestStatus);
router.get('/all-requests', authMiddleware, getAllRequests);
router.delete('/requests/:id', authMiddleware, deleteRequest);

export default router;
