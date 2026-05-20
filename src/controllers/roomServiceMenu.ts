import { Request, Response } from 'express';
import pool from '../config/database';

// ─── GUEST: Menü listesi ────────────────────────────────────────────────────
export const getMenuItems = async (req: Request, res: Response) => {
  try {
    const { category } = req.query;
    let result;
    if (category) {
      result = await pool.query(
        `SELECT * FROM room_service_menu WHERE is_available = true AND category = $1 ORDER BY display_order`,
        [category]
      );
    } else {
      result = await pool.query(
        `SELECT * FROM room_service_menu WHERE is_available = true ORDER BY display_order`
      );
    }
    res.json(result.rows);
  } catch (error) {
    console.error('Get room service menu error:', error);
    res.status(500).json({ error: 'Failed to get menu items' });
  }
};

// ─── GUEST: Sipariş oluştur ─────────────────────────────────────────────────
export const createOrder = async (req: Request, res: Response) => {
  try {
    const { room_code, items, notes } = req.body;
    if (!room_code || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'room_code and items (non-empty array) are required' });
    }
    const result = await pool.query(
      `INSERT INTO room_service_orders (room_code, items, notes, status)
       VALUES ($1, $2, $3, 'pending') RETURNING *`,
      [room_code, JSON.stringify(items), notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create room service order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

// ─── ADMIN: Tüm menü öğelerini listele (is_available filtresi yok) ───────────
export const getAllMenuItems = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT * FROM room_service_menu ORDER BY category, display_order`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Admin get all menu items error:', error);
    res.status(500).json({ error: 'Failed to get menu items' });
  }
};

// ─── ADMIN: Yeni menü öğesi ekle ────────────────────────────────────────────
export const addMenuItem = async (req: Request, res: Response) => {
  try {
    const { name, category, description, price, icon, is_available, display_order } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ error: 'name, category ve price zorunludur' });
    }

    const result = await pool.query(
      `INSERT INTO room_service_menu
         (name, category, description, price, icon, is_available, display_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        name.trim(),
        category.trim(),
        description?.trim() || null,
        parseFloat(price),
        icon?.trim() || 'food',
        is_available !== false,
        parseInt(display_order) || 0,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Add menu item error:', error);
    res.status(500).json({ error: 'Menü öğesi eklenemedi' });
  }
};

// ─── ADMIN: Menü öğesini güncelle ───────────────────────────────────────────
export const updateMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, category, description, price, icon, is_available, display_order } = req.body;

    // Var olan kaydı kontrol et
    const existing = await pool.query(
      `SELECT id FROM room_service_menu WHERE id = $1`,
      [id]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Menü öğesi bulunamadı' });
    }

    const result = await pool.query(
      `UPDATE room_service_menu SET
         name          = COALESCE($1, name),
         category      = COALESCE($2, category),
         description   = COALESCE($3, description),
         price         = COALESCE($4, price),
         icon          = COALESCE($5, icon),
         is_available  = COALESCE($6, is_available),
         display_order = COALESCE($7, display_order)
       WHERE id = $8
       RETURNING *`,
      [
        name?.trim()       ?? null,
        category?.trim()   ?? null,
        description?.trim() ?? null,
        price !== undefined ? parseFloat(price) : null,
        icon?.trim()       ?? null,
        is_available !== undefined ? (is_available === true || is_available === 'true') : null,
        display_order !== undefined ? parseInt(display_order) : null,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: 'Menü öğesi güncellenemedi' });
  }
};

// ─── ADMIN: Menü öğesini sil ─────────────────────────────────────────────────
export const deleteMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM room_service_menu WHERE id = $1 RETURNING id, name`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Menü öğesi bulunamadı' });
    }

    res.json({ success: true, deleted: result.rows[0] });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ error: 'Menü öğesi silinemedi' });
  }
};
