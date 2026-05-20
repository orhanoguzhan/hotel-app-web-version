import { Request, Response } from 'express';
import pool from '../config/database';

export const getNotificationSummary = async (_req: Request, res: Response) => {
  try {
    const pendingServices = await pool.query(`
      SELECT COUNT(*)::int AS c FROM service_requests WHERE status = 'pending'
    `);
    const unresolvedFaults = await pool.query(`
      SELECT COUNT(*)::int AS c FROM fault_requests WHERE status IN ('Bekliyor', 'İşlemde')
    `);
    const todayCheckins = await pool.query(`
      SELECT COUNT(*)::int AS c FROM reservations
      WHERE check_in_date = CURRENT_DATE AND status = 'confirmed'
    `);
    const overdueHousekeeping = await pool.query(`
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
  } catch (error) {
    console.error('Get notifications summary error:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
};

export const getUserNotifications = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const result = await pool.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get user notifications error:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
};

export const getUnreadCount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const result = await pool.query(
      `SELECT COUNT(*)::int AS count FROM notifications WHERE user_id = $1 AND is_read = false`,
      [userId]
    );
    res.json({ count: result.rows[0]?.count || 0 });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: 'Failed to get unread count' });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;
    await pool.query(
      `UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    await pool.query(
      `UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false`,
      [userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
};

export const createNotification = async (
  userId: string,
  type: string,
  title: string,
  body: string
) => {
  try {
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, body) VALUES ($1, $2, $3, $4)`,
      [userId, type, title, body]
    );
  } catch (error) {
    console.error('Create notification error:', error);
  }
};

// ─── Guest Notifications ────────────────────────────────────────────────────

export const createGuestNotification = async (
  roomCode: string,
  type: string,
  title: string,
  body: string,
  relatedEntityType?: string,
  relatedEntityId?: string,
  staffId?: string,
  staffName?: string
) => {
  try {
    await pool.query(
      `INSERT INTO guest_notifications (room_code, type, title, body, related_entity_type, related_entity_id, staff_id, staff_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [roomCode, type, title, body, relatedEntityType || null, relatedEntityId || null, staffId || null, staffName || null]
    );
  } catch (error) {
    console.error('Create guest notification error:', error);
  }
};

export const getGuestNotifications = async (req: Request, res: Response) => {
  try {
    const { roomCode } = req.params;
    const result = await pool.query(
      `SELECT * FROM guest_notifications WHERE room_code = $1 ORDER BY created_at DESC LIMIT 50`,
      [roomCode]
    );
    const unreadResult = await pool.query(
      `SELECT COUNT(*)::int AS count FROM guest_notifications WHERE room_code = $1 AND is_read = false`,
      [roomCode]
    );
    res.json({ notifications: result.rows, unreadCount: unreadResult.rows[0]?.count || 0 });
  } catch (error) {
    console.error('Get guest notifications error:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
};

export const markGuestNotificationRead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query(
      `UPDATE guest_notifications SET is_read = true WHERE id = $1`,
      [id]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Mark guest notification read error:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

export const markAllGuestNotificationsRead = async (req: Request, res: Response) => {
  try {
    const { roomCode } = req.params;
    await pool.query(
      `UPDATE guest_notifications SET is_read = true WHERE room_code = $1 AND is_read = false`,
      [roomCode]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Mark all guest notifications read error:', error);
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
};

// ─── Device Tokens ──────────────────────────────────────────────────────────

export const registerDeviceToken = async (req: Request, res: Response) => {
  try {
    const { room_code, token, platform } = req.body;
    if (!room_code || !token) {
      return res.status(400).json({ error: 'room_code and token are required' });
    }
    // Upsert: update existing token or insert new
    await pool.query(
      `INSERT INTO device_tokens (room_code, token, platform) VALUES ($1, $2, $3)
       ON CONFLICT (token) DO UPDATE SET room_code = EXCLUDED.room_code, platform = EXCLUDED.platform, updated_at = CURRENT_TIMESTAMP`,
      [room_code, token, platform || null]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Register device token error:', error);
    res.status(500).json({ error: 'Failed to register device token' });
  }
};

export const unregisterDeviceToken = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ error: 'token is required' });
    }
    await pool.query(`DELETE FROM device_tokens WHERE token = $1`, [token]);
    res.json({ success: true });
  } catch (error) {
    console.error('Unregister device token error:', error);
    res.status(500).json({ error: 'Failed to unregister device token' });
  }
};
