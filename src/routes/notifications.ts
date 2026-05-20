import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import {
  getNotificationSummary,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  getGuestNotifications,
  markGuestNotificationRead,
  markAllGuestNotificationsRead,
  registerDeviceToken,
  unregisterDeviceToken,
} from '../controllers/notifications';

const router = Router();

// Admin-only aggregate summary
router.get('/summary', adminMiddleware, getNotificationSummary);

// User-level notification endpoints (staff/admin)
router.get('/', authMiddleware, getUserNotifications);
router.get('/unread-count', authMiddleware, getUnreadCount);
router.put('/:id/read', authMiddleware, markAsRead);
router.put('/read-all', authMiddleware, markAllAsRead);

// Guest notification endpoints (no auth — identified by room_code)
router.get('/guest/:roomCode', getGuestNotifications);
router.put('/guest/:id/read', markGuestNotificationRead);
router.put('/guest/:roomCode/read-all', markAllGuestNotificationsRead);

// Device token endpoints
router.post('/device-token', registerDeviceToken);
router.delete('/device-token', unregisterDeviceToken);

export default router;
