import pool from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface RoomFeature {
  id: string;
  icon: string;
  title: string;
  description: string;
  color: string;
  display_order: number;
  is_active: boolean;
}

export interface MapItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  color: string;
  location: string;
  display_order: number;
  is_active: boolean;
}

export interface AccessibilityService {
  id: string;
  name: string;
  icon: string;
  description?: string;
  is_available: boolean;
}

export interface AccessibilityRequest {
  id: string;
  user_id?: string;
  room_code: string;
  guest_name?: string;
  service_id: string;
  notes: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  created_at: Date;
}

export interface AccessibilityGuide {
  id: string;
  title: string;
  content: string;
  category: string;
  icon: string;
  display_order: number;
  is_active: boolean;
}

export class AccessibilityModel {
  static async getRoomFeatures(): Promise<RoomFeature[]> {
    const query = `
      SELECT * FROM accessibility_room_features 
      WHERE is_active = true 
      ORDER BY display_order
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getMapItems(): Promise<MapItem[]> {
    const query = `
      SELECT * FROM accessibility_map_items 
      WHERE is_active = true 
      ORDER BY display_order
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getServices(): Promise<AccessibilityService[]> {
    const query = `
      SELECT * FROM accessibility_services 
      WHERE is_available = true 
      ORDER BY name
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async createRequest(data: {
    user_id?: string;
    room_code: string;
    guest_name?: string;
    service_id: string;
    notes: string;
  }): Promise<AccessibilityRequest> {
    const id = uuidv4();
    const query = `
      INSERT INTO accessibility_requests 
        (id, user_id, room_code, guest_name, service_id, notes, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'pending')
      RETURNING *
    `;
    const result = await pool.query(query, [
      id, data.user_id || null, data.room_code, data.guest_name || null,
      data.service_id, data.notes
    ]);
    return result.rows[0];
  }

  static async getRequestsByRoom(room_code: string): Promise<AccessibilityRequest[]> {
    const query = `
      SELECT ar.*, ase.name as service_name, ase.icon as service_icon
      FROM accessibility_requests ar
      JOIN accessibility_services ase ON ar.service_id = ase.id
      WHERE ar.room_code = $1
      ORDER BY ar.created_at DESC
    `;
    const result = await pool.query(query, [room_code]);
    return result.rows;
  }

  static async updateRequestStatus(
    id: string, 
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  ): Promise<AccessibilityRequest | null> {
    const query = `
      UPDATE accessibility_requests 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [status, id]);
    return result.rows[0] || null;
  }

  static async getGuides(): Promise<AccessibilityGuide[]> {
    const query = `
      SELECT * FROM accessibility_guides 
      WHERE is_active = true 
      ORDER BY category, display_order
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getGuideById(id: string): Promise<AccessibilityGuide | null> {
    const query = 'SELECT * FROM accessibility_guides WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  // Admin CRUD for features
  static async createFeature(data: { icon: string; title: string; description: string; color: string; display_order: number }): Promise<RoomFeature> {
    const id = uuidv4();
    const result = await pool.query(`
      INSERT INTO accessibility_room_features (id, icon, title, description, color, display_order)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `, [id, data.icon, data.title, data.description, data.color, data.display_order]);
    return result.rows[0];
  }

  static async updateFeature(id: string, data: Partial<Omit<RoomFeature, 'id'>>): Promise<RoomFeature | null> {
    const fields: string[] = []; const values: any[] = []; let idx = 1;
    if (data.icon !== undefined) { fields.push(`icon = $${idx++}`); values.push(data.icon); }
    if (data.title !== undefined) { fields.push(`title = $${idx++}`); values.push(data.title); }
    if (data.description !== undefined) { fields.push(`description = $${idx++}`); values.push(data.description); }
    if (data.color !== undefined) { fields.push(`color = $${idx++}`); values.push(data.color); }
    if (data.display_order !== undefined) { fields.push(`display_order = $${idx++}`); values.push(data.display_order); }
    if (data.is_active !== undefined) { fields.push(`is_active = $${idx++}`); values.push(data.is_active); }
    if (fields.length === 0) return null;
    values.push(id);
    const result = await pool.query(`UPDATE accessibility_room_features SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`, values);
    return result.rows[0] || null;
  }

  static async deleteFeature(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM accessibility_room_features WHERE id = $1 RETURNING id', [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Admin CRUD for services
  static async createAdminService(data: { name: string; icon: string; description: string }): Promise<AccessibilityService> {
    const id = uuidv4();
    const result = await pool.query(`
      INSERT INTO accessibility_services (id, name, icon, description)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [id, data.name, data.icon, data.description]);
    return result.rows[0];
  }

  static async updateAdminService(id: string, data: Partial<Omit<AccessibilityService, 'id'>>): Promise<AccessibilityService | null> {
    const fields: string[] = []; const values: any[] = []; let idx = 1;
    if (data.name !== undefined) { fields.push(`name = $${idx++}`); values.push(data.name); }
    if (data.icon !== undefined) { fields.push(`icon = $${idx++}`); values.push(data.icon); }
    if (data.description !== undefined) { fields.push(`description = $${idx++}`); values.push(data.description); }
    if (data.is_available !== undefined) { fields.push(`is_available = $${idx++}`); values.push(data.is_available); }
    if (fields.length === 0) return null;
    values.push(id);
    const result = await pool.query(`UPDATE accessibility_services SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`, values);
    return result.rows[0] || null;
  }

  static async deleteAdminService(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM accessibility_services WHERE id = $1 RETURNING id', [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Admin CRUD for guides
  static async createGuide(data: { title: string; content: string; category: string; icon: string; display_order: number }): Promise<AccessibilityGuide> {
    const id = uuidv4();
    const result = await pool.query(`
      INSERT INTO accessibility_guides (id, title, content, category, icon, display_order)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `, [id, data.title, data.content, data.category, data.icon, data.display_order]);
    return result.rows[0];
  }

  static async updateGuide(id: string, data: Partial<Omit<AccessibilityGuide, 'id'>>): Promise<AccessibilityGuide | null> {
    const fields: string[] = []; const values: any[] = []; let idx = 1;
    if (data.title !== undefined) { fields.push(`title = $${idx++}`); values.push(data.title); }
    if (data.content !== undefined) { fields.push(`content = $${idx++}`); values.push(data.content); }
    if (data.category !== undefined) { fields.push(`category = $${idx++}`); values.push(data.category); }
    if (data.icon !== undefined) { fields.push(`icon = $${idx++}`); values.push(data.icon); }
    if (data.display_order !== undefined) { fields.push(`display_order = $${idx++}`); values.push(data.display_order); }
    if (data.is_active !== undefined) { fields.push(`is_active = $${idx++}`); values.push(data.is_active); }
    if (fields.length === 0) return null;
    values.push(id);
    const result = await pool.query(`UPDATE accessibility_guides SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`, values);
    return result.rows[0] || null;
  }

  static async deleteGuide(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM accessibility_guides WHERE id = $1 RETURNING id', [id]);
    return (result.rowCount ?? 0) > 0;
  }

  static async getAllRequests(): Promise<any[]> {
    const query = `
      SELECT ar.*, asv.name as service_name, asv.icon as service_icon,
             u.first_name, u.last_name, u.email
      FROM accessibility_requests ar
      LEFT JOIN accessibility_services asv ON ar.service_id = asv.id
      LEFT JOIN users u ON ar.user_id = u.id
      ORDER BY ar.created_at DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async deleteRequest(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM accessibility_requests WHERE id = $1 RETURNING id', [id]);
    return (result.rowCount ?? 0) > 0;
  }
}
