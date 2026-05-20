"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRecentActivities = exports.executeQuery = exports.deleteRecord = exports.updateRecord = exports.createRecord = exports.getTableData = exports.getTableSchema = exports.getTables = exports.getStats = void 0;
const database_1 = __importDefault(require("../config/database"));
// Dashboard statistics
const getStats = async (req, res) => {
    try {
        // Initialize defaults
        let usersResult = { rows: [] };
        let roomsResult = { rows: [{ count: '0' }] };
        let reservationsResult = { rows: [] };
        let todayResult = { rows: [{ check_ins: '0', check_outs: '0' }] };
        let requestsResult = { rows: [] };
        let faultsResult = { rows: [] };
        let revenueResult = { rows: [{ total_revenue: '0', paid_revenue: '0', pending_revenue: '0' }] };
        // Get total users by role
        try {
            const usersQuery = `SELECT role, COUNT(*) as count FROM users GROUP BY role`;
            usersResult = await database_1.default.query(usersQuery);
        }
        catch (err) {
            console.log('users tablosu hata:', err.message);
        }
        // Get total rooms
        try {
            const roomsQuery = 'SELECT COUNT(*) as count FROM rooms';
            roomsResult = await database_1.default.query(roomsQuery);
        }
        catch (err) {
            console.log('rooms tablosu hata:', err.message);
        }
        // Get active reservations
        try {
            const reservationsQuery = `
        SELECT status, COUNT(*) as count 
        FROM reservations 
        WHERE status IN ('confirmed', 'checked_in')
        GROUP BY status
      `;
            reservationsResult = await database_1.default.query(reservationsQuery);
        }
        catch (err) {
            console.log('reservations tablosu hata:', err.message);
        }
        // Get today's check-ins and check-outs
        try {
            const today = new Date().toISOString().split('T')[0];
            const todayQuery = `
        SELECT 
          COUNT(CASE WHEN check_in_date = $1 THEN 1 END) as check_ins,
          COUNT(CASE WHEN check_out_date = $1 THEN 1 END) as check_outs
        FROM reservations
      `;
            todayResult = await database_1.default.query(todayQuery, [today]);
        }
        catch (err) {
            console.log('reservations today hata:', err.message);
        }
        // Get pending requests
        try {
            const requestsQuery = `
        SELECT status, COUNT(*) as count 
        FROM service_requests 
        WHERE status = 'pending'
        GROUP BY status
      `;
            requestsResult = await database_1.default.query(requestsQuery);
        }
        catch (err) {
            console.log('service_requests tablosu hata:', err.message);
        }
        // Get fault requests
        try {
            const faultsQuery = `SELECT status, COUNT(*) as count FROM fault_requests GROUP BY status`;
            faultsResult = await database_1.default.query(faultsQuery);
        }
        catch (err) {
            console.log('fault_requests tablosu hata:', err.message);
        }
        // Get total revenue
        try {
            const revenueQuery = `
        SELECT 
          COALESCE(SUM(total_amount), 0) as total_revenue,
          COALESCE(SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END), 0) as paid_revenue,
          COALESCE(SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END), 0) as pending_revenue
        FROM invoices
      `;
            revenueResult = await database_1.default.query(revenueQuery);
        }
        catch (err) {
            console.log('invoices tablosu hata:', err.message);
        }
        res.json({
            users: usersResult.rows,
            totalRooms: parseInt(roomsResult.rows[0]?.count || '0'),
            reservations: reservationsResult.rows,
            today: todayResult.rows[0] || { check_ins: '0', check_outs: '0' },
            pendingRequests: parseInt(requestsResult.rows[0]?.count || '0'),
            faults: faultsResult.rows,
            revenue: revenueResult.rows[0] || { total_revenue: '0', paid_revenue: '0', pending_revenue: '0' },
        });
    }
    catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
};
exports.getStats = getStats;
// Get all database tables
const getTables = async (req, res) => {
    try {
        const query = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `;
        const result = await database_1.default.query(query);
        res.json({ data: result.rows.map(row => row.table_name) });
    }
    catch (error) {
        console.error('Get tables error:', error);
        res.status(500).json({ error: 'Failed to get tables' });
    }
};
exports.getTables = getTables;
// Get table schema
const getTableSchema = async (req, res) => {
    try {
        const { table } = req.params;
        // Validate table name to prevent SQL injection
        const validTable = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table);
        if (!validTable) {
            return res.status(400).json({ error: 'Invalid table name' });
        }
        const query = `
      SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' 
      AND table_name = $1
      ORDER BY ordinal_position
    `;
        const result = await database_1.default.query(query, [table]);
        const primaryKey = await getPrimaryKeyColumn(table);
        res.json({ data: result.rows, primaryKey });
    }
    catch (error) {
        console.error('Get table schema error:', error);
        res.status(500).json({ error: 'Failed to get table schema' });
    }
};
exports.getTableSchema = getTableSchema;
const parseFilterPayload = (rawFilters) => {
    if (!rawFilters) {
        return {};
    }
    if (typeof rawFilters === 'string') {
        try {
            const parsed = JSON.parse(rawFilters);
            return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
        }
        catch {
            return {};
        }
    }
    if (typeof rawFilters === 'object' && !Array.isArray(rawFilters)) {
        return rawFilters;
    }
    return {};
};
// Get table data with pagination, search and filters
const getTableData = async (req, res) => {
    try {
        const { table } = req.params;
        const { page = 1, limit = 50, orderBy = 'id', order = 'asc', search = '', filters, } = req.query;
        const validTable = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table);
        if (!validTable) {
            return res.status(400).json({ error: 'Invalid table name' });
        }
        const pageNumber = Math.max(1, parseInt(page, 10) || 1);
        const limitNumber = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
        const offset = (pageNumber - 1) * limitNumber;
        const orderDirection = order === 'desc' ? 'DESC' : 'ASC';
        const columnsResult = await database_1.default.query(`
        SELECT column_name, data_type
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = $1
        ORDER BY ordinal_position
      `, [table]);
        const availableColumns = columnsResult.rows.map((row) => row.column_name);
        if (availableColumns.length === 0) {
            return res.status(404).json({ error: 'Table not found' });
        }
        const validOrderBy = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(orderBy) &&
            availableColumns.includes(orderBy);
        const sortColumn = validOrderBy ? orderBy : await getPrimaryKeyColumn(table);
        const whereClauses = [];
        const values = [];
        let paramIndex = 1;
        const filterPayload = {
            ...parseFilterPayload(filters),
            ...Object.fromEntries(Object.entries(req.query)
                .filter(([key, value]) => key.startsWith('filter_') && value !== undefined && value !== '')
                .map(([key, value]) => [key.replace(/^filter_/, ''), value])),
        };
        Object.entries(filterPayload).forEach(([column, value]) => {
            if (value !== undefined &&
                value !== null &&
                value !== '' &&
                /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(column) &&
                availableColumns.includes(column)) {
                whereClauses.push(`CAST("${column}" AS text) ILIKE $${paramIndex}`);
                values.push(`%${String(value)}%`);
                paramIndex++;
            }
        });
        const normalizedSearch = String(search || '').trim();
        if (normalizedSearch) {
            const searchableColumns = availableColumns.filter((column) => column !== 'password_hash');
            if (searchableColumns.length > 0) {
                const searchConditions = searchableColumns.map((column) => `CAST("${column}" AS text) ILIKE $${paramIndex}`);
                whereClauses.push(`(${searchConditions.join(' OR ')})`);
                values.push(`%${normalizedSearch}%`);
                paramIndex++;
            }
        }
        const whereSql = whereClauses.length > 0 ? ` WHERE ${whereClauses.join(' AND ')}` : '';
        const countQuery = `SELECT COUNT(*) FROM "${table}"${whereSql}`;
        const countResult = await database_1.default.query(countQuery, values);
        const totalCount = parseInt(countResult.rows[0]?.count || '0', 10);
        const dataQuery = `
      SELECT * FROM "${table}"
      ${whereSql}
      ORDER BY "${sortColumn}" ${orderDirection}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
        const dataResult = await database_1.default.query(dataQuery, [...values, limitNumber, offset]);
        res.json({
            data: dataResult.rows,
            pagination: {
                page: pageNumber,
                limit: limitNumber,
                totalCount,
                totalPages: Math.ceil(totalCount / limitNumber),
            },
            meta: {
                search: normalizedSearch,
                filters: filterPayload,
                orderBy: sortColumn,
                order: orderDirection.toLowerCase(),
            },
        });
    }
    catch (error) {
        console.error('Get table data error:', error);
        res.status(500).json({ error: 'Failed to get table data' });
    }
};
exports.getTableData = getTableData;
// Create record
const createRecord = async (req, res) => {
    try {
        const { table } = req.params;
        const row = req.body;
        const validTable = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table);
        if (!validTable) {
            return res.status(400).json({ error: 'Invalid table name' });
        }
        const fields = [];
        const values = [];
        const placeholders = [];
        let paramIndex = 1;
        for (const [key, value] of Object.entries(row)) {
            if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
                fields.push(`"${key}"`);
                values.push(value);
                placeholders.push(`$${paramIndex}`);
                paramIndex++;
            }
        }
        if (fields.length === 0) {
            return res.status(400).json({ error: 'No valid fields to insert' });
        }
        const query = `
      INSERT INTO "${table}" (${fields.join(', ')})
      VALUES (${placeholders.join(', ')})
      RETURNING *
    `;
        const result = await database_1.default.query(query, values);
        res.status(201).json({ data: result.rows[0] });
    }
    catch (error) {
        console.error('Create record error:', error);
        res.status(500).json({ error: 'Failed to create record' });
    }
};
exports.createRecord = createRecord;
const getPrimaryKeyColumn = async (table) => {
    const pkQuery = `
    SELECT a.attname as column_name
    FROM pg_index i
    JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
    WHERE i.indrelid = $1::regclass
      AND i.indisprimary
  `;
    const pkResult = await database_1.default.query(pkQuery, [table]);
    if (pkResult.rows.length > 0) {
        return pkResult.rows[0].column_name;
    }
    const fallbackQuery = `
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = $1
    ORDER BY ordinal_position
    LIMIT 1
  `;
    const fallbackResult = await database_1.default.query(fallbackQuery, [table]);
    return fallbackResult.rows[0]?.column_name || 'id';
};
const hasUpdatedAtColumn = async (table) => {
    const query = `
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = $1
      AND column_name = 'updated_at'
    LIMIT 1
  `;
    const result = await database_1.default.query(query, [table]);
    return result.rows.length > 0;
};
// Update record
const updateRecord = async (req, res) => {
    try {
        const { table, id } = req.params;
        const updates = req.body;
        const validTable = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table);
        if (!validTable) {
            return res.status(400).json({ error: 'Invalid table name' });
        }
        const pkColumn = await getPrimaryKeyColumn(table);
        const fields = [];
        const values = [];
        let paramIndex = 1;
        for (const [key, value] of Object.entries(updates)) {
            if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
                fields.push(`"${key}" = $${paramIndex}`);
                values.push(value);
                paramIndex++;
            }
        }
        if (fields.length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' });
        }
        const hasUpdatedAt = await hasUpdatedAtColumn(table);
        values.push(id);
        const updateFields = hasUpdatedAt
            ? `${fields.join(', ')}, updated_at = NOW()`
            : fields.join(', ');
        const query = `
      UPDATE "${table}"
      SET ${updateFields}
      WHERE "${pkColumn}" = $${paramIndex}
      RETURNING *
    `;
        const result = await database_1.default.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Record not found' });
        }
        res.json({ data: result.rows[0] });
    }
    catch (error) {
        console.error('Update record error:', error);
        res.status(500).json({ error: 'Failed to update record' });
    }
};
exports.updateRecord = updateRecord;
// Delete record
const deleteRecord = async (req, res) => {
    try {
        const { table, id } = req.params;
        const validTable = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table);
        if (!validTable) {
            return res.status(400).json({ error: 'Invalid table name' });
        }
        const pkColumn = await getPrimaryKeyColumn(table);
        const query = `DELETE FROM "${table}" WHERE "${pkColumn}" = $1 RETURNING *`;
        const result = await database_1.default.query(query, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Record not found' });
        }
        res.json({ message: 'Record deleted successfully' });
    }
    catch (error) {
        console.error('Delete record error:', error);
        res.status(500).json({ error: 'Failed to delete record' });
    }
};
exports.deleteRecord = deleteRecord;
// Execute raw query (admin only - dangerous!)
const executeQuery = async (req, res) => {
    try {
        const { query, params = [] } = req.body;
        // Only allow SELECT queries for safety
        const trimmedQuery = query.trim().toUpperCase();
        if (!trimmedQuery.startsWith('SELECT')) {
            return res.status(403).json({ error: 'Only SELECT queries are allowed' });
        }
        // Execute query
        const result = await database_1.default.query(query, params);
        res.json({ data: result.rows });
    }
    catch (error) {
        console.error('Execute query error:', error);
        res.status(500).json({ error: 'Query execution failed' });
    }
};
exports.executeQuery = executeQuery;
// Get recent activities
const getRecentActivities = async (req, res) => {
    try {
        const { limit = 20 } = req.query;
        const activities = [];
        // Get recent service requests (with error handling)
        try {
            const requestsQuery = `
        SELECT 
          'service_request' as type,
          id,
          room_code,
          status,
          created_at,
          NULL as guest_name
        FROM service_requests
        ORDER BY created_at DESC
        LIMIT $1
      `;
            const result = await database_1.default.query(requestsQuery, [limit]);
            activities.push(...result.rows);
        }
        catch (err) {
            console.log('service_requests tablosu bulunamadı veya hata:', err.message);
        }
        // Get recent reservations (with error handling)
        try {
            const reservationsQuery = `
        SELECT 
          'reservation' as type,
          r.id,
          r.room_code,
          r.status,
          r.created_at,
          u.first_name || ' ' || u.last_name as guest_name
        FROM reservations r
        LEFT JOIN users u ON r.user_id = u.id
        ORDER BY r.created_at DESC
        LIMIT $1
      `;
            const result = await database_1.default.query(reservationsQuery, [limit]);
            activities.push(...result.rows);
        }
        catch (err) {
            console.log('reservations tablosu hata:', err.message);
        }
        // Get recent fault requests (with error handling)
        try {
            const faultsQuery = `
        SELECT 
          'fault_request' as type,
          id,
          room_id as room_code,
          status,
          created_at,
          NULL as guest_name
        FROM fault_requests
        ORDER BY created_at DESC
        LIMIT $1
      `;
            const result = await database_1.default.query(faultsQuery, [limit]);
            activities.push(...result.rows);
        }
        catch (err) {
            console.log('fault_requests tablosu hata:', err.message);
        }
        // Sort by created_at and limit
        const sortedActivities = activities
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .slice(0, parseInt(limit));
        res.json({ data: sortedActivities });
    }
    catch (error) {
        console.error('Get recent activities error:', error);
        res.status(500).json({ error: 'Failed to get recent activities' });
    }
};
exports.getRecentActivities = getRecentActivities;
//# sourceMappingURL=admin.js.map