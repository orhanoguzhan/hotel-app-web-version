"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHousekeepingLogs = exports.getHousekeepingStats = exports.deleteHousekeepingTask = exports.updateHousekeepingTask = exports.createHousekeepingTask = exports.getHousekeepingTasks = void 0;
const db_1 = require("../config/db");
const uuid_1 = require("uuid");
const getHousekeepingTasks = async (req, res) => {
    try {
        const { status, room_id, date, assigned_to } = req.query;
        let query = `
      SELECT ht.*, r.room_number, u.first_name || ' ' || u.last_name as assigned_staff_name, cu.first_name || ' ' || cu.last_name as completed_staff_name
      FROM housekeeping_tasks ht
      LEFT JOIN rooms r ON ht.room_id = r.id
      LEFT JOIN users u ON ht.assigned_to = u.id
      LEFT JOIN users cu ON ht.completed_by = cu.id
      WHERE 1=1
    `;
        let params = [];
        let paramIndex = 1;
        if (status) {
            query += ` AND ht.status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }
        if (room_id) {
            query += ` AND ht.room_id = $${paramIndex}`;
            params.push(room_id);
            paramIndex++;
        }
        if (date) {
            query += ` AND ht.scheduled_date = $${paramIndex}`;
            params.push(date);
            paramIndex++;
        }
        if (assigned_to) {
            query += ` AND ht.assigned_to = $${paramIndex}`;
            params.push(assigned_to);
            paramIndex++;
        }
        query += ' ORDER BY ht.scheduled_date ASC, ht.priority DESC, ht.created_at DESC';
        const result = await db_1.pool.query(query, params);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get housekeeping tasks error:', error);
        res.status(500).json({ error: 'Failed to get housekeeping tasks' });
    }
};
exports.getHousekeepingTasks = getHousekeepingTasks;
const createHousekeepingTask = async (req, res) => {
    try {
        const { room_id, task_type, priority, assigned_to, notes, scheduled_date, } = req.body;
        if (!room_id || !task_type || !scheduled_date) {
            return res.status(400).json({ error: 'Room ID, task type and scheduled date are required' });
        }
        let finalRoomId = room_id;
        let roomResult = await db_1.pool.query('SELECT id FROM rooms WHERE id = $1', [room_id]);
        if (roomResult.rows.length === 0) {
            roomResult = await db_1.pool.query('SELECT id FROM rooms WHERE room_number = $1', [room_id]);
            if (roomResult.rows.length === 0) {
                return res.status(404).json({ error: 'Room not found' });
            }
            finalRoomId = roomResult.rows[0].id;
        }
        const id = (0, uuid_1.v4)();
        const result = await db_1.pool.query(`INSERT INTO housekeeping_tasks (id, room_id, task_type, status, priority, assigned_to, notes, scheduled_date)
       VALUES ($1, $2, $3, 'pending', $4, $5, $6, $7)
       RETURNING *`, [id, finalRoomId, task_type, priority || 'medium', assigned_to || null, notes || null, scheduled_date]);
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        console.error('Create housekeeping task error:', error);
        res.status(500).json({ error: 'Failed to create housekeeping task' });
    }
};
exports.createHousekeepingTask = createHousekeepingTask;
const updateHousekeepingTask = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        // Get old task before updating
        const oldTask = await db_1.pool.query('SELECT * FROM housekeeping_tasks WHERE id = $1', [id]);
        const oldStatus = oldTask.rows[0]?.status || null;
        const allowedFields = ['task_type', 'status', 'priority', 'assigned_to', 'notes', 'scheduled_date'];
        const setClauses = [];
        const values = [];
        let paramIndex = 1;
        for (const [key, value] of Object.entries(updates)) {
            if (allowedFields.includes(key) && value !== undefined) {
                if (key === 'status' && value === 'completed') {
                    setClauses.push(`status = $${paramIndex}, completed_at = CURRENT_TIMESTAMP, completed_by = $${paramIndex + 1}`);
                    values.push(value, req.userId || null);
                    paramIndex += 2;
                }
                else {
                    setClauses.push(`${key} = $${paramIndex}`);
                    values.push(value);
                    paramIndex++;
                }
            }
        }
        if (setClauses.length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' });
        }
        values.push(id);
        const query = `UPDATE housekeeping_tasks SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;
        const result = await db_1.pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }
        // Log status change
        const newStatus = updates.status;
        if (newStatus && oldStatus !== newStatus) {
            try {
                await db_1.pool.query(`INSERT INTO status_history (entity_type, entity_id, old_status, new_status, changed_by)
           VALUES ($1, $2, $3, $4, $5)`, ['housekeeping', id, oldStatus, newStatus, req.userId || null]);
            }
            catch (err) {
                console.error('Failed to log housekeeping status change:', err);
            }
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Update housekeeping task error:', error);
        res.status(500).json({ error: 'Failed to update housekeeping task' });
    }
};
exports.updateHousekeepingTask = updateHousekeepingTask;
const deleteHousekeepingTask = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query('DELETE FROM housekeeping_tasks WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }
        res.json({ message: 'Housekeeping task deleted successfully' });
    }
    catch (error) {
        console.error('Delete housekeeping task error:', error);
        res.status(500).json({ error: 'Failed to delete housekeeping task' });
    }
};
exports.deleteHousekeepingTask = deleteHousekeepingTask;
const getHousekeepingStats = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const result = await db_1.pool.query(`
      SELECT 
        COUNT(*) as total_tasks,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_tasks,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_tasks,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_tasks,
        COUNT(CASE WHEN scheduled_date = $1 THEN 1 END) as today_tasks
      FROM housekeeping_tasks
    `, [today]);
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Get housekeeping stats error:', error);
        res.status(500).json({ error: 'Failed to get housekeeping stats' });
    }
};
exports.getHousekeepingStats = getHousekeepingStats;
const getHousekeepingLogs = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query(`
      SELECT sh.*, u.first_name || ' ' || u.last_name AS changed_by_name
      FROM status_history sh
      LEFT JOIN users u ON sh.changed_by = u.id
      WHERE sh.entity_type = 'housekeeping' AND sh.entity_id = $1
      ORDER BY sh.changed_at DESC
    `, [id]);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get housekeeping logs error:', error);
        res.status(500).json({ error: 'Failed to get housekeeping logs' });
    }
};
exports.getHousekeepingLogs = getHousekeepingLogs;
//# sourceMappingURL=housekeeping.js.map