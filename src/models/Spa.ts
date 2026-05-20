import pool from '../config/database';
import { v4 as uuidv4 } from 'uuid';

function parseDuration(dur: string): number {
  const m = dur.match(/(\d+)/);
  return m ? parseInt(m[1]) : 60;
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(n: number): string {
  const h = Math.floor(n / 60);
  const m = n % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

function getDayName(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

export interface SpaPackage {
  id: string;
  name: string;
  duration: string;
  price: number;
  description: string;
  icon: string;
  display_order: number;
  pricing_type?: string;
  is_active: boolean;
}

export interface SpaTherapist {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  is_active: boolean;
}

export interface SpaReservation {
  id: string;
  user_id?: string;
  package_id: string;
  therapist_id?: string;
  reservation_time: string;
  notes: string;
  room_code?: string;
  guest_name?: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  created_at: Date;
}

export interface SpaSettings {
  id: string;
  open_days: string[];
  open_time: string;
  close_time: string;
}

export interface SpaAvailability {
  time: string;
  available: boolean;
  available_therapists: { id: string; name: string }[];
}

export class SpaModel {
  static async getPackages(all?: boolean): Promise<SpaPackage[]> {
    const query = all
      ? `SELECT * FROM spa_packages ORDER BY display_order`
      : `SELECT * FROM spa_packages WHERE is_active = true ORDER BY display_order`;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getPackageById(id: string): Promise<SpaPackage | null> {
    const query = 'SELECT * FROM spa_packages WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async getTherapists(): Promise<SpaTherapist[]> {
    const query = `
      SELECT * FROM spa_therapists 
      WHERE is_active = true 
      ORDER BY name
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async createReservation(data: {
    user_id?: string;
    package_id: string;
    therapist_id?: string;
    reservation_time: string;
    notes: string;
    room_code?: string | null;
    guest_name?: string | null;
  }): Promise<SpaReservation> {
    const id = uuidv4();
    const query = `
      INSERT INTO spa_reservations (id, user_id, package_id, therapist_id, reservation_time, notes, room_code, guest_name, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'confirmed')
      RETURNING *
    `;
    const result = await pool.query(query, [
      id, data.user_id || null, data.package_id, data.therapist_id || null,
      data.reservation_time, data.notes, data.room_code || null, data.guest_name || null
    ]);
    return result.rows[0];
  }

  static async getUserReservations(user_id: string): Promise<SpaReservation[]> {
    const query = `
      SELECT sr.*, sp.name as package_name, sp.duration, sp.price, st.name as therapist_name
      FROM spa_reservations sr
      JOIN spa_packages sp ON sr.package_id = sp.id
      LEFT JOIN spa_therapists st ON sr.therapist_id = st.id
      WHERE sr.user_id = $1
      ORDER BY sr.reservation_time DESC
    `;
    const result = await pool.query(query, [user_id]);
    return result.rows;
  }

  static async cancelReservation(id: string, user_id: string): Promise<boolean> {
    const query = `
      UPDATE spa_reservations 
      SET status = 'cancelled' 
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [id, user_id]);
    return result.rows.length > 0;
  }

  static async getSettings(): Promise<SpaSettings | null> {
    const result = await pool.query('SELECT * FROM spa_settings LIMIT 1');
    return result.rows[0] || null;
  }

  static async updateSettings(data: { open_days?: string[]; open_time?: string; close_time?: string }): Promise<SpaSettings | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;
    if (data.open_days) { fields.push(`open_days = $${idx++}`); values.push(data.open_days); }
    if (data.open_time) { fields.push(`open_time = $${idx++}`); values.push(data.open_time); }
    if (data.close_time) { fields.push(`close_time = $${idx++}`); values.push(data.close_time); }
    if (fields.length === 0) return this.getSettings();
    const query = `UPDATE spa_settings SET ${fields.join(', ')} WHERE id = (SELECT id FROM spa_settings LIMIT 1) RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async getAvailability(date: string, packageId?: string, therapistId?: string): Promise<SpaAvailability[]> {
    const settings = await this.getSettings();
    if (!settings) return [];
    const dayName = getDayName(date);
    if (!settings.open_days.includes(dayName)) return [];
    const openMin = timeToMinutes(settings.open_time);
    const closeMin = timeToMinutes(settings.close_time);
    let dur = 60;
    if (packageId) {
      const r = await pool.query('SELECT duration FROM spa_packages WHERE id = $1', [packageId]);
      if (r.rows[0]) dur = parseDuration(r.rows[0].duration);
    }
    const therapists = await this.getTherapists();
    const resQuery = `
      SELECT sr.therapist_id, sr.reservation_time, sp.duration
      FROM spa_reservations sr
      JOIN spa_packages sp ON sr.package_id = sp.id
      WHERE DATE(sr.reservation_time) = $1 AND sr.status != 'cancelled'
    `;
    const resResult = await pool.query(resQuery, [date]);
    const reservations = resResult.rows;
    const slots: SpaAvailability[] = [];
    const step = 30;
    for (let m = openMin; m + dur <= closeMin; m += step) {
      const slotStart = m;
      const slotEnd = m + dur;
      const availableTherapists = therapists.filter(t => {
        if (therapistId && t.id !== therapistId) return false;
        return !reservations.some((r: any) => {
          if (r.therapist_id !== t.id) return false;
          const rt = new Date(r.reservation_time);
          const rStart = rt.getHours() * 60 + rt.getMinutes();
          const rEnd = rStart + parseDuration(r.duration);
          return slotStart < rEnd && slotEnd > rStart;
        });
      });
      slots.push({
        time: minutesToTime(m),
        available: therapistId ? availableTherapists.length > 0 : availableTherapists.length > 0,
        available_therapists: availableTherapists.map(t => ({ id: t.id, name: t.name })),
      });
    }
    return slots;
  }

  static async createPackage(data: {
    name: string;
    duration: string;
    price: number;
    description: string;
    icon: string;
    display_order: number;
    pricing_type?: string;
    is_active: boolean;
  }): Promise<SpaPackage> {
    const id = uuidv4();
    const query = `
      INSERT INTO spa_packages (id, name, duration, price, description, icon, display_order, pricing_type, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const result = await pool.query(query, [
      id, data.name, data.duration, data.price,
      data.description, data.icon, data.display_order, data.pricing_type || 'paid', data.is_active
    ]);
    return result.rows[0];
  }

  static async updatePackage(id: string, data: Partial<{
    name: string;
    duration: string;
    price: number;
    description: string;
    icon: string;
    display_order: number;
    pricing_type: string;
    is_active: boolean;
  }>): Promise<SpaPackage | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(value);
      }
    }
    if (fields.length === 0) return null;
    values.push(id);
    const query = `
      UPDATE spa_packages SET ${fields.join(', ')} WHERE id = $${idx}
      RETURNING *
    `;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async deletePackage(id: string): Promise<boolean> {
    const query = 'DELETE FROM spa_packages WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  static async createTherapist(data: {
    name: string;
    specialty: string;
    experience: string;
    is_active: boolean;
  }): Promise<SpaTherapist> {
    const id = uuidv4();
    const query = `
      INSERT INTO spa_therapists (id, name, specialty, experience, is_active)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const result = await pool.query(query, [
      id, data.name, data.specialty, data.experience, data.is_active
    ]);
    return result.rows[0];
  }

  static async updateTherapist(id: string, data: Partial<{
    name: string;
    specialty: string;
    experience: string;
    is_active: boolean;
  }>): Promise<SpaTherapist | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(value);
      }
    }
    if (fields.length === 0) return null;
    values.push(id);
    const query = `
      UPDATE spa_therapists SET ${fields.join(', ')} WHERE id = $${idx}
      RETURNING *
    `;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async deleteTherapist(id: string): Promise<boolean> {
    const query = 'DELETE FROM spa_therapists WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  static async getAllReservations(): Promise<any[]> {
    const query = `
      SELECT sr.*, sp.name as package_name, sp.duration, sp.price, st.name as therapist_name,
             COALESCE(NULLIF(TRIM(u.first_name || ' ' || COALESCE(u.last_name, '')), ''), sr.guest_name) AS user_name
      FROM spa_reservations sr
      JOIN spa_packages sp ON sr.package_id = sp.id
      LEFT JOIN spa_therapists st ON sr.therapist_id = st.id
      LEFT JOIN users u ON sr.user_id = u.id
      ORDER BY sr.reservation_time DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async updateReservationStatus(id: string, status: string): Promise<SpaReservation | null> {
    const query = `
      UPDATE spa_reservations SET status = $1 WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [status, id]);
    return result.rows[0] || null;
  }

  static async deleteReservation(id: string): Promise<boolean> {
    const query = 'DELETE FROM spa_reservations WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  static async getAccounting(startDate?: string, endDate?: string): Promise<any> {
    let dateFilter = '';
    const params: any[] = [];
    let idx = 1;

    if (startDate && endDate) {
      dateFilter = ` WHERE sr.created_at >= $${idx} AND sr.created_at <= $${idx + 1}::date + interval '1 day'`;
      params.push(startDate, endDate);
    }

    // Totals
    const totalRes = await pool.query(`
      SELECT
        COUNT(*) as total_reservations,
        COUNT(DISTINCT sr.user_id) as unique_guests,
        COUNT(DISTINCT sr.room_code) FILTER (WHERE sr.room_code IS NOT NULL) as guest_reservations,
        COALESCE(SUM(CASE WHEN sp.pricing_type = 'paid' THEN sp.price ELSE 0 END), 0) as total_revenue
      FROM spa_reservations sr
      JOIN spa_packages sp ON sr.package_id = sp.id
      ${dateFilter}
    `, params);
    const totals = totalRes.rows[0];
    const totalReservations = parseInt(totals.total_reservations) || 0;
    const totalRevenue = parseFloat(totals.total_revenue) || 0;
    const uniqueGuests = parseInt(totals.unique_guests) || 0;
    const guestReservations = parseInt(totals.guest_reservations) || 0;

    // By package
    let pkgParams: any[] = [];
    let pkgIdx = 1;
    let pkgWhere = '';
    if (startDate && endDate) {
      pkgWhere = ` AND sr.created_at >= $${pkgIdx} AND sr.created_at <= $${pkgIdx + 1}::date + interval '1 day'`;
      pkgParams.push(startDate, endDate);
    }
    const byPackageRes = await pool.query(`
      SELECT sp.id, sp.name, sp.duration, sp.pricing_type, sp.price as unit_price,
             COUNT(sr.id) as reservation_count,
             COALESCE(SUM(CASE WHEN sp.pricing_type = 'paid' THEN sp.price ELSE 0 END), 0) as revenue
      FROM spa_packages sp
      LEFT JOIN spa_reservations sr ON sr.package_id = sp.id
      WHERE 1=1${pkgWhere}
      GROUP BY sp.id, sp.name, sp.duration, sp.pricing_type, sp.price
      ORDER BY revenue DESC
    `, pkgParams);
    const byPackage = byPackageRes.rows;

    // By therapist
    let thParams: any[] = [];
    let thIdx = 1;
    let thWhere = '';
    if (startDate && endDate) {
      thWhere = ` AND sr.created_at >= $${thIdx} AND sr.created_at <= $${thIdx + 1}::date + interval '1 day'`;
      thParams.push(startDate, endDate);
    }
    const byTherapistRes = await pool.query(`
      SELECT st.id, st.name,
             COUNT(sr.id) as reservation_count,
             COALESCE(SUM(CASE WHEN sp.pricing_type = 'paid' THEN sp.price ELSE 0 END), 0) as revenue
      FROM spa_therapists st
      LEFT JOIN spa_reservations sr ON sr.therapist_id = st.id
      LEFT JOIN spa_packages sp ON sr.package_id = sp.id
      WHERE 1=1${thWhere}
      GROUP BY st.id, st.name
      ORDER BY revenue DESC
    `, thParams);
    const byTherapist = byTherapistRes.rows;

    // By date
    let dayParams: any[] = [];
    let dayIdx = 1;
    let dayWhere = '';
    if (startDate && endDate) {
      dayWhere = ` WHERE sr.created_at >= $${dayIdx} AND sr.created_at <= $${dayIdx + 1}::date + interval '1 day'`;
      dayParams.push(startDate, endDate);
    } else {
      dayWhere = ` WHERE sr.created_at >= NOW() - INTERVAL '30 days'`;
    }
    const byDayRes = await pool.query(`
      SELECT DATE(sr.created_at) as date,
             COUNT(*) as reservation_count,
             COALESCE(SUM(CASE WHEN sp.pricing_type = 'paid' THEN sp.price ELSE 0 END), 0) as revenue
      FROM spa_reservations sr
      JOIN spa_packages sp ON sr.package_id = sp.id
      ${dayWhere}
      GROUP BY DATE(sr.created_at)
      ORDER BY date DESC
    `, dayParams);
    const byDay = byDayRes.rows;

    // By status
    let stParams: any[] = [];
    let stIdx = 1;
    let stWhere = '';
    if (startDate && endDate) {
      stWhere = ` WHERE sr.created_at >= $${stIdx} AND sr.created_at <= $${stIdx + 1}::date + interval '1 day'`;
      stParams.push(startDate, endDate);
    }
    const byStatusRes = await pool.query(`
      SELECT sr.status, COUNT(*) as count,
             COALESCE(SUM(CASE WHEN sp.pricing_type = 'paid' THEN sp.price ELSE 0 END), 0) as revenue
      FROM spa_reservations sr
      JOIN spa_packages sp ON sr.package_id = sp.id
      ${stWhere}
      GROUP BY sr.status
    `, stParams);
    const byStatus = byStatusRes.rows;

    return {
      totalReservations,
      totalRevenue,
      avgRevenue: totalReservations > 0 ? totalRevenue / totalReservations : 0,
      uniqueGuests,
      guestReservations,
      byPackage,
      byTherapist,
      byDay,
      byStatus,
    };
  }
}
