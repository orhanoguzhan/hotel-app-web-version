import pool from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface Complaint {
  id: string;
  user_id?: string;
  room_code: string;
  guest_name?: string;
  type: 'complaint' | 'suggestion';
  subject: string;
  message: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'rejected';
  created_at: Date;
  updated_at: Date;
}

export class ComplaintModel {
  static async createRequest(data: {
    user_id?: string;
    room_code: string;
    guest_name?: string;
    type: string;
    subject: string;
    message: string;
  }): Promise<Complaint> {
    const id = uuidv4();
    const result = await pool.query(`
      INSERT INTO complaints (id, user_id, room_code, guest_name, type, subject, message, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
      RETURNING *
    `, [id, data.user_id || null, data.room_code, data.guest_name || null, data.type, data.subject, data.message]);
    return result.rows[0];
  }

  static async getRequestsByRoom(room_code: string): Promise<Complaint[]> {
    const result = await pool.query(`
      SELECT * FROM complaints WHERE room_code = $1 ORDER BY created_at DESC
    `, [room_code]);
    return result.rows;
  }

  static async getAllRequests(): Promise<any[]> {
    const result = await pool.query(`
      SELECT c.*, u.first_name, u.last_name, u.email
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      ORDER BY c.created_at DESC
    `);
    return result.rows;
  }

  static async updateRequestStatus(id: string, status: string): Promise<Complaint | null> {
    const result = await pool.query(`
      UPDATE complaints SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *
    `, [status, id]);
    return result.rows[0] || null;
  }

  static async deleteRequest(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM complaints WHERE id = $1 RETURNING id', [id]);
    return (result.rowCount ?? 0) > 0;
  }
}
