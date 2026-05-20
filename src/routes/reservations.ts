import { Router } from 'express';
import { adminMiddleware } from '../middleware/admin';
import {
  listReservations,
  createReservation,
  updateReservation,
  deleteReservation,
} from '../controllers/reservations';

const router = Router();

router.use(adminMiddleware);
router.get('/', listReservations);
router.post('/', createReservation);
router.put('/:id', updateReservation);
router.delete('/:id', deleteReservation);

export default router;
