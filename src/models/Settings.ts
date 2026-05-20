import pool from '../config/database';

export interface HotelSetting {
  id: string;
  key: string;
  value: string | null;
  type: string;
  category: string;
  label: string | null;
  description: string | null;
  updated_at: Date;
}

export class SettingsModel {
  static async getAll(): Promise<HotelSetting[]> {
    const result = await pool.query('SELECT * FROM hotel_settings ORDER BY category, key');
    return result.rows;
  }

  static async getByKey(key: string): Promise<HotelSetting | null> {
    const result = await pool.query('SELECT * FROM hotel_settings WHERE key = $1', [key]);
    return result.rows[0] || null;
  }

  static async update(key: string, value: string): Promise<HotelSetting | null> {
    const result = await pool.query(
      `UPDATE hotel_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2 RETURNING *`,
      [value, key]
    );
    return result.rows[0] || null;
  }

  static async bulkUpdate(entries: { key: string; value: string }[]): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const e of entries) {
        await client.query(
          `UPDATE hotel_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2`,
          [e.value, e.key]
        );
      }
      await client.query('COMMIT');
      return true;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  static async getCategories(): Promise<string[]> {
    const result = await pool.query('SELECT DISTINCT category FROM hotel_settings ORDER BY category');
    return result.rows.map(r => r.category);
  }
}
