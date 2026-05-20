import { Router } from 'express';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  changePassword,
  getStaffUsers,
  getStaffTracking,
} from '../controllers/users';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, getUsers);
router.get('/staff', authMiddleware, getStaffUsers);
router.get('/staff-tracking', authMiddleware, getStaffTracking);
router.get('/:id', authMiddleware, getUserById);
router.post('/', authMiddleware, createUser);
router.put('/:id', authMiddleware, updateUser);
router.delete('/:id', authMiddleware, deleteUser);
router.post('/:id/change-password', authMiddleware, changePassword);

export default router;
