import pool from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface Restaurant {
  id: string;
  name: string;
  type: string;
  description: string;
  icon: string;
  hours?: string;
  location?: string;
  pricing_type?: string;
  open_time?: string;
  close_time?: string;
  open_days?: string[];
  payment_cash?: boolean;
  payment_card?: boolean;
  is_bar?: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  allergens: string[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Reservation {
  id: string;
  user_id: string;
  restaurant_id: string;
  guests: number;
  reservation_time: Date;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export class RestaurantModel {
  static async getAll(includeInactive?: boolean): Promise<Restaurant[]> {
    const query = `
      SELECT id, name, type, description, icon, hours, location,
             COALESCE(pricing_type, 'paid') AS pricing_type,
             open_time, close_time, open_days,
             COALESCE(payment_cash, true) AS payment_cash,
             COALESCE(payment_card, true) AS payment_card,
             COALESCE(is_bar, false) AS is_bar,
             COALESCE(is_active, true) AS is_active
      FROM restaurants
      ${includeInactive ? '' : 'WHERE COALESCE(is_active, true) = true'}
      ORDER BY name
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getById(id: string): Promise<Restaurant | null> {
    const query = `
      SELECT id, name, type, description, icon, hours, location,
             COALESCE(pricing_type, 'paid') AS pricing_type,
             open_time, close_time, open_days,
             COALESCE(payment_cash, true) AS payment_cash,
             COALESCE(payment_card, true) AS payment_card,
             COALESCE(is_bar, false) AS is_bar,
             COALESCE(is_active, true) AS is_active,
             created_at,
             COALESCE(updated_at, created_at) AS updated_at
      FROM restaurants
      WHERE id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async getMenuCategories(restaurantId?: string, includeInactive?: boolean): Promise<MenuCategory[]> {
    let query = `
      SELECT id, restaurant_id,
             COALESCE(name, category) AS name,
             description, icon,
             COALESCE(is_active, true) AS is_active,
             created_at,
             COALESCE(updated_at, created_at) AS updated_at
      FROM menu_categories
      ${includeInactive ? '' : 'WHERE COALESCE(is_active, true) = true'}
    `;
    const params: any[] = [];
    if (restaurantId) {
      query += ' AND restaurant_id = $1';
      params.push(restaurantId);
    }
    query += ' ORDER BY COALESCE(display_order, 0), COALESCE(name, category)';
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async getMenuItems(categoryId?: string, restaurantId?: string, includeInactive?: boolean): Promise<any[]> {
    let query = `
      SELECT mi.id, mi.category_id, mi.name, mi.description, mi.price,
             mi.image_url,
             COALESCE(mi.is_vegetarian, false) AS is_vegetarian,
             COALESCE(mi.is_vegan, false) AS is_vegan,
             COALESCE(mi.is_gluten_free, false) AS is_gluten_free,
             COALESCE(mi.allergens, '{}') AS allergens,
             COALESCE(mi.is_active, true) AS is_active,
             mi.created_at,
             COALESCE(mi.updated_at, mi.created_at) AS updated_at,
             COALESCE(mc.name, mc.category) AS category_name
      FROM menu_items mi
      LEFT JOIN menu_categories mc ON mi.category_id = mc.id
      ${includeInactive ? '' : 'WHERE COALESCE(mi.is_active, true) = true'}
    `;
    const params: any[] = [];
    let idx = 1;

    if (categoryId) {
      query += ` AND mi.category_id = $${idx++}`;
      params.push(categoryId);
    }
    if (restaurantId) {
      query += ` AND mc.restaurant_id = $${idx++}`;
      params.push(restaurantId);
    }

    query += ' ORDER BY mc.name, mi.name';
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async createReservation(data: {
    user_id?: string;
    restaurant_id: string;
    guests: number;
    reservation_time: string;
    notes?: string;
    payment_method?: string;
    items?: { menu_item_id: string; quantity: number; price: number }[];
    room_code?: string;
    guest_name?: string;
  }): Promise<Reservation> {
    const id = uuidv4();
    const query = `
      INSERT INTO restaurant_reservations (id, user_id, restaurant_id, guests, reservation_time, status, notes, payment_method, created_at, room_code, guest_name)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9, $10)
      RETURNING *
    `;
    const values = [
      id,
      data.user_id || null,
      data.restaurant_id,
      data.guests,
      data.reservation_time,
      'confirmed',
      data.notes || null,
      data.payment_method || null,
      data.room_code || null,
      data.guest_name || null,
    ];
    const result = await pool.query(query, values);
    const reservation = result.rows[0];

    // Save selected menu items if any
    if (data.items && data.items.length > 0) {
      const itemQuery = `
        INSERT INTO reservation_menu_items (id, reservation_id, menu_item_id, quantity, price, created_at)
        VALUES ${data.items.map((_, i) => `($${i * 5 + 1}, $${i * 5 + 2}, $${i * 5 + 3}, $${i * 5 + 4}, $${i * 5 + 5}, NOW())`).join(', ')}
      `;
      const itemValues: any[] = [];
      for (const item of data.items) {
        itemValues.push(uuidv4(), id, item.menu_item_id, item.quantity, item.price);
      }
      await pool.query(itemQuery, itemValues);
    }

    return reservation;
  }

  static async getReservationById(id: string): Promise<any | null> {
    const query = `
      SELECT rr.*, r.name as restaurant_name, r.type as restaurant_type
      FROM restaurant_reservations rr
      JOIN restaurants r ON rr.restaurant_id = r.id
      WHERE rr.id = $1
    `;
    const result = await pool.query(query, [id]);
    if (!result.rows[0]) return null;

    const reservation = result.rows[0];
    const itemsResult = await pool.query(`
      SELECT rmi.*, mi.name as item_name, mi.description as item_description
      FROM reservation_menu_items rmi
      JOIN menu_items mi ON rmi.menu_item_id = mi.id
      WHERE rmi.reservation_id = $1
    `, [id]);
    reservation.items = itemsResult.rows;
    return reservation;
  }

  static async getAllReservations(): Promise<any[]> {
    const query = `
      SELECT rr.*, r.name as restaurant_name, r.type as restaurant_type,
             r.icon as restaurant_icon,
             u.first_name, u.last_name, u.email
      FROM restaurant_reservations rr
      JOIN restaurants r ON rr.restaurant_id = r.id
      LEFT JOIN users u ON rr.user_id = u.id
      ORDER BY rr.reservation_time DESC
    `;
    const result = await pool.query(query);
    const reservations = result.rows;

    if (reservations.length > 0) {
      const ids = reservations.map(r => r.id);
      const itemsResult = await pool.query(`
        SELECT rmi.*, mi.name as item_name, mi.description as item_description
        FROM reservation_menu_items rmi
        JOIN menu_items mi ON rmi.menu_item_id = mi.id
        WHERE rmi.reservation_id = ANY($1::uuid[])
      `, [ids]);
      const itemsByReservation: Record<string, any[]> = {};
      for (const item of itemsResult.rows) {
        if (!itemsByReservation[item.reservation_id]) itemsByReservation[item.reservation_id] = [];
        itemsByReservation[item.reservation_id].push(item);
      }
      for (const r of reservations) {
        r.items = itemsByReservation[r.id] || [];
      }
    }

    return reservations;
  }

  static async getUserReservations(userId: string): Promise<any[]> {
    const query = `
      SELECT rr.*, r.name as restaurant_name, r.type as restaurant_type,
             r.icon as restaurant_icon
      FROM restaurant_reservations rr
      JOIN restaurants r ON rr.restaurant_id = r.id
      WHERE rr.user_id = $1
      ORDER BY rr.reservation_time DESC
    `;
    const result = await pool.query(query, [userId]);
    const reservations = result.rows;

    // Fetch items for each reservation
    if (reservations.length > 0) {
      const ids = reservations.map(r => r.id);
      const itemsResult = await pool.query(`
        SELECT rmi.*, mi.name as item_name, mi.description as item_description, mi.category_id
        FROM reservation_menu_items rmi
        JOIN menu_items mi ON rmi.menu_item_id = mi.id
        WHERE rmi.reservation_id = ANY($1::uuid[])
      `, [ids]);
      const itemsByReservation: Record<string, any[]> = {};
      for (const item of itemsResult.rows) {
        if (!itemsByReservation[item.reservation_id]) itemsByReservation[item.reservation_id] = [];
        itemsByReservation[item.reservation_id].push(item);
      }
      for (const r of reservations) {
        r.items = itemsByReservation[r.id] || [];
      }
    }

    return reservations;
  }

  static async updateMenuItem(id: string, data: Partial<MenuItem>): Promise<MenuItem | null> {
    const setFields: string[] = [];
    const params: any[] = [];
    let idx = 1;

    const allowed = ['category_id', 'name', 'description', 'price', 'image_url', 'is_vegetarian', 'is_vegan', 'is_gluten_free', 'allergens', 'is_active'];
    for (const key of allowed) {
      if (data[key as keyof typeof data] !== undefined) {
        setFields.push(`${key} = $${idx++}`);
        params.push(data[key as keyof typeof data]);
      }
    }

    if (setFields.length === 0) return null;

    setFields.push('updated_at = NOW()');
    params.push(id);

    const query = `UPDATE menu_items SET ${setFields.join(', ')} WHERE id = $${idx} RETURNING *`;
    const result = await pool.query(query, params);
    return result.rows[0] || null;
  }

  static async deleteMenuItem(id: string): Promise<boolean> {
    const query = 'DELETE FROM menu_items WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  // Admin functions
  static async createRestaurant(data: Partial<Restaurant>): Promise<Restaurant> {
    const id = uuidv4();
    const query = `
      INSERT INTO restaurants (id, name, type, description, icon, hours, location, pricing_type, open_time, close_time, open_days, payment_cash, payment_card, is_bar, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
      RETURNING *
    `;
    const values = [
      id,
      data.name,
      data.type,
      data.description,
      data.icon,
      data.hours || '',
      data.location || '',
      data.pricing_type || 'paid',
      data.open_time || null,
      data.close_time || null,
      data.open_days || null,
      data.payment_cash ?? true,
      data.payment_card ?? true,
      data.is_bar ?? false,
      data.is_active ?? true
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async updateRestaurant(id: string, data: Partial<Restaurant>): Promise<Restaurant | null> {
    const setFields: string[] = [];
    const params: any[] = [];
    let idx = 1;

    const allowed = ['name', 'type', 'description', 'icon', 'hours', 'location', 'pricing_type', 'open_time', 'close_time', 'open_days', 'payment_cash', 'payment_card', 'is_bar', 'is_active'];
    for (const key of allowed) {
      if (data[key as keyof typeof data] !== undefined) {
        setFields.push(`${key} = $${idx++}`);
        params.push(data[key as keyof typeof data]);
      }
    }
    if (setFields.length === 0) return null;

    setFields.push('updated_at = NOW()');
    params.push(id);
    const query = `UPDATE restaurants SET ${setFields.join(', ')} WHERE id = $${idx} RETURNING *`;
    const result = await pool.query(query, params);
    return result.rows[0] || null;
  }

  static async deleteRestaurant(id: string): Promise<boolean> {
    const query = 'DELETE FROM restaurants WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  static async deleteReservation(id: string): Promise<boolean> {
    const query = 'DELETE FROM restaurant_reservations WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  static async createMenuItem(data: Partial<MenuItem>): Promise<MenuItem> {
    const id = uuidv4();
    const query = `
      INSERT INTO menu_items (id, category_id, name, description, price, image_url,
                             is_vegetarian, is_vegan, is_gluten_free, allergens, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
      RETURNING *
    `;
    const values = [
      id,
      data.category_id,
      data.name,
      data.description,
      data.price,
      data.image_url || null,
      data.is_vegetarian ?? false,
      data.is_vegan ?? false,
      data.is_gluten_free ?? false,
      data.allergens || [],
      data.is_active ?? true
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Category CRUD
  static async createCategory(data: { restaurant_id: string; name: string; description?: string; icon?: string }): Promise<MenuCategory> {
    const id = uuidv4();
    const query = `
      INSERT INTO menu_categories (id, restaurant_id, category, name, description, icon, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
      RETURNING *
    `;
    const values = [id, data.restaurant_id, data.name, data.name, data.description || null, data.icon || null];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async updateCategory(id: string, data: Partial<MenuCategory>): Promise<MenuCategory | null> {
    const setFields: string[] = [];
    const params: any[] = [];
    let idx = 1;
    const allowed = ['name', 'description', 'icon', 'display_order', 'is_active'];
    for (const key of allowed) {
      if (data[key as keyof typeof data] !== undefined) {
        setFields.push(`${key} = $${idx++}`);
        params.push(data[key as keyof typeof data]);
      }
    }
    if (setFields.length === 0) return null;
    setFields.push('updated_at = NOW()');
    params.push(id);
    const query = `UPDATE menu_categories SET ${setFields.join(', ')} WHERE id = $${idx} RETURNING *`;
    const result = await pool.query(query, params);
    return result.rows[0] || null;
  }

  static async deleteCategory(id: string): Promise<boolean> {
    const query = 'DELETE FROM menu_categories WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  static async getAccounting(startDate?: string, endDate?: string): Promise<any> {
    let dateFilter = '';
    const params: any[] = [];
    let idx = 1;

    if (startDate && endDate) {
      dateFilter = ` WHERE rr.created_at >= $${idx} AND rr.created_at <= $${idx + 1}::date + interval '1 day'`;
      params.push(startDate, endDate);
    } else if (startDate) {
      dateFilter = ` WHERE rr.created_at >= $${idx}`;
      params.push(startDate);
    } else if (endDate) {
      dateFilter = ` WHERE rr.created_at <= $${idx}::date + interval '1 day'`;
      params.push(endDate);
    }

    // Main accounting query - total revenue
    let totalParams: any[] = [];
    let totalIdx = 1;
    let totalWhere = '';
    if (startDate && endDate) {
      totalWhere = ` WHERE rr.created_at >= $${totalIdx} AND rr.created_at <= $${totalIdx + 1}::date + interval '1 day'`;
      totalParams.push(startDate, endDate);
    }

    const totalRes = await pool.query(`
      SELECT
        COUNT(DISTINCT rr.id) as total_orders,
        COUNT(DISTINCT rr.user_id) as unique_guests,
        COUNT(DISTINCT rr.room_code) FILTER (WHERE rr.room_code IS NOT NULL) as guest_orders,
        COALESCE(SUM(rmi.price * rmi.quantity), 0) as total_revenue
      FROM restaurant_reservations rr
      LEFT JOIN reservation_menu_items rmi ON rmi.reservation_id = rr.id
      ${totalWhere}
    `, totalParams);
    const totals = totalRes.rows[0];
    const totalOrders = parseInt(totals.total_orders) || 0;
    const totalRevenue = parseFloat(totals.total_revenue) || 0;
    const uniqueGuests = parseInt(totals.unique_guests) || 0;
    const guestOrders = parseInt(totals.guest_orders) || 0;

    // Revenue by restaurant
    let restParams: any[] = [];
    let restIdx = 1;
    let restWhere = '';
    if (startDate && endDate) {
      restWhere = ` AND rr.created_at >= $${restIdx} AND rr.created_at <= $${restIdx + 1}::date + interval '1 day'`;
      restParams.push(startDate, endDate);
    }
    const byRestaurantRes = await pool.query(`
      SELECT r.id, r.name,
             COUNT(DISTINCT rr.id) as order_count,
             COALESCE(SUM(rmi.price * rmi.quantity), 0) as revenue
      FROM restaurants r
      LEFT JOIN restaurant_reservations rr ON rr.restaurant_id = r.id
      LEFT JOIN reservation_menu_items rmi ON rmi.reservation_id = rr.id
      WHERE 1=1${restWhere}
      GROUP BY r.id, r.name
      ORDER BY revenue DESC
    `, restParams);
    const byRestaurant = byRestaurantRes.rows;

    // Revenue by day
    let dayParams: any[] = [];
    let dayIdx = 1;
    let dayWhere = '';
    if (startDate && endDate) {
      dayWhere = ` WHERE rr.created_at >= $${dayIdx} AND rr.created_at <= $${dayIdx + 1}::date + interval '1 day'`;
      dayParams.push(startDate, endDate);
    } else {
      dayWhere = ` WHERE rr.created_at >= NOW() - INTERVAL '30 days'`;
    }
    const byDayRes = await pool.query(`
      SELECT DATE(rr.created_at) as date,
             COUNT(DISTINCT rr.id) as order_count,
             COALESCE(SUM(rmi.price * rmi.quantity), 0) as revenue
      FROM restaurant_reservations rr
      LEFT JOIN reservation_menu_items rmi ON rmi.reservation_id = rr.id
      ${dayWhere}
      GROUP BY DATE(rr.created_at)
      ORDER BY date DESC
    `, dayParams);
    const byDay = byDayRes.rows;

    // Top selling items
    let itemParams: any[] = [];
    let itemIdx = 1;
    let itemWhere = '';
    if (startDate && endDate) {
      itemWhere = ` WHERE rr.created_at >= $${itemIdx} AND rr.created_at <= $${itemIdx + 1}::date + interval '1 day'`;
      itemParams.push(startDate, endDate);
    }
    const topItemsRes = await pool.query(`
      SELECT mi.id, mi.name, mc.name as category_name,
             SUM(rmi.quantity) as total_quantity,
             SUM(rmi.price * rmi.quantity) as total_revenue,
             COUNT(DISTINCT rr.id) as order_count
      FROM reservation_menu_items rmi
      JOIN menu_items mi ON rmi.menu_item_id = mi.id
      LEFT JOIN menu_categories mc ON mi.category_id = mc.id
      LEFT JOIN restaurant_reservations rr ON rmi.reservation_id = rr.id
      ${itemWhere}
      GROUP BY mi.id, mi.name, mc.name
      ORDER BY total_quantity DESC
      LIMIT 20
    `, itemParams);
    const topItems = topItemsRes.rows;

    // Payment method breakdown
    let pmParams: any[] = [];
    let pmIdx = 1;
    let pmWhere = '';
    if (startDate && endDate) {
      pmWhere = ` WHERE rr.created_at >= $${pmIdx} AND rr.created_at <= $${pmIdx + 1}::date + interval '1 day'`;
      pmParams.push(startDate, endDate);
    }
    const pmRes = await pool.query(`
      SELECT COALESCE(rr.payment_method, 'belirtilmemiş') as payment_method,
             COUNT(*) as count,
             COALESCE(SUM(rmi.price * rmi.quantity), 0) as total
      FROM restaurant_reservations rr
      LEFT JOIN reservation_menu_items rmi ON rmi.reservation_id = rr.id
      ${pmWhere}
      GROUP BY rr.payment_method
      ORDER BY total DESC
    `, pmParams);
    const paymentMethods = pmRes.rows;

    // Status breakdown
    let stParams: any[] = [];
    let stIdx = 1;
    let stWhere = '';
    if (startDate && endDate) {
      stWhere = ` WHERE rr.created_at >= $${stIdx} AND rr.created_at <= $${stIdx + 1}::date + interval '1 day'`;
      stParams.push(startDate, endDate);
    }
    const statusRes = await pool.query(`
      SELECT rr.status, COUNT(*) as count
      FROM restaurant_reservations rr
      ${stWhere}
      GROUP BY rr.status
    `, stParams);
    const byStatus = statusRes.rows;

    return {
      totalOrders,
      totalRevenue,
      avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      uniqueGuests,
      guestOrders,
      byRestaurant,
      byDay,
      topItems,
      paymentMethods,
      byStatus,
    };
  }
}
