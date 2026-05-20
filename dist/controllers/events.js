"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteEvent = exports.updateEvent = exports.createEvent = exports.getEvents = void 0;
const db_1 = require("../config/db");
const uuid_1 = require("uuid");
const getEvents = async (req, res) => {
    try {
        const { active } = req.query;
        let query = 'SELECT * FROM events';
        let params = [];
        if (active === 'true') {
            query += ' WHERE is_active = true AND date >= CURRENT_DATE';
        }
        query += ' ORDER BY date ASC, start_time ASC';
        const result = await db_1.pool.query(query, params);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get events error:', error);
        res.status(500).json({ error: 'Failed to get events' });
    }
};
exports.getEvents = getEvents;
const createEvent = async (req, res) => {
    try {
        const { title, description, location, start_time, end_time, date, icon, category, } = req.body;
        if (!title || !location || !start_time || !date) {
            return res.status(400).json({ error: 'Title, location, start time and date are required' });
        }
        const id = (0, uuid_1.v4)();
        const result = await db_1.pool.query(`INSERT INTO events (id, title, description, location, start_time, end_time, date, icon, category, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)
       RETURNING *`, [id, title, description || '', location, start_time, end_time || start_time, date, icon || 'calendar', category || 'general']);
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({ error: 'Failed to create event' });
    }
};
exports.createEvent = createEvent;
const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const allowedFields = ['title', 'description', 'location', 'start_time', 'end_time', 'date', 'icon', 'category', 'is_active'];
        const setClauses = [];
        const values = [];
        let paramIndex = 1;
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
        const query = `UPDATE events SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;
        const result = await db_1.pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Update event error:', error);
        res.status(500).json({ error: 'Failed to update event' });
    }
};
exports.updateEvent = updateEvent;
const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db_1.pool.query('DELETE FROM events WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json({ message: 'Event deleted successfully' });
    }
    catch (error) {
        console.error('Delete event error:', error);
        res.status(500).json({ error: 'Failed to delete event' });
    }
};
exports.deleteEvent = deleteEvent;
//# sourceMappingURL=events.js.map