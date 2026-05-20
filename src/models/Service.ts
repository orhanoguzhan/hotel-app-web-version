import pool from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  available: boolean;
  created_at: Date;
}

export class ServiceModel {
  static async getAll(): Promise<Service[]> {
    const query = 'SELECT * FROM services WHERE available = true ORDER BY category';
    const result = await pool.query(query);
    return result.rows;
  }

  static async getByCategory(category: string): Promise<Service[]> {
    const query = 'SELECT * FROM services WHERE category = $1 AND available = true';
    const result = await pool.query(query, [category]);
    return result.rows;
  }

  static async getById(id: string): Promise<Service | null> {
    const query = 'SELECT * FROM services WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async update(id: string, data: Partial<Omit<Service, 'id' | 'created_at'>>): Promise<Service | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    const query = `UPDATE services SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM services WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  static async create(serviceData: Omit<Service, 'id' | 'created_at'>): Promise<Service> {
    const id = uuidv4();
    const query = `
      INSERT INTO services (id, name, category, description, icon, available)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const result = await pool.query(query, [
      id,
      serviceData.name,
      serviceData.category,
      serviceData.description,
      serviceData.icon,
      serviceData.available,
    ]);

    return result.rows[0];
  }
}
