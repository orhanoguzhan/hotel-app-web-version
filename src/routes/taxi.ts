import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { staffMiddleware } from '../middleware/admin';
import {
  getCompanies, getCompany, createCompany, updateCompany, deleteCompany,
  getRequests, createRequest, updateRequestStatus, assignCompany, deleteRequest,
  getRequestsByRoom,
} from '../controllers/taxi';

const router = Router();

// Guest-facing: list available companies + create request
router.get('/companies', getCompanies);
router.post('/requests', createRequest);
router.get('/requests/room/:roomCode', getRequestsByRoom);

// Admin/staff: full CRUD
router.get('/admin/companies', authMiddleware, staffMiddleware, getCompanies);
router.get('/admin/companies/:id', authMiddleware, staffMiddleware, getCompany);
router.post('/admin/companies', authMiddleware, staffMiddleware, createCompany);
router.put('/admin/companies/:id', authMiddleware, staffMiddleware, updateCompany);
router.delete('/admin/companies/:id', authMiddleware, staffMiddleware, deleteCompany);
router.get('/admin/requests', authMiddleware, staffMiddleware, getRequests);
router.put('/admin/requests/:id/status', authMiddleware, staffMiddleware, updateRequestStatus);
router.put('/admin/requests/:id/assign', authMiddleware, staffMiddleware, assignCompany);
router.delete('/admin/requests/:id', authMiddleware, staffMiddleware, deleteRequest);

export default router;
