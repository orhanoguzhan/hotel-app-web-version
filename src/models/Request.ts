import pool from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface ServiceRequest {
  id: string;
  user_id: string | null;
  service_id: string;
  room_code: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  description: string;
  created_at: Date;
  updated_at: Date;
}

export class RequestModel {
  static async create(requestData: Omit<ServiceRequest, 'id' | 'created_at' | 'updated_at'>): Promise<ServiceRequest> {
    const id = uuidv4();
    const query = `
      INSERT INTO service_requests (id, user_id, service_id, room_code, status, priority, description)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const result = await pool.query(query, [
      id,
      requestData.user_id,
      requestData.service_id,
      requestData.room_code,
      requestData.status || 'pending',
      requestData.priority || 'medium',
      requestData.description,
    ]);

    return result.rows[0];
  }

  static async getAll(): Promise<ServiceRequest[]> {
    const query = 'SELECT * FROM service_requests ORDER BY created_at DESC';
    const result = await pool.query(query);
    return result.rows;
  }

  static async getByUserId(userId: string): Promise<ServiceRequest[]> {
    const query = 'SELECT * FROM service_requests WHERE user_id = $1 ORDER BY created_at DESC';
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async getByRoomCode(roomCode: string): Promise<ServiceRequest[]> {
    const query = 'SELECT * FROM service_requests WHERE room_code = $1 ORDER BY created_at DESC';
    const result = await pool.query(query, [roomCode]);
    return result.rows;
  }

  static async getById(id: string): Promise<ServiceRequest | null> {
    const query = 'SELECT * FROM service_requests WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async getAllWithServiceName(): Promise<any[]> {
    const query = `
      SELECT sr.*, s.name as service_name, s.icon as service_icon, s.category as service_category,
             CONCAT(a.first_name, ' ', a.last_name) as assigned_name,
             CONCAT(c.first_name, ' ', c.last_name) as completed_name
      FROM service_requests sr
      JOIN services s ON sr.service_id = s.id
      LEFT JOIN users a ON sr.assigned_to = a.id
      LEFT JOIN users c ON sr.completed_by = c.id
      ORDER BY sr.created_at DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM service_requests WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  static async updateStatus(id: string, status: string, extraFields?: { assigned_to?: string | null; completed_by?: string | null }): Promise<ServiceRequest> {
    const setClauses = ['status = $1', 'updated_at = NOW()'];
    const params: any[] = [status];
    let paramIndex = 2;
    if (extraFields?.assigned_to !== undefined) {
      setClauses.push(`assigned_to = $${paramIndex}`);
      params.push(extraFields.assigned_to);
      paramIndex++;
    }
    if (extraFields?.completed_by !== undefined) {
      setClauses.push(`completed_by = $${paramIndex}`);
      params.push(extraFields.completed_by);
      paramIndex++;
    }
    params.push(id);
    const query = `
      UPDATE service_requests SET ${setClauses.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
    const result = await pool.query(query, params);
    return result.rows[0];
  }
}
