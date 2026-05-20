import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import {
  getAllMenuItems,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../controllers/roomServiceMenu';

const router = Router();

// Tüm admin route'ları auth + admin middleware ile korunur
router.get('/menu',        authMiddleware, adminMiddleware, getAllMenuItems);
router.post('/menu',       authMiddleware, adminMiddleware, addMenuItem);
router.put('/menu/:id',    authMiddleware, adminMiddleware, updateMenuItem);
router.delete('/menu/:id', authMiddleware, adminMiddleware, deleteMenuItem);

export default router;
