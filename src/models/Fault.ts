import pool from '../config/database';

export interface FaultRequest {
  id: number;
  room_id: string;
  category: string;
  priority: string;
  description: string;
  photo_url?: string;
  status: string;
  assigned_to?: string;
  completed_by?: string;
  created_at: Date;
  updated_at: Date;
}

export interface FaultCategory {
  id: string;
  name: string;
  icon: string;
  description?: string;
  is_active: boolean;
}

export interface FaultStatistics {
  total: number;
  by_status: { status: string; count: number }[];
  by_category: { category: string; count: number }[];
  by_priority: { priority: string; count: number }[];
}

export class FaultModel {
  static async create(data: {
    room_id: string;
    category: string;
    priority: string;
    description: string;
    photo_url?: string;
    status?: string;
    assigned_to?: string;
  }): Promise<FaultRequest> {
    const query = `
      INSERT INTO fault_requests (room_id, category, priority, description, photo_url, status, assigned_to)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const result = await pool.query(query, [
      data.room_id,
      data.category,
      data.priority || 'Orta',
      data.description || '',
      data.photo_url || null,
      data.status || 'Bekliyor',
      data.assigned_to || null,
    ]);
    return result.rows[0];
  }

  static async findAll(filters?: {
    status?: string;
    room_id?: string;
    category?: string;
  }): Promise<any[]> {
    let query = `
      SELECT fr.*, 
        u.first_name || ' ' || u.last_name AS assigned_staff_name,
        cu.first_name || ' ' || cu.last_name AS completed_name
      FROM fault_requests fr
      LEFT JOIN users u ON fr.assigned_to = u.id
      LEFT JOIN users cu ON fr.completed_by = cu.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (filters?.status) {
      query += ` AND fr.status = $${paramIndex++}`;
      params.push(filters.status);
    }

    if (filters?.room_id) {
      query += ` AND fr.room_id = $${paramIndex++}`;
      params.push(filters.room_id);
    }

    if (filters?.category) {
      query += ` AND fr.category = $${paramIndex++}`;
      params.push(filters.category);
    }

    query += ' ORDER BY fr.created_at DESC';

    const result = await pool.query(query, params);
    return result.rows;
  }

  static async findById(id: number): Promise<any | null> {
    const query = `
      SELECT fr.*, 
        u.first_name || ' ' || u.last_name AS assigned_staff_name,
        cu.first_name || ' ' || cu.last_name AS completed_name
      FROM fault_requests fr
      LEFT JOIN users u ON fr.assigned_to = u.id
      LEFT JOIN users cu ON fr.completed_by = cu.id
      WHERE fr.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async updateStatus(id: number, status: string, completed_by?: string): Promise<FaultRequest | null> {
    const validStatuses = ['Bekliyor', 'İşlemde', 'Çözüldü'];
    if (!validStatuses.includes(status)) {
      throw new Error('Geçersiz durum değeri');
    }

    if (status === 'Çözüldü' && completed_by) {
      const query = `
        UPDATE fault_requests
        SET status = $1, completed_by = $2, updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
      `;
      const result = await pool.query(query, [status, completed_by, id]);
      return result.rows[0] || null;
    }

    const query = `
      UPDATE fault_requests 
      SET status = $1, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $2 
      RETURNING *
    `;
    const result = await pool.query(query, [status, id]);
    return result.rows[0] || null;
  }

  static async update(id: number, data: {
    room_id?: string;
    category?: string;
    priority?: string;
    description?: string;
    photo_url?: string;
    status?: string;
    assigned_to?: string | null;
    completed_by?: string | null;
  }): Promise<FaultRequest | null> {
    const validStatuses = ['Bekliyor', 'İşlemde', 'Çözüldü'];
    const status = data.status || undefined;
    if (status && !validStatuses.includes(status)) {
      throw new Error('Geçersiz durum değeri');
    }

    const setFields: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (data.room_id !== undefined) { setFields.push(`room_id = $${idx++}`); params.push(data.room_id); }
    if (data.category !== undefined) { setFields.push(`category = $${idx++}`); params.push(data.category); }
    if (data.priority !== undefined) { setFields.push(`priority = $${idx++}`); params.push(data.priority); }
    if (data.description !== undefined) { setFields.push(`description = $${idx++}`); params.push(data.description); }
    if (data.photo_url !== undefined) { setFields.push(`photo_url = $${idx++}`); params.push(data.photo_url); }
    if (data.assigned_to !== undefined) { setFields.push(`assigned_to = $${idx++}`); params.push(data.assigned_to); }
    if (data.completed_by !== undefined) { setFields.push(`completed_by = $${idx++}`); params.push(data.completed_by); }
    if (status !== undefined) { setFields.push(`status = $${idx++}`); params.push(status); }

    if (setFields.length === 0) return null;

    setFields.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);

    const query = `UPDATE fault_requests SET ${setFields.join(', ')} WHERE id = $${idx} RETURNING *`;
    const result = await pool.query(query, params);
    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const query = 'DELETE FROM fault_requests WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  static async getCategories(): Promise<FaultCategory[]> {
    const query = `
      SELECT * FROM fault_categories 
      WHERE is_active = true 
      ORDER BY name
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getStatistics(): Promise<FaultStatistics> {
    const totalQuery = 'SELECT COUNT(*) as count FROM fault_requests';
    const totalResult = await pool.query(totalQuery);

    const byStatusQuery = `
      SELECT status, COUNT(*) as count 
      FROM fault_requests 
      GROUP BY status
    `;
    const byStatusResult = await pool.query(byStatusQuery);

    const byCategoryQuery = `
      SELECT category, COUNT(*) as count 
      FROM fault_requests 
      GROUP BY category
    `;
    const byCategoryResult = await pool.query(byCategoryQuery);

    const byPriorityQuery = `
      SELECT priority, COUNT(*) as count 
      FROM fault_requests 
      GROUP BY priority
    `;
    const byPriorityResult = await pool.query(byPriorityQuery);

    return {
      total: parseInt(totalResult.rows[0].count),
      by_status: byStatusResult.rows,
      by_category: byCategoryResult.rows,
      by_priority: byPriorityResult.rows
    };
  }

  static async getByRoomId(room_id: string): Promise<any[]> {
    const query = `
      SELECT fr.*, 
        u.first_name || ' ' || u.last_name AS assigned_staff_name,
        cu.first_name || ' ' || cu.last_name AS completed_name
      FROM fault_requests fr
      LEFT JOIN users u ON fr.assigned_to = u.id
      LEFT JOIN users cu ON fr.completed_by = cu.id
      WHERE fr.room_id = $1 
      ORDER BY fr.created_at DESC
    `;
    const result = await pool.query(query, [room_id]);
    return result.rows;
  }
}
