import { Router } from 'express';
import {
  getHotelStats,
  getRooms,
  updateRoomStatus,
  getRoomByCode,
  getDashboardStats,
  getRoomReservations,
  createRoom,
  updateRoom,
  deleteRoom,
} from '../controllers/hotel';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';

const router = Router();

router.get('/stats', getHotelStats);
router.get('/rooms', getRooms);
router.get('/rooms/code/:roomCode', getRoomByCode);
router.get('/dashboard', adminMiddleware, getDashboardStats);
router.get('/rooms/:id/reservations', adminMiddleware, getRoomReservations);
router.post('/rooms', adminMiddleware, createRoom);
router.put('/rooms/:id', authMiddleware, updateRoom);
router.delete('/rooms/:id', adminMiddleware, deleteRoom);

export default router;
