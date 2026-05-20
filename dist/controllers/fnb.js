"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.assignOrder = exports.updateOrderStatus = exports.createOrder = exports.getOrderById = exports.getOrders = void 0;
const database_1 = __importDefault(require("../config/database"));
const notifications_1 = require("./notifications");
const getOrders = async (req, res) => {
    try {
        const { status } = req.query;
        let query = `
      SELECT ro.*, u.first_name || ' ' || u.last_name AS assigned_name, cu.first_name || ' ' || cu.last_name AS completed_staff_name
      FROM room_service_orders ro
      LEFT JOIN users u ON ro.assigned_to = u.id
      LEFT JOIN users cu ON ro.completed_by = cu.id
    `;
        const params = [];
        if (status) {
            query += ` WHERE ro.status = $1`;
            params.push(status);
        }
        query += ` ORDER BY ro.created_at DESC`;
        const result = await database_1.default.query(query, params);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get F&B orders error:', error);
        res.status(500).json({ error: 'Failed to get orders' });
    }
};
exports.getOrders = getOrders;
const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await database_1.default.query(`SELECT ro.*, u.first_name || ' ' || u.last_name AS assigned_name, cu.first_name || ' ' || cu.last_name AS completed_staff_name
       FROM room_service_orders ro
       LEFT JOIN users u ON ro.assigned_to = u.id
       LEFT JOIN users cu ON ro.completed_by = cu.id
       WHERE ro.id = $1`, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Get order by id error:', error);
        res.status(500).json({ error: 'Failed to get order' });
    }
};
exports.getOrderById = getOrderById;
const createOrder = async (req, res) => {
    try {
        const { room_code, items, notes } = req.body;
        if (!room_code || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'room_code and items are required' });
        }
        const result = await database_1.default.query(`INSERT INTO room_service_orders (room_code, items, notes, status)
       VALUES ($1, $2, $3, 'pending') RETURNING *`, [room_code, JSON.stringify(items), notes || null]);
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
};
exports.createOrder = createOrder;
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const validStatuses = ['pending', 'preparing', 'ready', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: `Invalid status. Valid: ${validStatuses.join(', ')}` });
        }
        const completedBy = status === 'delivered' ? req.userId || null : null;
        const result = await database_1.default.query(`UPDATE room_service_orders SET status = $1, updated_at = CURRENT_TIMESTAMP${completedBy !== null ? ', completed_by = $3' : ''} WHERE id = $2 RETURNING *`, completedBy !== null ? [status, id, completedBy] : [status, id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        // Create guest notification when F&B order is delivered
        if (status === 'delivered') {
            try {
                const order = result.rows[0];
                const itemCount = (order.items || []).length;
                // Get assigned staff name if any
                let assignedName = '';
                if (order.assigned_to) {
                    const userRes = await database_1.default.query(`SELECT first_name || ' ' || last_name AS name FROM users WHERE id = $1`, [order.assigned_to]);
                    if (userRes.rows.length > 0)
                        assignedName = userRes.rows[0].name;
                }
                await (0, notifications_1.createGuestNotification)(order.room_code, 'order_delivered', 'Sipariş Teslim Edildi', `${itemCount} ürünlü F&B siparişiniz odanıza teslim edildi.`, 'fnb_order', id, order.assigned_to, assignedName);
            }
            catch (notifErr) {
                console.error('Failed to create guest notification:', notifErr);
            }
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ error: 'Failed to update order status' });
    }
};
exports.updateOrderStatus = updateOrderStatus;
const assignOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { assigned_to } = req.body;
        if (!assigned_to) {
            return res.status(400).json({ error: 'assigned_to is required' });
        }
        const result = await database_1.default.query(`UPDATE room_service_orders SET assigned_to = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`, [assigned_to, id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Assign order error:', error);
        res.status(500).json({ error: 'Failed to assign order' });
    }
};
exports.assignOrder = assignOrder;
//# sourceMappingURL=fnb.js.map