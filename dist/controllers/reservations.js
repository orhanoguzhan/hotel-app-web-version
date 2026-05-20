"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReservation = exports.updateReservation = exports.createReservation = exports.listReservations = void 0;
const db_1 = require("../config/db");
const uuid_1 = require("uuid");
const ALLOWED_STATUS = new Set([
    'confirmed',
    'checked_in',
    'checked_out',
    'cancelled',
]);
const listReservations = async (req, res) => {
    try {
        const { status, start_date, end_date } = req.query;
        let query = `
      SELECT 
        r.*,
        COALESCE(NULLIF(TRIM(u.first_name || ' ' || u.last_name), ''), 'Misafir') AS guest_display,
        rm.room_number AS room_number_joined
      FROM reservations r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN rooms rm ON r.room_id = rm.id
      WHERE 1=1
    `;
        const params = [];
        let i = 1;
        if (status) {
            query += ` AND r.status = $${i}`;
            params.push(status);
            i++;
        }
        if (start_date) {
            query += ` AND r.check_in_date >= $${i}::date`;
            params.push(start_date);
            i++;
        }
        if (end_date) {
            query += ` AND r.check_out_date <= $${i}::date`;
            params.push(end_date);
            i++;
        }
        query += ' ORDER BY r.check_in_date DESC, r.created_at DESC';
        const result = await db_1.pool.query(query, params);
        res.json(result.rows);
    }
    catch (error) {
        console.error('List reservations error:', error);
        res.status(500).json({ error: 'Failed to list reservations' });
    }
};
exports.listReservations = listReservations;
const createReservation = async (req, res) => {
    try {
        const { user_id, room_id, check_in_date, check_out_date, total_guests, total_amount, status, notes, } = req.body;
        let finalRoomId = room_id;
        let finalRoomCode = room_id;
        if (!room_id || !check_in_date || !check_out_date) {
            return res.status(400).json({ error: 'room_id, check_in_date and check_out_date are required' });
        }
        // Try UUID lookup first, then room_number lookup
        let roomResult = await db_1.pool.query('SELECT id, room_number FROM rooms WHERE id = $1', [room_id]);
        if (roomResult.rows.length === 0) {
            roomResult = await db_1.pool.query('SELECT id, room_number FROM rooms WHERE room_number = $1', [room_id]);
        }
        if (roomResult.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        finalRoomId = roomResult.rows[0].id;
        finalRoomCode = roomResult.rows[0].room_number;
        const st = status && ALLOWED_STATUS.has(status) ? status : 'confirmed';
        const id = (0, uuid_1.v4)();
        const insert = await db_1.pool.query(`
      INSERT INTO reservations (
        id, user_id, room_id, room_code, check_in_date, check_out_date,
        total_guests, total_amount, status, notes
      ) VALUES ($1, $2, $3, $4, $5::date, $6::date, $7, COALESCE($8, 0), $9, $10)
      RETURNING *
    `, [
            id,
            user_id || null,
            finalRoomId,
            finalRoomCode,
            check_in_date,
            check_out_date,
            total_guests ?? 1,
            total_amount ?? 0,
            st,
            notes || null,
        ]);
        res.status(201).json(insert.rows[0]);
    }
    catch (error) {
        console.error('Create reservation error:', error);
        res.status(500).json({ error: 'Failed to create reservation' });
    }
};
exports.createReservation = createReservation;
const updateReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const setClauses = [];
        const values = [];
        let p = 1;
        const setField = (col, val, cast) => {
            if (val === undefined)
                return;
            const c = cast ? `$${p}::${cast}` : `$${p}`;
            setClauses.push(`${col} = ${c}`);
            values.push(val);
            p++;
        };
        if (updates.user_id !== undefined)
            setField('user_id', updates.user_id);
        if (updates.room_id !== undefined)
            setField('room_id', updates.room_id);
        if (updates.room_code !== undefined)
            setField('room_code', updates.room_code);
        if (updates.check_in_date !== undefined)
            setField('check_in_date', updates.check_in_date, 'date');
        if (updates.check_out_date !== undefined)
            setField('check_out_date', updates.check_out_date, 'date');
        if (updates.total_guests !== undefined)
            setField('total_guests', updates.total_guests);
        if (updates.total_amount !== undefined)
            setField('total_amount', updates.total_amount);
        if (updates.notes !== undefined)
            setField('notes', updates.notes);
        if (updates.status !== undefined) {
            if (!ALLOWED_STATUS.has(String(updates.status))) {
                return res.status(400).json({ error: 'Invalid status' });
            }
            setField('status', updates.status);
        }
        if (updates.room_id !== undefined && updates.room_code === undefined) {
            const rm = await db_1.pool.query('SELECT room_number FROM rooms WHERE id = $1', [updates.room_id]);
            if (rm.rows.length) {
                setField('room_code', rm.rows[0].room_number);
            }
        }
        if (setClauses.length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' });
        }
        setClauses.push('updated_at = CURRENT_TIMESTAMP');
        values.push(id);
        const q = `UPDATE reservations SET ${setClauses.join(', ')} WHERE id = $${p} RETURNING *`;
        const result = await db_1.pool.query(q, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Reservation not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Update reservation error:', error);
        res.status(500).json({ error: 'Failed to update reservation' });
    }
};
exports.updateReservation = updateReservation;
const deleteReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query('DELETE FROM reservations WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Reservation not found' });
        }
        res.json({ success: true, message: 'Reservation deleted successfully' });
    }
    catch (error) {
        console.error('Delete reservation error:', error);
        res.status(500).json({ error: 'Failed to delete reservation' });
    }
};
exports.deleteReservation = deleteReservation;
//# sourceMappingURL=reservations.js.map