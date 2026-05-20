"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaultModel = void 0;
const database_1 = __importDefault(require("../config/database"));
class FaultModel {
    static async create(data) {
        const query = `
      INSERT INTO fault_requests (room_id, category, priority, description, photo_url, status, assigned_to)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
        const result = await database_1.default.query(query, [
            data.room_id,
            data.category,
            data.priority || 'Orta',
            data.description || '',
            data.photo_url || null,
            data.status || 'Bekliyor',
            data.assigned_to || null,
        ]);
        return result.rows[0];
    }
    static async findAll(filters) {
        let query = `
      SELECT fr.*, 
        u.first_name || ' ' || u.last_name AS assigned_staff_name,
        cu.first_name || ' ' || cu.last_name AS completed_name
      FROM fault_requests fr
      LEFT JOIN users u ON fr.assigned_to = u.id
      LEFT JOIN users cu ON fr.completed_by = cu.id
      WHERE 1=1
    `;
        const params = [];
        let paramIndex = 1;
        if (filters?.status) {
            query += ` AND fr.status = $${paramIndex++}`;
            params.push(filters.status);
        }
        if (filters?.room_id) {
            query += ` AND fr.room_id = $${paramIndex++}`;
            params.push(filters.room_id);
        }
        if (filters?.category) {
            query += ` AND fr.category = $${paramIndex++}`;
            params.push(filters.category);
        }
        query += ' ORDER BY fr.created_at DESC';
        const result = await database_1.default.query(query, params);
        return result.rows;
    }
    static async findById(id) {
        const query = `
      SELECT fr.*, 
        u.first_name || ' ' || u.last_name AS assigned_staff_name,
        cu.first_name || ' ' || cu.last_name AS completed_name
      FROM fault_requests fr
      LEFT JOIN users u ON fr.assigned_to = u.id
      LEFT JOIN users cu ON fr.completed_by = cu.id
      WHERE fr.id = $1
    `;
        const result = await database_1.default.query(query, [id]);
        return result.rows[0] || null;
    }
    static async updateStatus(id, status, completed_by) {
        const validStatuses = ['Bekliyor', 'İşlemde', 'Çözüldü'];
        if (!validStatuses.includes(status)) {
            throw new Error('Geçersiz durum değeri');
        }
        if (status === 'Çözüldü' && completed_by) {
            const query = `
        UPDATE fault_requests
        SET status = $1, completed_by = $2, updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
      `;
            const result = await database_1.default.query(query, [status, completed_by, id]);
            return result.rows[0] || null;
        }
        const query = `
      UPDATE fault_requests 
      SET status = $1, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $2 
      RETURNING *
    `;
        const result = await database_1.default.query(query, [status, id]);
        return result.rows[0] || null;
    }
    static async update(id, data) {
        const validStatuses = ['Bekliyor', 'İşlemde', 'Çözüldü'];
        const status = data.status || undefined;
        if (status && !validStatuses.includes(status)) {
            throw new Error('Geçersiz durum değeri');
        }
        const setFields = [];
        const params = [];
        let idx = 1;
        if (data.room_id !== undefined) {
            setFields.push(`room_id = $${idx++}`);
            params.push(data.room_id);
        }
        if (data.category !== undefined) {
            setFields.push(`category = $${idx++}`);
            params.push(data.category);
        }
        if (data.priority !== undefined) {
            setFields.push(`priority = $${idx++}`);
            params.push(data.priority);
        }
        if (data.description !== undefined) {
            setFields.push(`description = $${idx++}`);
            params.push(data.description);
        }
        if (data.photo_url !== undefined) {
            setFields.push(`photo_url = $${idx++}`);
            params.push(data.photo_url);
        }
        if (data.assigned_to !== undefined) {
            setFields.push(`assigned_to = $${idx++}`);
            params.push(data.assigned_to);
        }
        if (data.completed_by !== undefined) {
            setFields.push(`completed_by = $${idx++}`);
            params.push(data.completed_by);
        }
        if (status !== undefined) {
            setFields.push(`status = $${idx++}`);
            params.push(status);
        }
        if (setFields.length === 0)
            return null;
        setFields.push(`updated_at = CURRENT_TIMESTAMP`);
        params.push(id);
        const query = `UPDATE fault_requests SET ${setFields.join(', ')} WHERE id = $${idx} RETURNING *`;
        const result = await database_1.default.query(query, params);
        return result.rows[0] || null;
    }
    static async delete(id) {
        const query = 'DELETE FROM fault_requests WHERE id = $1 RETURNING *';
        const result = await database_1.default.query(query, [id]);
        return result.rows.length > 0;
    }
    static async getCategories() {
        const query = `
      SELECT * FROM fault_categories 
      WHERE is_active = true 
      ORDER BY name
    `;
        const result = await database_1.default.query(query);
        return result.rows;
    }
    static async getStatistics() {
        const totalQuery = 'SELECT COUNT(*) as count FROM fault_requests';
        const totalResult = await database_1.default.query(totalQuery);
        const byStatusQuery = `
      SELECT status, COUNT(*) as count 
      FROM fault_requests 
      GROUP BY status
    `;
        const byStatusResult = await database_1.default.query(byStatusQuery);
        const byCategoryQuery = `
      SELECT category, COUNT(*) as count 
      FROM fault_requests 
      GROUP BY category
    `;
        const byCategoryResult = await database_1.default.query(byCategoryQuery);
        const byPriorityQuery = `
      SELECT priority, COUNT(*) as count 
      FROM fault_requests 
      GROUP BY priority
    `;
        const byPriorityResult = await database_1.default.query(byPriorityQuery);
        return {
            total: parseInt(totalResult.rows[0].count),
            by_status: byStatusResult.rows,
            by_category: byCategoryResult.rows,
            by_priority: byPriorityResult.rows
        };
    }
    static async getByRoomId(room_id) {
        const query = `
      SELECT fr.*, 
        u.first_name || ' ' || u.last_name AS assigned_staff_name,
        cu.first_name || ' ' || cu.last_name AS completed_name
      FROM fault_requests fr
      LEFT JOIN users u ON fr.assigned_to = u.id
      LEFT JOIN users cu ON fr.completed_by = cu.id
      WHERE fr.room_id = $1 
      ORDER BY fr.created_at DESC
    `;
        const result = await database_1.default.query(query, [room_id]);
        return result.rows;
    }
}
exports.FaultModel = FaultModel;
//# sourceMappingURL=Fault.js.map