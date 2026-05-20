"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStaffActivityReport = exports.getRestaurantReport = exports.getActivityLog = exports.getFinancialSummary = exports.getGuestReport = exports.getHousekeepingReport = exports.getOccupancyReport = exports.getRevenueReport = exports.getDashboardStats = void 0;
const db_1 = require("../config/db");
const getDashboardStats = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
        // Revenue stats
        const revenueResult = await db_1.pool.query(`
      SELECT 
        COALESCE(SUM(CASE WHEN created_at >= $1 THEN total_amount ELSE 0 END), 0) as monthly_revenue,
        COALESCE(SUM(CASE WHEN DATE(created_at) = $2 THEN total_amount ELSE 0 END), 0) as daily_revenue,
        COALESCE(SUM(total_amount), 0) as total_revenue
      FROM invoices
      WHERE status = 'paid'
    `, [startOfMonth, today]);
        // Occupancy stats
        const occupancyResult = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_rooms,
        COUNT(CASE WHEN status = 'occupied' THEN 1 END) as occupied_rooms,
        COUNT(CASE WHEN status = 'available' THEN 1 END) as available_rooms,
        COUNT(CASE WHEN status = 'maintenance' THEN 1 END) as maintenance_rooms,
        ROUND(COUNT(CASE WHEN status = 'occupied' THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as occupancy_rate
      FROM rooms
    `);
        // Housekeeping stats
        const housekeepingResult = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_tasks,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_tasks,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_tasks,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_tasks,
        COUNT(CASE WHEN scheduled_date = $1 THEN 1 END) as today_tasks
      FROM housekeeping_tasks
    `, [today]);
        // Service requests stats
        const serviceResult = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_requests,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_requests,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_requests,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_requests
      FROM service_requests
    `);
        // Fault requests stats
        const faultResult = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_faults,
        COUNT(CASE WHEN status = 'Bekliyor' THEN 1 END) as pending_faults,
        COUNT(CASE WHEN status = 'İşlemde' THEN 1 END) as in_progress_faults,
        COUNT(CASE WHEN status = 'Çözüldü' THEN 1 END) as resolved_faults
      FROM fault_requests
    `);
        // Invoice stats by status
        const invoiceStatusResult = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_invoices,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_invoices,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_invoices,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_invoices
      FROM invoices
    `);
        res.json({
            revenue: revenueResult.rows[0],
            occupancy: occupancyResult.rows[0],
            housekeeping: housekeepingResult.rows[0],
            serviceRequests: serviceResult.rows[0],
            faults: faultResult.rows[0],
            invoices: invoiceStatusResult.rows[0],
        });
    }
    catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ error: 'Failed to get dashboard stats' });
    }
};
exports.getDashboardStats = getDashboardStats;
const getRevenueReport = async (req, res) => {
    try {
        const { period = 'monthly', start_date, end_date } = req.query;
        let dateFormat;
        let groupBy;
        if (period === 'daily') {
            dateFormat = 'YYYY-MM-DD';
            groupBy = 'DATE(created_at)';
        }
        else if (period === 'weekly') {
            dateFormat = 'YYYY-MM-DD';
            groupBy = 'DATE_TRUNC(' + "'week'" + ', created_at)';
        }
        else {
            dateFormat = 'YYYY-MM';
            groupBy = 'DATE_TRUNC(' + "'month'" + ', created_at)';
        }
        const query = `
      SELECT 
        TO_CHAR(${groupBy}, '${dateFormat}') as period,
        COUNT(*) as invoice_count,
        SUM(amount) as total_amount,
        SUM(tax_amount) as total_tax,
        SUM(total_amount) as total_with_tax,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_count,
        SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid_amount
      FROM invoices
      WHERE ($1::date IS NULL OR created_at >= $1)
        AND ($2::date IS NULL OR created_at <= $2)
      GROUP BY ${groupBy}
      ORDER BY ${groupBy} DESC
    `;
        const result = await db_1.pool.query(query, [start_date || null, end_date || null]);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get revenue report error:', error);
        res.status(500).json({ error: 'Failed to get revenue report' });
    }
};
exports.getRevenueReport = getRevenueReport;
const getOccupancyReport = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        // Daily occupancy for the last 30 days
        const result = await db_1.pool.query(`
      WITH date_range AS (
        SELECT generate_series(
          COALESCE($1::date, CURRENT_DATE - INTERVAL '30 days'),
          COALESCE($2::date, CURRENT_DATE),
          '1 day'::interval
        )::date as date
      )
      SELECT 
        dr.date,
        COUNT(CASE WHEN r.status = 'occupied' AND 
          (r.checkin_date IS NULL OR r.checkin_date <= dr.date) AND 
          (r.checkout_date IS NULL OR r.checkout_date > dr.date) 
          THEN 1 END) as occupied_count,
        COUNT(*) as total_rooms,
        ROUND(
          COUNT(CASE WHEN r.status = 'occupied' AND 
            (r.checkin_date IS NULL OR r.checkin_date <= dr.date) AND 
            (r.checkout_date IS NULL OR r.checkout_date > dr.date) 
            THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2
        ) as occupancy_percentage
      FROM date_range dr
      CROSS JOIN rooms r
      GROUP BY dr.date
      ORDER BY dr.date DESC
    `, [start_date || null, end_date || null]);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get occupancy report error:', error);
        res.status(500).json({ error: 'Failed to get occupancy report' });
    }
};
exports.getOccupancyReport = getOccupancyReport;
const getHousekeepingReport = async (req, res) => {
    try {
        const { start_date, end_date, assigned_to } = req.query;
        let query = `
      SELECT 
        ht.scheduled_date,
        COUNT(*) as total_tasks,
        COUNT(CASE WHEN ht.status = 'completed' THEN 1 END) as completed,
        COUNT(CASE WHEN ht.status = 'pending' THEN 1 END) as pending,
        COUNT(CASE WHEN ht.status = 'in_progress' THEN 1 END) as in_progress,
        ht.task_type,
        u.first_name || ' ' || u.last_name as assigned_staff
      FROM housekeeping_tasks ht
      LEFT JOIN users u ON ht.assigned_to = u.id
      WHERE ($1::date IS NULL OR ht.scheduled_date >= $1)
        AND ($2::date IS NULL OR ht.scheduled_date <= $2)
        AND ($3::uuid IS NULL OR ht.assigned_to = $3)
      GROUP BY ht.scheduled_date, ht.task_type, u.first_name, u.last_name
      ORDER BY ht.scheduled_date DESC
    `;
        const result = await db_1.pool.query(query, [start_date || null, end_date || null, assigned_to || null]);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get housekeeping report error:', error);
        res.status(500).json({ error: 'Failed to get housekeeping report' });
    }
};
exports.getHousekeepingReport = getHousekeepingReport;
const getGuestReport = async (req, res) => {
    try {
        // Guest statistics
        const statsResult = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_guests,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_guests_30d,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as new_guests_7d,
        role,
        COUNT(*) as count_by_role
      FROM users
      GROUP BY role
    `);
        // Top guests by revenue
        const topGuestsResult = await db_1.pool.query(`
      SELECT 
        u.id,
        u.first_name || ' ' || u.last_name as name,
        u.email,
        COUNT(i.id) as total_stays,
        SUM(i.total_amount) as total_revenue,
        MAX(i.created_at) as last_stay
      FROM users u
      LEFT JOIN invoices i ON u.id = (
        SELECT user_id FROM service_requests 
        WHERE room_code = (SELECT room_number FROM rooms WHERE id = i.room_id)
        LIMIT 1
      )
      WHERE u.role = 'guest'
      GROUP BY u.id, u.first_name, u.last_name, u.email
      ORDER BY total_revenue DESC NULLS LAST
      LIMIT 10
    `);
        res.json({
            statistics: statsResult.rows,
            topGuests: topGuestsResult.rows,
        });
    }
    catch (error) {
        console.error('Get guest report error:', error);
        res.status(500).json({ error: 'Failed to get guest report' });
    }
};
exports.getGuestReport = getGuestReport;
const getFinancialSummary = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            .toISOString()
            .split('T')[0];
        const result = await db_1.pool.query(`
      SELECT 
        COALESCE(SUM(CASE WHEN status = 'paid' AND created_at::date = $1::date THEN total_amount ELSE 0 END), 0) AS today_revenue,
        COALESCE(SUM(CASE WHEN status = 'paid' AND created_at >= $2::date THEN total_amount ELSE 0 END), 0) AS month_revenue,
        COALESCE(SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END), 0) AS outstanding_payments
      FROM invoices
    `, [today, startOfMonth]);
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Get financial summary error:', error);
        res.status(500).json({ error: 'Failed to get financial summary' });
    }
};
exports.getFinancialSummary = getFinancialSummary;
const getActivityLog = async (req, res) => {
    try {
        const limit = Math.min(parseInt(String(req.query.limit || '50'), 10) || 50, 200);
        const items = [];
        const pushRows = async (query, params) => {
            try {
                const r = await db_1.pool.query(query, params);
                items.push(...r.rows);
            }
            catch {
                /* table may be missing in some envs */
            }
        };
        await pushRows(`
      SELECT 'reservation' AS source, r.id::text, r.status, r.created_at,
        ('Rezervasyon ' || r.room_code) AS summary
      FROM reservations r
      ORDER BY r.created_at DESC
      LIMIT $1
    `, [limit]);
        await pushRows(`
      SELECT 'fault' AS source, id::text, status, created_at,
        ('Arıza oda ' || room_id) AS summary
      FROM fault_requests
      ORDER BY created_at DESC
      LIMIT $1
    `, [limit]);
        await pushRows(`
      SELECT 'service' AS source, id::text, status, created_at,
        ('Servis ' || room_code) AS summary
      FROM service_requests
      ORDER BY created_at DESC
      LIMIT $1
    `, [limit]);
        await pushRows(`
      SELECT 'housekeeping' AS source, id::text, status, created_at,
        ('Temizlik görevi') AS summary
      FROM housekeeping_tasks
      ORDER BY created_at DESC
      LIMIT $1
    `, [limit]);
        items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        res.json({ data: items.slice(0, limit) });
    }
    catch (error) {
        console.error('Get activity log error:', error);
        res.status(500).json({ error: 'Failed to get activity log' });
    }
};
exports.getActivityLog = getActivityLog;
const getRestaurantReport = async (_req, res) => {
    try {
        const ordersCount = await db_1.pool.query(`
      SELECT COUNT(*)::int AS order_count,
        COALESCE(SUM(total_amount), 0)::float AS order_revenue
      FROM orders
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
    `);
        let popularItems = [];
        try {
            const pop = await db_1.pool.query(`
        SELECT mi.name, SUM(oi.quantity)::int AS qty,
          SUM(oi.quantity * oi.price)::float AS revenue
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.created_at >= CURRENT_DATE - INTERVAL '30 days'
        GROUP BY mi.id, mi.name
        ORDER BY qty DESC
        LIMIT 10
      `);
            popularItems = pop.rows;
        }
        catch {
            popularItems = [];
        }
        res.json({
            last30Days: ordersCount.rows[0],
            popularItems,
        });
    }
    catch (error) {
        console.error('Get restaurant report error:', error);
        res.status(500).json({ error: 'Failed to get restaurant report' });
    }
};
exports.getRestaurantReport = getRestaurantReport;
const getStaffActivityReport = async (req, res) => {
    try {
        const { staff_id, date_from, date_to, type } = req.query;
        const items = [];
        const pushQuery = async (query, params) => {
            try {
                const r = await db_1.pool.query(query, params);
                items.push(...r.rows);
            }
            catch (e) {
                console.error('Staff activity sub-query error:', e);
            }
        };
        if (!type || type === 'all' || type === 'fault') {
            await pushQuery(`SELECT
          fr.id::text as activity_id, fr.assigned_to as staff_id,
          u.first_name || ' ' || u.last_name as staff_name,
          'fault' as activity_type, fr.category,
          fr.status as task_status, fr.created_at as started_at,
          fr.updated_at as ended_at, fr.description
         FROM fault_requests fr
         LEFT JOIN users u ON fr.assigned_to = u.id
         WHERE fr.assigned_to IS NOT NULL
           AND ($1::uuid IS NULL OR fr.assigned_to = $1)
           AND ($2::date IS NULL OR fr.created_at >= $2)
           AND ($3::date IS NULL OR fr.created_at <= $3)`, [staff_id || null, date_from || null, date_to || null]);
        }
        if (!type || type === 'all' || type === 'housekeeping') {
            await pushQuery(`SELECT
          ht.id::text as activity_id, ht.assigned_to as staff_id,
          u.first_name || ' ' || u.last_name as staff_name,
          'housekeeping' as activity_type, ht.task_type as category,
          ht.status as task_status, ht.created_at as started_at,
          ht.completed_at as ended_at, ht.notes as description
         FROM housekeeping_tasks ht
         LEFT JOIN users u ON ht.assigned_to = u.id
         WHERE ht.assigned_to IS NOT NULL
           AND ($1::uuid IS NULL OR ht.assigned_to = $1)
           AND ($2::date IS NULL OR ht.created_at >= $2)
           AND ($3::date IS NULL OR ht.created_at <= $3)`, [staff_id || null, date_from || null, date_to || null]);
        }
        items.sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());
        res.json(items);
    }
    catch (error) {
        console.error('Get staff activity report error:', error);
        res.status(500).json({ error: 'Failed to get staff activity report' });
    }
};
exports.getStaffActivityReport = getStaffActivityReport;
//# sourceMappingURL=reports.js.map