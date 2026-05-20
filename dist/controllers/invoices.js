"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInvoiceStats = exports.deleteInvoice = exports.updateInvoice = exports.createInvoice = exports.getInvoices = void 0;
const db_1 = require("../config/db");
const uuid_1 = require("uuid");
const getInvoices = async (req, res) => {
    try {
        const { status, room_id, start_date, end_date } = req.query;
        let query = `
      SELECT i.*, r.room_number
      FROM invoices i
      LEFT JOIN rooms r ON i.room_id = r.id
      WHERE 1=1
    `;
        let params = [];
        let paramIndex = 1;
        if (status) {
            query += ` AND i.status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }
        if (room_id) {
            query += ` AND i.room_id = $${paramIndex}`;
            params.push(room_id);
            paramIndex++;
        }
        if (start_date) {
            query += ` AND i.created_at >= $${paramIndex}`;
            params.push(start_date);
            paramIndex++;
        }
        if (end_date) {
            query += ` AND i.created_at <= $${paramIndex}`;
            params.push(end_date);
            paramIndex++;
        }
        query += ' ORDER BY i.created_at DESC';
        const result = await db_1.pool.query(query, params);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get invoices error:', error);
        res.status(500).json({ error: 'Failed to get invoices' });
    }
};
exports.getInvoices = getInvoices;
const createInvoice = async (req, res) => {
    try {
        const { room_id, guest_name, amount, tax_amount, description, } = req.body;
        if (!room_id || !guest_name || !amount) {
            return res.status(400).json({ error: 'Room ID, guest name and amount are required' });
        }
        const id = (0, uuid_1.v4)();
        const invoiceNumber = `INV-${Date.now()}`;
        const totalAmount = parseFloat(amount) + parseFloat(tax_amount || 0);
        const result = await db_1.pool.query(`INSERT INTO invoices (id, room_id, guest_name, invoice_number, amount, tax_amount, total_amount, description, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
       RETURNING *`, [id, room_id, guest_name, invoiceNumber, amount, tax_amount || 0, totalAmount, description || null]);
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        console.error('Create invoice error:', error);
        res.status(500).json({ error: 'Failed to create invoice' });
    }
};
exports.createInvoice = createInvoice;
const updateInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const allowedFields = ['guest_name', 'amount', 'tax_amount', 'description', 'status', 'payment_method'];
        const setClauses = [];
        const values = [];
        let paramIndex = 1;
        for (const [key, value] of Object.entries(updates)) {
            if (allowedFields.includes(key) && value !== undefined) {
                if (key === 'amount' || key === 'tax_amount') {
                    setClauses.push(`${key} = $${paramIndex}`);
                }
                else {
                    setClauses.push(`${key} = $${paramIndex}`);
                }
                values.push(value);
                paramIndex++;
            }
        }
        if (updates.amount !== undefined || updates.tax_amount !== undefined) {
            const currentResult = await db_1.pool.query('SELECT amount, tax_amount FROM invoices WHERE id = $1', [id]);
            if (currentResult.rows.length > 0) {
                const newAmount = updates.amount !== undefined ? parseFloat(updates.amount) : parseFloat(currentResult.rows[0].amount);
                const newTax = updates.tax_amount !== undefined ? parseFloat(updates.tax_amount) : parseFloat(currentResult.rows[0].tax_amount);
                setClauses.push(`total_amount = $${paramIndex}`);
                values.push(newAmount + newTax);
                paramIndex++;
            }
        }
        if (setClauses.length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' });
        }
        values.push(id);
        const query = `UPDATE invoices SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;
        const result = await db_1.pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Invoice not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Update invoice error:', error);
        res.status(500).json({ error: 'Failed to update invoice' });
    }
};
exports.updateInvoice = updateInvoice;
const deleteInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query('DELETE FROM invoices WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Invoice not found' });
        }
        res.json({ message: 'Invoice deleted successfully' });
    }
    catch (error) {
        console.error('Delete invoice error:', error);
        res.status(500).json({ error: 'Failed to delete invoice' });
    }
};
exports.deleteInvoice = deleteInvoice;
const getInvoiceStats = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
        const result = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_invoices,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_invoices,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_invoices,
        COALESCE(SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN created_at >= $1 THEN total_amount ELSE 0 END), 0) as monthly_revenue,
        COALESCE(SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END), 0) as pending_amount
      FROM invoices
    `, [startOfMonth]);
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Get invoice stats error:', error);
        res.status(500).json({ error: 'Failed to get invoice stats' });
    }
};
exports.getInvoiceStats = getInvoiceStats;
//# sourceMappingURL=invoices.js.map