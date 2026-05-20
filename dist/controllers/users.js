"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStaffTracking = exports.getStaffUsers = exports.changePassword = exports.deleteUser = exports.updateUser = exports.createUser = exports.getUserById = exports.getUsers = void 0;
const db_1 = require("../config/db");
const uuid_1 = require("uuid");
const bcrypt_1 = __importDefault(require("bcrypt"));
const getUsers = async (req, res) => {
    try {
        const { role, is_active, search } = req.query;
        let query = `
      SELECT id, email, first_name, last_name, role, department, room_code, is_active, created_at, updated_at
      FROM users
      WHERE 1=1
    `;
        let params = [];
        let paramIndex = 1;
        if (role) {
            query += ` AND role = $${paramIndex}`;
            params.push(role);
            paramIndex++;
        }
        if (is_active !== undefined) {
            query += ` AND is_active = $${paramIndex}`;
            params.push(is_active === 'true');
            paramIndex++;
        }
        if (search) {
            query += ` AND (first_name ILIKE $${paramIndex} OR last_name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
            params.push(`%${search}%`);
            paramIndex++;
        }
        query += ' ORDER BY created_at DESC';
        const result = await db_1.pool.query(query, params);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to get users' });
    }
};
exports.getUsers = getUsers;
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query('SELECT id, email, first_name, last_name, role, department, room_code, is_active, created_at, updated_at FROM users WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Get user by id error:', error);
        res.status(500).json({ error: 'Failed to get user' });
    }
};
exports.getUserById = getUserById;
const createUser = async (req, res) => {
    try {
        const { email, password, first_name, last_name, role, department, room_code } = req.body;
        if (!email || !password || !first_name || !last_name || !role) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        // Check if email exists
        const existingUser = await db_1.pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ error: 'Email already exists' });
        }
        const id = (0, uuid_1.v4)();
        const password_hash = await bcrypt_1.default.hash(password, 10);
        const result = await db_1.pool.query(`INSERT INTO users (id, email, password_hash, first_name, last_name, role, department, room_code, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
       RETURNING id, email, first_name, last_name, role, department, room_code, is_active, created_at`, [id, email, password_hash, first_name, last_name, role, department || null, room_code || null]);
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
};
exports.createUser = createUser;
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const allowedFields = ['email', 'first_name', 'last_name', 'role', 'department', 'room_code', 'is_active'];
        const setClauses = [];
        const values = [];
        let paramIndex = 1;
        // Handle password separately – hash it
        if (updates.password) {
            const password_hash = await bcrypt_1.default.hash(updates.password, 10);
            setClauses.push(`password_hash = $${paramIndex}`);
            values.push(password_hash);
            paramIndex++;
        }
        for (const [key, value] of Object.entries(updates)) {
            if (allowedFields.includes(key) && value !== undefined) {
                setClauses.push(`${key} = $${paramIndex}`);
                values.push(value);
                paramIndex++;
            }
        }
        if (setClauses.length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' });
        }
        values.push(id);
        const query = `UPDATE users SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP 
                   WHERE id = $${paramIndex} 
                   RETURNING id, email, first_name, last_name, role, department, room_code, is_active, updated_at`;
        const result = await db_1.pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
};
exports.updateUser = updateUser;
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ message: 'User deleted successfully' });
    }
    catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
};
exports.deleteUser = deleteUser;
const changePassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { currentPassword, newPassword } = req.body;
        // Get user
        const userResult = await db_1.pool.query('SELECT password_hash FROM users WHERE id = $1', [id]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        // Verify current password
        const isValid = await bcrypt_1.default.compare(currentPassword, userResult.rows[0].password_hash);
        if (!isValid) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }
        // Hash new password
        const newPasswordHash = await bcrypt_1.default.hash(newPassword, 10);
        await db_1.pool.query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [newPasswordHash, id]);
        res.json({ message: 'Password changed successfully' });
    }
    catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
};
exports.changePassword = changePassword;
const getStaffUsers = async (req, res) => {
    try {
        const result = await db_1.pool.query(`SELECT id, email, first_name, last_name, role, department, is_active, created_at
       FROM users
       WHERE role IN ('admin', 'staff')
       ORDER BY role, first_name`);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get staff users error:', error);
        res.status(500).json({ error: 'Failed to get staff users' });
    }
};
exports.getStaffUsers = getStaffUsers;
const getStaffTracking = async (req, res) => {
    try {
        // Get all staff
        const staffResult = await db_1.pool.query(`SELECT id, email, first_name, last_name, role, department, is_active
       FROM users
       WHERE role IN ('admin', 'staff')
       ORDER BY role, first_name`);
        const staff = staffResult.rows;
        // Aggregate fault categories per staff
        const faultCatsResult = await db_1.pool.query(`SELECT fr.assigned_to, fr.category, COUNT(*)::int as count
       FROM fault_requests fr
       WHERE fr.assigned_to IS NOT NULL AND fr.category IS NOT NULL
       GROUP BY fr.assigned_to, fr.category
       ORDER BY fr.assigned_to, fr.category`);
        // Aggregate housekeeping task types per staff
        const hkTypesResult = await db_1.pool.query(`SELECT ht.assigned_to, ht.task_type, COUNT(*)::int as count
       FROM housekeeping_tasks ht
       WHERE ht.assigned_to IS NOT NULL
       GROUP BY ht.assigned_to, ht.task_type
       ORDER BY ht.assigned_to, ht.task_type`);
        // Fault counts per staff
        const faultCountsResult = await db_1.pool.query(`SELECT fr.assigned_to,
              COUNT(*)::int as total_faults,
              COUNT(CASE WHEN fr.status = 'Çözüldü' THEN 1 END)::int as resolved_faults
       FROM fault_requests fr
       WHERE fr.assigned_to IS NOT NULL
       GROUP BY fr.assigned_to`);
        // Housekeeping counts per staff
        const hkCountsResult = await db_1.pool.query(`SELECT ht.assigned_to,
              COUNT(*)::int as total_tasks,
              COUNT(CASE WHEN ht.status = 'completed' THEN 1 END)::int as completed_tasks
       FROM housekeeping_tasks ht
       WHERE ht.assigned_to IS NOT NULL
       GROUP BY ht.assigned_to`);
        // Build lookup maps
        const faultCatsMap = {};
        for (const row of faultCatsResult.rows) {
            if (!faultCatsMap[row.assigned_to])
                faultCatsMap[row.assigned_to] = [];
            faultCatsMap[row.assigned_to].push({ category: row.category, count: row.count });
        }
        const hkTypesMap = {};
        for (const row of hkTypesResult.rows) {
            if (!hkTypesMap[row.assigned_to])
                hkTypesMap[row.assigned_to] = [];
            hkTypesMap[row.assigned_to].push({ task_type: row.task_type, count: row.count });
        }
        const faultCountsMap = {};
        for (const row of faultCountsResult.rows) {
            faultCountsMap[row.assigned_to] = { total_faults: row.total_faults, resolved_faults: row.resolved_faults };
        }
        const hkCountsMap = {};
        for (const row of hkCountsResult.rows) {
            hkCountsMap[row.assigned_to] = { total_tasks: row.total_tasks, completed_tasks: row.completed_tasks };
        }
        // Merge into staff list
        const result = staff.map(s => ({
            ...s,
            faultCategories: faultCatsMap[s.id] || [],
            housekeepingTaskTypes: hkTypesMap[s.id] || [],
            faultCounts: faultCountsMap[s.id] || { total_faults: 0, resolved_faults: 0 },
            housekeepingCounts: hkCountsMap[s.id] || { total_tasks: 0, completed_tasks: 0 },
        }));
        res.json(result);
    }
    catch (error) {
        console.error('Get staff tracking error:', error);
        res.status(500).json({ error: 'Failed to get staff tracking data' });
    }
};
exports.getStaffTracking = getStaffTracking;
//# sourceMappingURL=users.js.map