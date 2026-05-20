import { Router } from 'express';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import {
  getEquipment,
  getClasses,
  getCapacity,
  reserveClass,
  getUserReservations,
  createCategory,
  updateCategory,
  deleteCategory,
  createClass,
  updateClass,
  deleteClass,
  getAllReservations,
  getFitnessAccounting,
} from '../controllers/fitness';

const router = Router();

// Public routes (guests can view, no auth needed)
router.get('/equipment', getEquipment);
router.get('/classes', getClasses);
router.get('/capacity', getCapacity);
router.get('/instructors', (_req, res) => res.json({ data: [] }));
router.post('/reserve', reserveClass);

// User-specific (requires auth)
router.get('/reservations', authMiddleware, getUserReservations);
router.get('/bookings', authMiddleware, getUserReservations);

// Admin reservations & accounting
router.get('/admin/reservations', adminMiddleware, getAllReservations);
router.get('/admin/accounting', adminMiddleware, getFitnessAccounting);

// Admin only
router.post('/categories', adminMiddleware, createCategory);
router.put('/categories/:id', adminMiddleware, updateCategory);
router.delete('/categories/:id', adminMiddleware, deleteCategory);
router.post('/classes', adminMiddleware, createClass);
router.put('/classes/:id', adminMiddleware, updateClass);
router.delete('/classes/:id', adminMiddleware, deleteClass);

export default router;
