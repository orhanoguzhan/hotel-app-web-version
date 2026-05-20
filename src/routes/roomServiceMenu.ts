import { Router } from 'express';
import { getMenuItems, createOrder } from '../controllers/roomServiceMenu';

const router = Router();

router.get('/', getMenuItems);
router.post('/order', createOrder);

export default router;
