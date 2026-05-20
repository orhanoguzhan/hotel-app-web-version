import { Router } from 'express';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import {
  getPackages, getTherapists, createReservation, getUserReservations,
  cancelReservation, getAvailability, getSettings, updateSettings,
  createPackage, updatePackage, deletePackage,
  createTherapist, updateTherapist, deleteTherapist,
  getAllReservations, updateReservationStatus, deleteReservation,
  getSpaAccounting,
} from '../controllers/spa';

const router = Router();

// Public routes (guests can view, no auth needed)
router.get('/packages', getPackages);
router.get('/therapists', getTherapists);
router.get('/availability', getAvailability);
router.get('/settings', getSettings);
router.post('/reserve', createReservation);

// User-specific (requires auth)
router.get('/reservations', authMiddleware, getUserReservations);
router.get('/bookings', authMiddleware, getUserReservations);
router.patch('/reservations/:id/cancel', authMiddleware, cancelReservation);

// Package CRUD (admin)
router.post('/packages', adminMiddleware, createPackage);
router.put('/packages/:id', adminMiddleware, updatePackage);
router.delete('/packages/:id', adminMiddleware, deletePackage);
router.put('/settings', adminMiddleware, updateSettings);

// Therapist CRUD (admin)
router.post('/therapists', adminMiddleware, createTherapist);
router.put('/therapists/:id', adminMiddleware, updateTherapist);
router.delete('/therapists/:id', adminMiddleware, deleteTherapist);

// Admin: reservations & accounting
router.get('/admin/reservations', adminMiddleware, getAllReservations);
router.get('/admin/accounting', adminMiddleware, getSpaAccounting);
router.put('/reservations/:id/status', adminMiddleware, updateReservationStatus);
router.delete('/reservations/:id', adminMiddleware, deleteReservation);

export default router;
