"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComplaintModel = void 0;
const database_1 = __importDefault(require("../config/database"));
const uuid_1 = require("uuid");
class ComplaintModel {
    static async createRequest(data) {
        const id = (0, uuid_1.v4)();
        const result = await database_1.default.query(`
      INSERT INTO complaints (id, user_id, room_code, guest_name, type, subject, message, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
      RETURNING *
    `, [id, data.user_id || null, data.room_code, data.guest_name || null, data.type, data.subject, data.message]);
        return result.rows[0];
    }
    static async getRequestsByRoom(room_code) {
        const result = await database_1.default.query(`
      SELECT * FROM complaints WHERE room_code = $1 ORDER BY created_at DESC
    `, [room_code]);
        return result.rows;
    }
    static async getAllRequests() {
        const result = await database_1.default.query(`
      SELECT c.*, u.first_name, u.last_name, u.email
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      ORDER BY c.created_at DESC
    `);
        return result.rows;
    }
    static async updateRequestStatus(id, status) {
        const result = await database_1.default.query(`
      UPDATE complaints SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *
    `, [status, id]);
        return result.rows[0] || null;
    }
    static async deleteRequest(id) {
        const result = await database_1.default.query('DELETE FROM complaints WHERE id = $1 RETURNING id', [id]);
        return (result.rowCount ?? 0) > 0;
    }
}
exports.ComplaintModel = ComplaintModel;
//# sourceMappingURL=Complaint.js.map