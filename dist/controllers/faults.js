"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFaultsByRoom = exports.getFaultLogs = exports.getStatistics = exports.getCategories = exports.deleteFault = exports.updateFaultStatus = exports.updateFault = exports.createFault = exports.getFaultById = exports.getFaults = void 0;
const Fault_1 = require("../models/Fault");
const db_1 = require("../config/db");
const notifications_1 = require("./notifications");
async function logStatusChange(entityType, entityId, oldStatus, newStatus, changedBy) {
    try {
        await db_1.pool.query(`INSERT INTO status_history (entity_type, entity_id, old_status, new_status, changed_by)
       VALUES ($1, $2, $3, $4, $5)`, [entityType, entityId, oldStatus, newStatus, changedBy || null]);
    }
    catch (err) {
        console.error('Failed to log status change:', err);
    }
}
const getFaults = async (req, res) => {
    try {
        const { status, room_id, category } = req.query;
        const filters = {
            status: status,
            room_id: room_id,
            category: category,
        };
        const faults = await Fault_1.FaultModel.findAll(filters);
        const mapped = faults.map(f => ({ ...f, status: STATUS_MAP_REVERSE[f.status] || f.status }));
        res.json({ success: true, data: mapped });
    }
    catch (error) {
        console.error('Get faults error:', error);
        res.status(500).json({ error: 'Failed to get fault requests' });
    }
};
exports.getFaults = getFaults;
const getFaultById = async (req, res) => {
    try {
        const { id } = req.params;
        const fault = await Fault_1.FaultModel.findById(parseInt(id));
        if (!fault) {
            return res.status(404).json({ error: 'Fault request not found' });
        }
        res.json({ success: true, data: { ...fault, status: STATUS_MAP_REVERSE[fault.status] || fault.status } });
    }
    catch (error) {
        console.error('Get fault by id error:', error);
        res.status(500).json({ error: 'Failed to get fault request' });
    }
};
exports.getFaultById = getFaultById;
const createFault = async (req, res) => {
    try {
        const { room_id, category, priority, description, status, assigned_to } = req.body;
        const photoUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
        if (!room_id || !category) {
            return res.status(400).json({ error: 'Room ID and category are required' });
        }
        const dbPriority = priority || 'Orta';
        const dbStatus = status ? (STATUS_MAP[status] || status) : 'Bekliyor';
        const fault = await Fault_1.FaultModel.create({
            room_id,
            category,
            priority: dbPriority,
            description: description || '',
            photo_url: photoUrl,
            status: dbStatus,
            assigned_to: assigned_to || undefined,
        });
        res.status(201).json({
            success: true,
            data: fault,
        });
    }
    catch (error) {
        console.error('Create fault error:', error);
        res.status(500).json({ error: 'Failed to create fault request' });
    }
};
exports.createFault = createFault;
const STATUS_MAP = {
    'pending': 'Bekliyor',
    'in-progress': 'İşlemde',
    'in_progress': 'İşlemde',
    'resolved': 'Çözüldü',
};
const STATUS_MAP_REVERSE = {
    'Bekliyor': 'pending',
    'İşlemde': 'in-progress',
    'Çözüldü': 'resolved',
};
const updateFault = async (req, res) => {
    try {
        const { id } = req.params;
        const { room_id, category, priority, description, status, photo_url, assigned_to } = req.body;
        const dbStatus = status ? (STATUS_MAP[status] || status) : undefined;
        const oldFault = await Fault_1.FaultModel.findById(parseInt(id));
        const data = {};
        if (room_id !== undefined)
            data.room_id = room_id;
        if (category !== undefined)
            data.category = category;
        if (priority !== undefined)
            data.priority = priority;
        if (description !== undefined)
            data.description = description;
        if (dbStatus !== undefined)
            data.status = dbStatus;
        if (photo_url !== undefined)
            data.photo_url = photo_url;
        if (assigned_to !== undefined)
            data.assigned_to = assigned_to || null;
        const updated = await Fault_1.FaultModel.update(parseInt(id), data);
        if (!updated) {
            return res.status(404).json({ error: 'Fault request not found' });
        }
        if (dbStatus && oldFault && oldFault.status !== dbStatus) {
            logStatusChange('fault', id, oldFault.status, dbStatus, req.userId);
        }
        const result = { ...updated, status: STATUS_MAP_REVERSE[updated.status] || updated.status };
        res.json({ success: true, data: result });
    }
    catch (error) {
        console.error('Update fault error:', error);
        if (error.message === 'Geçersiz durum değeri') {
            return res.status(400).json({ error: 'Invalid status value' });
        }
        res.status(500).json({ error: 'Failed to update fault request' });
    }
};
exports.updateFault = updateFault;
const updateFaultStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, completed_by } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }
        const dbStatus = STATUS_MAP[status] || status;
        const oldFault = await Fault_1.FaultModel.findById(parseInt(id));
        const updatedFault = await Fault_1.FaultModel.updateStatus(parseInt(id), dbStatus, completed_by);
        if (!updatedFault) {
            return res.status(404).json({ error: 'Fault request not found' });
        }
        logStatusChange('fault', id, oldFault?.status || null, dbStatus, req.userId);
        // Create guest notification when fault is resolved
        if (dbStatus === 'Çözüldü' && oldFault) {
            try {
                let staffName = '';
                if (completed_by) {
                    const userRes = await db_1.pool.query(`SELECT first_name || ' ' || last_name AS name FROM users WHERE id = $1`, [completed_by]);
                    if (userRes.rows.length > 0)
                        staffName = userRes.rows[0].name;
                }
                await (0, notifications_1.createGuestNotification)(oldFault.room_id, 'fault_resolved', 'Arıza Çözüldü', `${oldFault.category} kategorisindeki arızanız çözüldü.`, 'fault', id, completed_by, staffName);
            }
            catch (notifErr) {
                console.error('Failed to create guest notification:', notifErr);
            }
        }
        res.json({
            success: true,
            data: updatedFault,
        });
    }
    catch (error) {
        console.error('Update fault status error:', error);
        if (error.message === 'Geçersiz durum değeri') {
            return res.status(400).json({ error: 'Invalid status value' });
        }
        res.status(500).json({ error: 'Failed to update fault status' });
    }
};
exports.updateFaultStatus = updateFaultStatus;
const deleteFault = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Fault_1.FaultModel.delete(parseInt(id));
        if (!deleted) {
            return res.status(404).json({ error: 'Fault request not found' });
        }
        res.json({
            success: true,
            message: 'Fault request deleted successfully',
        });
    }
    catch (error) {
        console.error('Delete fault error:', error);
        res.status(500).json({ error: 'Failed to delete fault request' });
    }
};
exports.deleteFault = deleteFault;
const getCategories = async (req, res) => {
    try {
        const categories = await Fault_1.FaultModel.getCategories();
        res.json({ data: categories });
    }
    catch (error) {
        console.error('Get fault categories error:', error);
        res.status(500).json({ error: 'Failed to get categories' });
    }
};
exports.getCategories = getCategories;
const getStatistics = async (req, res) => {
    try {
        const statistics = await Fault_1.FaultModel.getStatistics();
        res.json({ data: statistics });
    }
    catch (error) {
        console.error('Get fault statistics error:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
};
exports.getStatistics = getStatistics;
const getFaultLogs = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query(`
      SELECT sh.*, u.first_name || ' ' || u.last_name AS changed_by_name
      FROM status_history sh
      LEFT JOIN users u ON sh.changed_by = u.id
      WHERE sh.entity_type = 'fault' AND sh.entity_id = $1
      ORDER BY sh.changed_at DESC
    `, [id]);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get fault logs error:', error);
        res.status(500).json({ error: 'Failed to get fault logs' });
    }
};
exports.getFaultLogs = getFaultLogs;
const getFaultsByRoom = async (req, res) => {
    try {
        const { roomId } = req.params;
        const faults = await Fault_1.FaultModel.getByRoomId(roomId);
        const mapped = faults.map(f => ({ ...f, status: STATUS_MAP_REVERSE[f.status] || f.status }));
        res.json({ success: true, data: mapped });
    }
    catch (error) {
        console.error('Get faults by room error:', error);
        res.status(500).json({ error: 'Failed to get faults for room' });
    }
};
exports.getFaultsByRoom = getFaultsByRoom;
//# sourceMappingURL=faults.js.map