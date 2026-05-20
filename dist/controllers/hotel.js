"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteRoom = exports.updateRoom = exports.createRoom = exports.getRoomByCode = exports.getRoomReservations = exports.getDashboardStats = exports.updateRoomStatus = exports.getRooms = exports.getHotelStats = void 0;
const db_1 = require("../config/db");
const getHotelStats = async (req, res) => {
    try {
        const statsQuery = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_rooms,
        COUNT(CASE WHEN status = 'occupied' THEN 1 END) as occupied_rooms,
        COUNT(CASE WHEN status = 'available' THEN 1 END) as available_rooms,
        COUNT(CASE WHEN status = 'maintenance' THEN 1 END) as maintenance_rooms,
        COUNT(CASE WHEN checkin_date = CURRENT_DATE THEN 1 END) as today_checkins,
        COUNT(CASE WHEN checkout_date = CURRENT_DATE THEN 1 END) as today_checkouts
      FROM rooms
    `);
        const stats = statsQuery.rows[0];
        const occupancyRate = stats.total_rooms > 0
            ? Math.round((stats.occupied_rooms / stats.total_rooms) * 100)
            : 0;
        res.json({
            ...stats,
            occupancy_rate: occupancyRate,
        });
    }
    catch (error) {
        console.error('Get hotel stats error:', error);
        res.status(500).json({ error: 'Failed to get hotel statistics' });
    }
};
exports.getHotelStats = getHotelStats;
const getRooms = async (req, res) => {
    try {
        const { status, floor, room_type } = req.query;
        let query = 'SELECT * FROM rooms';
        let conditions = [];
        let params = [];
        let paramIndex = 1;
        if (status) {
            conditions.push(`status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }
        if (floor) {
            conditions.push(`floor = $${paramIndex}`);
            params.push(parseInt(floor));
            paramIndex++;
        }
        if (room_type) {
            conditions.push(`room_type = $${paramIndex}`);
            params.push(room_type);
            paramIndex++;
        }
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        query += ' ORDER BY room_number';
        const result = await db_1.pool.query(query, params);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get rooms error:', error);
        res.status(500).json({ error: 'Failed to get rooms' });
    }
};
exports.getRooms = getRooms;
const updateRoomStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, guest_name, checkin_date, checkout_date } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }
        const result = await db_1.pool.query(`UPDATE rooms 
       SET status = $1, guest_name = $2, checkin_date = $3, checkout_date = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 
       RETURNING *`, [status, guest_name || null, checkin_date || null, checkout_date || null, id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Update room status error:', error);
        res.status(500).json({ error: 'Failed to update room status' });
    }
};
exports.updateRoomStatus = updateRoomStatus;
const getDashboardStats = async (req, res) => {
    try {
        const roomsSummary = await db_1.pool.query(`
      SELECT 
        COUNT(*)::int AS total_rooms,
        COUNT(*) FILTER (WHERE status = 'occupied')::int AS occupied_rooms,
        COUNT(*) FILTER (WHERE status = 'available')::int AS available_rooms,
        COUNT(*) FILTER (WHERE status = 'maintenance')::int AS maintenance_rooms,
        COUNT(*) FILTER (WHERE status = 'cleaning')::int AS cleaning_rooms
      FROM rooms
    `);
        const today = new Date().toISOString().split('T')[0];
        const reservationsToday = await db_1.pool.query(`
      SELECT 
        COUNT(*) FILTER (WHERE check_in_date = $1::date)::int AS today_checkins,
        COUNT(*) FILTER (WHERE check_out_date = $1::date)::int AS today_checkouts
      FROM reservations
    `, [today]);
        const hkToday = await db_1.pool.query(`
      SELECT status, COUNT(*)::int AS cnt
      FROM housekeeping_tasks
      WHERE scheduled_date = CURRENT_DATE
      GROUP BY status
    `);
        const faultsOpen = await db_1.pool.query(`
      SELECT COUNT(*)::int AS cnt
      FROM fault_requests
      WHERE status IN ('Bekliyor', 'İşlemde')
    `);
        const revenueSeries = await db_1.pool.query(`
      SELECT 
        DATE(created_at AT TIME ZONE 'UTC')::text AS day,
        COALESCE(SUM(total_amount), 0)::float AS total
      FROM invoices
      WHERE status = 'paid'
        AND created_at::date >= (CURRENT_DATE - INTERVAL '6 days')
        AND created_at::date <= CURRENT_DATE
      GROUP BY DATE(created_at AT TIME ZONE 'UTC')
      ORDER BY day ASC
    `);
        const dayMap = new Map();
        revenueSeries.rows.forEach((r) => {
            dayMap.set(r.day, parseFloat(String(r.total)));
        });
        const revenueLast7Days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dayStr = d.toISOString().split('T')[0];
            revenueLast7Days.push({
                day: dayStr,
                label: d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
                value: dayMap.get(dayStr) ?? 0,
            });
        }
        const hkRows = hkToday.rows;
        const housekeepingToday = {
            pending: hkRows.find((r) => r.status === 'pending')?.cnt ?? 0,
            in_progress: hkRows.find((r) => r.status === 'in_progress')?.cnt ?? 0,
            completed: hkRows.find((r) => r.status === 'completed')?.cnt ?? 0,
        };
        const rooms = roomsSummary.rows[0];
        const totalRooms = rooms.total_rooms || 0;
        const occupied = rooms.occupied_rooms || 0;
        const occupancyRate = totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0;
        const pendingTasksRows = await db_1.pool.query(`
      SELECT 
        sr.id::text AS id,
        ('Oda ' || sr.room_code || ' — ' || COALESCE(LEFT(sr.description, 50), 'Servis')) AS title,
        sr.priority,
        'service' AS kind
      FROM service_requests sr
      WHERE sr.status IN ('pending', 'in_progress')
      ORDER BY
        CASE sr.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,
        sr.created_at DESC
      LIMIT 8
    `);
        res.json({
            totalRooms,
            occupiedRooms: rooms.occupied_rooms,
            availableRooms: rooms.available_rooms,
            maintenanceRooms: rooms.maintenance_rooms,
            cleaningRooms: rooms.cleaning_rooms,
            todayCheckins: reservationsToday.rows[0]?.today_checkins ?? 0,
            todayCheckouts: reservationsToday.rows[0]?.today_checkouts ?? 0,
            occupancyRate,
            housekeepingToday,
            openFaults: parseInt(String(faultsOpen.rows[0]?.cnt ?? 0), 10),
            revenueLast7Days,
            pendingTasks: pendingTasksRows.rows,
        });
    }
    catch (error) {
        console.error('Get hotel dashboard stats error:', error);
        res.status(500).json({ error: 'Failed to get dashboard stats' });
    }
};
exports.getDashboardStats = getDashboardStats;
const getRoomReservations = async (req, res) => {
    try {
        const { id } = req.params;
        const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRe.test(id)) {
            return res.status(400).json({ error: 'Invalid room id' });
        }
        const result = await db_1.pool.query(`
      SELECT 
        r.*,
        COALESCE(TRIM(u.first_name || ' ' || u.last_name), 'Misafir') AS guest_display
      FROM reservations r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.room_id = $1
      ORDER BY r.check_in_date DESC, r.created_at DESC
    `, [id]);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get room reservations error:', error);
        res.status(500).json({ error: 'Failed to get room reservations' });
    }
};
exports.getRoomReservations = getRoomReservations;
const getRoomByCode = async (req, res) => {
    try {
        const { roomCode } = req.params;
        const normalizedRoomCode = String(roomCode || '')
            .trim()
            .toUpperCase()
            .replace(/^ROOM[-_\s]*/i, '')
            .replace(/^ODA[-_\s]*/i, '');
        const roomCandidates = Array.from(new Set([
            String(roomCode || '').trim(),
            normalizedRoomCode,
            normalizedRoomCode.replace(/\D/g, ''),
        ].filter(Boolean)));
        console.log(`🔍 Looking for room candidates: ${roomCandidates.join(', ')}`);
        // First try the main rooms table (PostgreSQL seed data)
        let result = await db_1.pool.query('SELECT * FROM rooms WHERE room_number = ANY($1::text[]) ORDER BY room_number LIMIT 1', [roomCandidates]);
        console.log(`📊 Found ${result.rows.length} rooms in main table`);
        if (result.rows.length > 0) {
            return res.json(result.rows[0]);
        }
        // Fallback: check room_sync_cache (SQL Server sync data, may have 4-digit room numbers)
        const cacheResult = await db_1.pool.query('SELECT * FROM room_sync_cache WHERE room_no = ANY($1::text[]) ORDER BY room_no LIMIT 1', [roomCandidates]);
        console.log(`📊 Found ${cacheResult.rows.length} rooms in sync cache`);
        if (cacheResult.rows.length > 0) {
            const cache = cacheResult.rows[0];
            const mapped = {
                id: cache.room_no,
                room_number: cache.room_no,
                floor: null,
                room_type: null,
                status: cache.status_code === '03' ? 'occupied' : cache.status_code === '01' ? 'available' : cache.status_code === '02' ? 'cleaning' : cache.status_code === '07' ? 'maintenance' : 'available',
                guest_name: cache.guest_name || null,
                checkin_date: cache.checkin || null,
                checkout_date: cache.checkout || null,
            };
            return res.json(mapped);
        }
        const allRooms = await db_1.pool.query('SELECT room_number, guest_name, status FROM rooms WHERE status = \'occupied\' LIMIT 10');
        console.log('🏨 Available occupied rooms:', allRooms.rows);
        return res.status(404).json({ error: 'Room not found', requestedRoom: roomCode, normalizedRoomCode, availableRooms: allRooms.rows });
    }
    catch (error) {
        console.error('Get room by code error:', error);
        res.status(500).json({ error: 'Failed to get room information' });
    }
};
exports.getRoomByCode = getRoomByCode;
const createRoom = async (req, res) => {
    try {
        const { room_number, room_type, floor, status } = req.body;
        if (!room_number) {
            return res.status(400).json({ error: 'Room number is required' });
        }
        const result = await db_1.pool.query(`INSERT INTO rooms (id, room_number, room_type, floor, status, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW(), NOW())
       RETURNING *`, [room_number, room_type || 'standard', parseInt(floor || '1'), status || 'available']);
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        console.error('Create room error:', error);
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Bu oda numarası zaten mevcut' });
        }
        res.status(500).json({ error: 'Failed to create room' });
    }
};
exports.createRoom = createRoom;
const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const { room_number, room_type, floor, status, guest_name, checkin_date, checkout_date } = req.body;
        const result = await db_1.pool.query(`UPDATE rooms
       SET room_number = COALESCE($1, room_number),
           room_type = COALESCE($2, room_type),
           floor = COALESCE($3, floor),
           status = COALESCE($4, status),
           guest_name = COALESCE($5, guest_name),
           checkin_date = COALESCE($6, checkin_date),
           checkout_date = COALESCE($7, checkout_date),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`, [room_number || null, room_type || null, floor ? parseInt(floor) : null, status || null, guest_name || null, checkin_date || null, checkout_date || null, id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Update room error:', error);
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Bu oda numarası zaten mevcut' });
        }
        res.status(500).json({ error: 'Failed to update room' });
    }
};
exports.updateRoom = updateRoom;
const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query('DELETE FROM rooms WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        res.json({ message: 'Room deleted successfully' });
    }
    catch (error) {
        console.error('Delete room error:', error);
        res.status(500).json({ error: 'Failed to delete room' });
    }
};
exports.deleteRoom = deleteRoom;
//# sourceMappingURL=hotel.js.map