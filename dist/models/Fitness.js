"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FitnessModel = void 0;
const database_1 = __importDefault(require("../config/database"));
const uuid_1 = require("uuid");
class FitnessModel {
    static async getEquipmentCategories() {
        const query = `
      SELECT * FROM fitness_equipment_categories 
      WHERE is_active = true 
      ORDER BY display_order
    `;
        const result = await database_1.default.query(query);
        return result.rows;
    }
    static async getOperatingHours() {
        const query = `SELECT open_time, close_time, max_capacity FROM fitness_settings LIMIT 1`;
        const result = await database_1.default.query(query);
        if (result.rows.length === 0) {
            return { open_time: '06:00', close_time: '23:00', max_capacity: 25 };
        }
        return result.rows[0];
    }
    static async getClasses() {
        const query = `
      SELECT * FROM fitness_classes 
      WHERE is_active = true 
      ORDER BY schedule
    `;
        const result = await database_1.default.query(query);
        return result.rows;
    }
    static async getCapacity() {
        const query = `
      SELECT * FROM fitness_capacity 
      ORDER BY hour
    `;
        const result = await database_1.default.query(query);
        return result.rows;
    }
    static async createReservation(data) {
        const id = (0, uuid_1.v4)();
        const query = `
      INSERT INTO fitness_reservations (id, user_id, class_id, notes, room_code, guest_name, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'confirmed')
      RETURNING *
    `;
        const result = await database_1.default.query(query, [
            id, data.user_id || null, data.class_id, data.notes,
            data.room_code || null, data.guest_name || null
        ]);
        return result.rows[0];
    }
    static async getUserReservations(user_id) {
        const query = `
      SELECT fr.*, fc.name as class_name, fc.schedule, fc.instructor
      FROM fitness_reservations fr
      JOIN fitness_classes fc ON fr.class_id = fc.id
      WHERE fr.user_id = $1
      ORDER BY fr.created_at DESC
    `;
        const result = await database_1.default.query(query, [user_id]);
        return result.rows;
    }
    static async updateCapacity(hour, count) {
        const query = `
      UPDATE fitness_capacity 
      SET count = $1, level = CASE 
        WHEN $1 <= 5 THEN 'low'
        WHEN $1 <= 15 THEN 'medium'
        ELSE 'high'
      END
      WHERE hour = $2
    `;
        await database_1.default.query(query, [count, hour]);
    }
    static async createCategory(data) {
        const id = (0, uuid_1.v4)();
        const query = `
      INSERT INTO fitness_equipment_categories (id, title, icon, color, items, display_order, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
        const result = await database_1.default.query(query, [
            id, data.title, data.icon, data.color, data.items, data.display_order, data.is_active
        ]);
        return result.rows[0];
    }
    static async updateCategory(id, data) {
        const fields = [];
        const values = [];
        let paramIndex = 1;
        if (data.title !== undefined) {
            fields.push(`title = $${paramIndex++}`);
            values.push(data.title);
        }
        if (data.icon !== undefined) {
            fields.push(`icon = $${paramIndex++}`);
            values.push(data.icon);
        }
        if (data.color !== undefined) {
            fields.push(`color = $${paramIndex++}`);
            values.push(data.color);
        }
        if (data.items !== undefined) {
            fields.push(`items = $${paramIndex++}`);
            values.push(data.items);
        }
        if (data.display_order !== undefined) {
            fields.push(`display_order = $${paramIndex++}`);
            values.push(data.display_order);
        }
        if (data.is_active !== undefined) {
            fields.push(`is_active = $${paramIndex++}`);
            values.push(data.is_active);
        }
        if (fields.length === 0)
            return null;
        values.push(id);
        const query = `
      UPDATE fitness_equipment_categories
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
        const result = await database_1.default.query(query, values);
        return result.rows[0] || null;
    }
    static async deleteCategory(id) {
        const query = `DELETE FROM fitness_equipment_categories WHERE id = $1 RETURNING id`;
        const result = await database_1.default.query(query, [id]);
        return (result.rowCount ?? 0) > 0;
    }
    static async createClass(data) {
        const id = (0, uuid_1.v4)();
        const query = `
      INSERT INTO fitness_classes (id, name, instructor, schedule, duration, max_capacity, day_pattern, icon, level, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;
        const result = await database_1.default.query(query, [
            id, data.name, data.instructor, data.schedule, data.duration,
            data.max_capacity, data.day_pattern, data.icon, data.level, data.is_active
        ]);
        return result.rows[0];
    }
    static async updateClass(id, data) {
        const fields = [];
        const values = [];
        let paramIndex = 1;
        if (data.name !== undefined) {
            fields.push(`name = $${paramIndex++}`);
            values.push(data.name);
        }
        if (data.instructor !== undefined) {
            fields.push(`instructor = $${paramIndex++}`);
            values.push(data.instructor);
        }
        if (data.schedule !== undefined) {
            fields.push(`schedule = $${paramIndex++}`);
            values.push(data.schedule);
        }
        if (data.duration !== undefined) {
            fields.push(`duration = $${paramIndex++}`);
            values.push(data.duration);
        }
        if (data.max_capacity !== undefined) {
            fields.push(`max_capacity = $${paramIndex++}`);
            values.push(data.max_capacity);
        }
        if (data.day_pattern !== undefined) {
            fields.push(`day_pattern = $${paramIndex++}`);
            values.push(data.day_pattern);
        }
        if (data.icon !== undefined) {
            fields.push(`icon = $${paramIndex++}`);
            values.push(data.icon);
        }
        if (data.level !== undefined) {
            fields.push(`level = $${paramIndex++}`);
            values.push(data.level);
        }
        if (data.is_active !== undefined) {
            fields.push(`is_active = $${paramIndex++}`);
            values.push(data.is_active);
        }
        if (fields.length === 0)
            return null;
        values.push(id);
        const query = `
      UPDATE fitness_classes
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
        const result = await database_1.default.query(query, values);
        return result.rows[0] || null;
    }
    static async deleteClass(id) {
        const query = `DELETE FROM fitness_classes WHERE id = $1 RETURNING id`;
        const result = await database_1.default.query(query, [id]);
        return (result.rowCount ?? 0) > 0;
    }
    static async getAllReservations() {
        const query = `
      SELECT fr.*, fc.name as class_name, fc.schedule, fc.instructor,
             fc.duration, fc.max_capacity,
             u.first_name, u.last_name, u.email
      FROM fitness_reservations fr
      JOIN fitness_classes fc ON fr.class_id = fc.id
      LEFT JOIN users u ON fr.user_id = u.id
      ORDER BY fr.created_at DESC
    `;
        const result = await database_1.default.query(query);
        return result.rows;
    }
    static async getAccounting(startDate, endDate) {
        let dateFilter = '';
        const params = [];
        let idx = 1;
        if (startDate && endDate) {
            dateFilter = ` WHERE fr.created_at >= $${idx} AND fr.created_at <= $${idx + 1}::date + interval '1 day'`;
            params.push(startDate, endDate);
        }
        else if (startDate) {
            dateFilter = ` WHERE fr.created_at >= $${idx}`;
            params.push(startDate);
        }
        else if (endDate) {
            dateFilter = ` WHERE fr.created_at <= $${idx}::date + interval '1 day'`;
            params.push(endDate);
        }
        // Total reservations
        const totalRes = await database_1.default.query(`
      SELECT COUNT(*) as total, COUNT(DISTINCT fr.user_id) as unique_guests
      FROM fitness_reservations fr${dateFilter}
    `, params);
        const total = parseInt(totalRes.rows[0].total) || 0;
        const uniqueGuests = parseInt(totalRes.rows[0].unique_guests) || 0;
        // By class
        const byClassRes = await database_1.default.query(`
      SELECT fc.id, fc.name, fc.instructor, fc.max_capacity,
             COUNT(fr.id) as reservation_count
      FROM fitness_classes fc
      LEFT JOIN fitness_reservations fr ON fr.class_id = fc.id${dateFilter ? dateFilter.replace('WHERE fr.created_at', 'AND fr.created_at') : ''}
      GROUP BY fc.id, fc.name, fc.instructor, fc.max_capacity
      ORDER BY reservation_count DESC
    `, dateFilter ? params : []);
        const byClass = byClassRes.rows;
        // By date (last 30 days)
        const byDateRes = await database_1.default.query(`
      SELECT DATE(fr.created_at) as date, COUNT(*) as count
      FROM fitness_reservations fr
      ${dateFilter || `WHERE fr.created_at >= NOW() - INTERVAL '30 days'`}
      GROUP BY DATE(fr.created_at)
      ORDER BY date DESC
    `, dateFilter ? params : []);
        const byDate = byDateRes.rows;
        // By status
        const byStatusRes = await database_1.default.query(`
      SELECT fr.status, COUNT(*) as count
      FROM fitness_reservations fr${dateFilter}
      GROUP BY fr.status
    `, params);
        const byStatus = byStatusRes.rows;
        return { total, uniqueGuests, byClass, byDate, byStatus };
    }
}
exports.FitnessModel = FitnessModel;
//# sourceMappingURL=Fitness.js.map