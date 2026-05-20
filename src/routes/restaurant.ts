import { Router } from 'express';
import {
  getRestaurants,
  getMenu,
  getMenuByCategory,
  createReservation,
  getReservation,
  getUserReservations,
  getAllReservations,
  deleteReservation,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  addRestaurant,
  editRestaurant,
  removeRestaurant,
  addCategory,
  editCategory,
  removeCategory,
  getRestaurantAccounting,
} from '../controllers/restaurant';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = Router();

// Public routes (guests can view, no auth needed)
router.get('/restaurants', getRestaurants);
router.get('/menu', getMenu);
router.get('/menu/:categoryId', getMenuByCategory);
router.post('/reserve', createReservation);
router.get('/reservations', authMiddleware, getUserReservations);
router.get('/reservations/:id', authMiddleware, getReservation);

// Orders route (admin) - STUB (returns empty array)
router.get('/orders', adminMiddleware, (_req, res) => res.json({ data: [] }));

// Admin only routes
router.get('/admin/reservations', adminMiddleware, getAllReservations);
router.get('/admin/accounting', adminMiddleware, getRestaurantAccounting);
router.delete('/admin/reservations/:id', adminMiddleware, deleteReservation);
router.post('/menu', adminMiddleware, addMenuItem);
router.put('/menu/:id', adminMiddleware, updateMenuItem);
router.delete('/menu/:id', adminMiddleware, deleteMenuItem);

// Restaurant CRUD
router.post('/restaurants', adminMiddleware, addRestaurant);
router.put('/restaurants/:id', adminMiddleware, editRestaurant);
router.delete('/restaurants/:id', adminMiddleware, removeRestaurant);

// Category CRUD
router.post('/categories', adminMiddleware, addCategory);
router.put('/categories/:id', adminMiddleware, editCategory);
router.delete('/categories/:id', adminMiddleware, removeCategory);

export default router;
