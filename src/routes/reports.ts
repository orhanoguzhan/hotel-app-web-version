import { Router } from 'express';
import {
  getDashboardStats,
  getRevenueReport,
  getOccupancyReport,
  getHousekeepingReport,
  getGuestReport,
  getFinancialSummary,
  getActivityLog,
  getRestaurantReport,
  getStaffActivityReport,
} from '../controllers/reports';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/dashboard', authMiddleware, getDashboardStats);
router.get('/revenue', authMiddleware, getRevenueReport);
router.get('/occupancy', authMiddleware, getOccupancyReport);
router.get('/housekeeping', authMiddleware, getHousekeepingReport);
router.get('/guests', authMiddleware, getGuestReport);
router.get('/financial-summary', authMiddleware, getFinancialSummary);
router.get('/activity-log', authMiddleware, getActivityLog);
router.get('/restaurant', authMiddleware, getRestaurantReport);
router.get('/staff-activity', authMiddleware, getStaffActivityReport);

export default router;
