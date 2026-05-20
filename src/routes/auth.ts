import { Router } from 'express';
import { login, getProfile, changePassword } from '../controllers/auth';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.get('/profile', authMiddleware, getProfile);
router.put('/password', authMiddleware, changePassword);

export default router;
