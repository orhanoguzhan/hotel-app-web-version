import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { staffMiddleware } from '../middleware/admin';
import { submitRating, getStaffRatings, getRatingSummary, getRequestRating } from '../controllers/ratings';

const router = Router();

router.post('/', submitRating);
router.get('/request/:requestId', getRequestRating);
router.get('/staff/:staffId', authMiddleware, staffMiddleware, getStaffRatings);
router.get('/summary', authMiddleware, staffMiddleware, getRatingSummary);

export default router;
