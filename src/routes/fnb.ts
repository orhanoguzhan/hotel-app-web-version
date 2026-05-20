import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { staffMiddleware } from '../middleware/admin';
import { getOrders, getOrderById, updateOrderStatus, assignOrder } from '../controllers/fnb';

const router = Router();

router.get('/orders', authMiddleware, staffMiddleware, getOrders);
router.get('/orders/:id', authMiddleware, staffMiddleware, getOrderById);
router.put('/orders/:id/status', authMiddleware, staffMiddleware, updateOrderStatus);
router.put('/orders/:id/assign', authMiddleware, staffMiddleware, assignOrder);

export default router;
