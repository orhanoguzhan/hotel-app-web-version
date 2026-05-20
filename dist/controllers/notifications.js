"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.unregisterDeviceToken = exports.registerDeviceToken = exports.markAllGuestNotificationsRead = exports.markGuestNotificationRead = exports.getGuestNotifications = exports.createGuestNotification = exports.createNotification = exports.markAllAsRead = exports.markAsRead = exports.getUnreadCount = exports.getUserNotifications = exports.getNotificationSummary = void 0;
const database_1 = __importDefault(require("../config/database"));
const getNotificationSummary = async (_req, res) => {
    try {
        const pendingServices = await database_1.default.query(`
      SELECT COUNT(*)::int AS c FROM service_requests WHERE status = 'pending'
    `);
        const unresolvedFaults = await database_1.default.query(`
      SELECT COUNT(*)::int AS c FROM fault_requests WHERE status IN ('Bekliyor', 'İşlemde')
    `);
        const todayCheckins = await database_1.default.query(`
      SELECT COUNT(*)::int AS c FROM reservations
      WHERE check_in_date = CURRENT_DATE AND status = 'confirmed'
    `);
        const overdueHousekeeping = await database_1.default.query(`
      SELECT COUNT(*)::int AS c FROM housekeeping_tasks
      WHERE scheduled_date < CURRENT_DATE AND status NOT IN ('completed')
    `);
        const a = parseInt(String(pendingServices.rows[0]?.c ?? 0), 10);
        const b = parseInt(String(unresolvedFaults.rows[0]?.c ?? 0), 10);
        const c = parseInt(String(todayCheckins.rows[0]?.c ?? 0), 10);
        const d = parseInt(String(overdueHousekeeping.rows[0]?.c ?? 0), 10);
        res.json({
            pendingServiceRequests: a,
            unresolvedFaults: b,
            todayCheckinsNeedingAttention: c,
            overdueHousekeepingTasks: d,
            badgeTotal: a + b + c + d,
        });
    }
    catch (error) {
        console.error('Get notifications summary error:', error);
        res.status(500).json({ error: 'Failed to get notifications' });
    }
};
exports.getNotificationSummary = getNotificationSummary;
const getUserNotifications = async (req, res) => {
    try {
        const userId = req.userId;
        const result = await database_1.default.query(`SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`, [userId]);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get user notifications error:', error);
        res.status(500).json({ error: 'Failed to get notifications' });
    }
};
exports.getUserNotifications = getUserNotifications;
const getUnreadCount = async (req, res) => {
    try {
        const userId = req.userId;
        const result = await database_1.default.query(`SELECT COUNT(*)::int AS count FROM notifications WHERE user_id = $1 AND is_read = false`, [userId]);
        res.json({ count: result.rows[0]?.count || 0 });
    }
    catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ error: 'Failed to get unread count' });
    }
};
exports.getUnreadCount = getUnreadCount;
const markAsRead = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        await database_1.default.query(`UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2`, [id, userId]);
        res.json({ success: true });
    }
    catch (error) {
        console.error('Mark as read error:', error);
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
};
exports.markAsRead = markAsRead;
const markAllAsRead = async (req, res) => {
    try {
        const userId = req.userId;
        await database_1.default.query(`UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false`, [userId]);
        res.json({ success: true });
    }
    catch (error) {
        console.error('Mark all as read error:', error);
        res.status(500).json({ error: 'Failed to mark all as read' });
    }
};
exports.markAllAsRead = markAllAsRead;
const createNotification = async (userId, type, title, body) => {
    try {
        await database_1.default.query(`INSERT INTO notifications (user_id, type, title, body) VALUES ($1, $2, $3, $4)`, [userId, type, title, body]);
    }
    catch (error) {
        console.error('Create notification error:', error);
    }
};
exports.createNotification = createNotification;
// ─── Guest Notifications ────────────────────────────────────────────────────
const createGuestNotification = async (roomCode, type, title, body, relatedEntityType, relatedEntityId, staffId, staffName) => {
    try {
        await database_1.default.query(`INSERT INTO guest_notifications (room_code, type, title, body, related_entity_type, related_entity_id, staff_id, staff_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`, [roomCode, type, title, body, relatedEntityType || null, relatedEntityId || null, staffId || null, staffName || null]);
    }
    catch (error) {
        console.error('Create guest notification error:', error);
    }
};
exports.createGuestNotification = createGuestNotification;
const getGuestNotifications = async (req, res) => {
    try {
        const { roomCode } = req.params;
        const result = await database_1.default.query(`SELECT * FROM guest_notifications WHERE room_code = $1 ORDER BY created_at DESC LIMIT 50`, [roomCode]);
        const unreadResult = await database_1.default.query(`SELECT COUNT(*)::int AS count FROM guest_notifications WHERE room_code = $1 AND is_read = false`, [roomCode]);
        res.json({ notifications: result.rows, unreadCount: unreadResult.rows[0]?.count || 0 });
    }
    catch (error) {
        console.error('Get guest notifications error:', error);
        res.status(500).json({ error: 'Failed to get notifications' });
    }
};
exports.getGuestNotifications = getGuestNotifications;
const markGuestNotificationRead = async (req, res) => {
    try {
        const { id } = req.params;
        await database_1.default.query(`UPDATE guest_notifications SET is_read = true WHERE id = $1`, [id]);
        res.json({ success: true });
    }
    catch (error) {
        console.error('Mark guest notification read error:', error);
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
};
exports.markGuestNotificationRead = markGuestNotificationRead;
const markAllGuestNotificationsRead = async (req, res) => {
    try {
        const { roomCode } = req.params;
        await database_1.default.query(`UPDATE guest_notifications SET is_read = true WHERE room_code = $1 AND is_read = false`, [roomCode]);
        res.json({ success: true });
    }
    catch (error) {
        console.error('Mark all guest notifications read error:', error);
        res.status(500).json({ error: 'Failed to mark all as read' });
    }
};
exports.markAllGuestNotificationsRead = markAllGuestNotificationsRead;
// ─── Device Tokens ──────────────────────────────────────────────────────────
const registerDeviceToken = async (req, res) => {
    try {
        const { room_code, token, platform } = req.body;
        if (!room_code || !token) {
            return res.status(400).json({ error: 'room_code and token are required' });
        }
        // Upsert: update existing token or insert new
        await database_1.default.query(`INSERT INTO device_tokens (room_code, token, platform) VALUES ($1, $2, $3)
       ON CONFLICT (token) DO UPDATE SET room_code = EXCLUDED.room_code, platform = EXCLUDED.platform, updated_at = CURRENT_TIMESTAMP`, [room_code, token, platform || null]);
        res.json({ success: true });
    }
    catch (error) {
        console.error('Register device token error:', error);
        res.status(500).json({ error: 'Failed to register device token' });
    }
};
exports.registerDeviceToken = registerDeviceToken;
const unregisterDeviceToken = async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ error: 'token is required' });
        }
        await database_1.default.query(`DELETE FROM device_tokens WHERE token = $1`, [token]);
        res.json({ success: true });
    }
    catch (error) {
        console.error('Unregister device token error:', error);
        res.status(500).json({ error: 'Failed to unregister device token' });
    }
};
exports.unregisterDeviceToken = unregisterDeviceToken;
//# sourceMappingURL=notifications.js.map