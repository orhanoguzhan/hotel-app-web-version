import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { staffMiddleware } from '../middleware/admin';
import {
  getFeatures,
  getMap,
  getServices,
  createRequest,
  getRoomRequests,
  updateRequestStatus,
  getGuides,
  getGuideById,
  createFeature, updateFeature, deleteFeature,
  createAdminService, updateAdminService, deleteAdminService,
  createGuide, updateGuide, deleteGuide,
  getAllRequests,
  deleteRequest,
} from '../controllers/accessibility';

const router = Router();

// Guest routes - no auth needed for public data
router.get('/features', getFeatures);
router.get('/map', getMap);
router.get('/services', getServices);
router.get('/guides', getGuides);
router.get('/guides/:id', getGuideById);

// Guest routes - request creation (no auth needed, guests use room_code)
router.post('/request', createRequest);
router.get('/requests/:roomCode', getRoomRequests);
router.patch('/requests/:id/status', updateRequestStatus);

// Admin: requests overview
router.get('/admin/requests', authMiddleware, staffMiddleware, getAllRequests);
router.delete('/admin/requests/:id', authMiddleware, staffMiddleware, deleteRequest);

// Admin CRUD - requires staff+
router.post('/admin/features', authMiddleware, staffMiddleware, createFeature);
router.put('/admin/features/:id', authMiddleware, staffMiddleware, updateFeature);
router.delete('/admin/features/:id', authMiddleware, staffMiddleware, deleteFeature);
router.post('/admin/services', authMiddleware, staffMiddleware, createAdminService);
router.put('/admin/services/:id', authMiddleware, staffMiddleware, updateAdminService);
router.delete('/admin/services/:id', authMiddleware, staffMiddleware, deleteAdminService);
router.post('/admin/guides', authMiddleware, staffMiddleware, createGuide);
router.put('/admin/guides/:id', authMiddleware, staffMiddleware, updateGuide);
router.delete('/admin/guides/:id', authMiddleware, staffMiddleware, deleteGuide);

export default router;
