"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const notifications_1 = require("../controllers/notifications");
const router = (0, express_1.Router)();
// Admin-only aggregate summary
router.get('/summary', admin_1.adminMiddleware, notifications_1.getNotificationSummary);
// User-level notification endpoints (staff/admin)
router.get('/', auth_1.authMiddleware, notifications_1.getUserNotifications);
router.get('/unread-count', auth_1.authMiddleware, notifications_1.getUnreadCount);
router.put('/:id/read', auth_1.authMiddleware, notifications_1.markAsRead);
router.put('/read-all', auth_1.authMiddleware, notifications_1.markAllAsRead);
// Guest notification endpoints (no auth — identified by room_code)
router.get('/guest/:roomCode', notifications_1.getGuestNotifications);
router.put('/guest/:id/read', notifications_1.markGuestNotificationRead);
router.put('/guest/:roomCode/read-all', notifications_1.markAllGuestNotificationsRead);
// Device token endpoints
router.post('/device-token', notifications_1.registerDeviceToken);
router.delete('/device-token', notifications_1.unregisterDeviceToken);
exports.default = router;
//# sourceMappingURL=notifications.js.map