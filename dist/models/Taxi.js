"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaxiModel = void 0;
const database_1 = __importDefault(require("../config/database"));
const uuid_1 = require("uuid");
class TaxiModel {
    static async getAllCompanies() {
        const result = await database_1.default.query('SELECT * FROM taxi_companies ORDER BY name');
        return result.rows;
    }
    static async getCompanyById(id) {
        const result = await database_1.default.query('SELECT * FROM taxi_companies WHERE id = $1', [id]);
        return result.rows[0] || null;
    }
    static async createCompany(data) {
        const id = (0, uuid_1.v4)();
        const result = await database_1.default.query(`
      INSERT INTO taxi_companies (id, name, phone, driver_name, plate_number, vehicle_model, is_available, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *
    `, [id, data.name, data.phone, data.driver_name, data.plate_number, data.vehicle_model, data.is_available, data.notes]);
        return result.rows[0];
    }
    static async updateCompany(id, data) {
        const fields = [];
        const values = [];
        let idx = 1;
        if (data.name !== undefined) {
            fields.push(`name = $${idx++}`);
            values.push(data.name);
        }
        if (data.phone !== undefined) {
            fields.push(`phone = $${idx++}`);
            values.push(data.phone);
        }
        if (data.driver_name !== undefined) {
            fields.push(`driver_name = $${idx++}`);
            values.push(data.driver_name);
        }
        if (data.plate_number !== undefined) {
            fields.push(`plate_number = $${idx++}`);
            values.push(data.plate_number);
        }
        if (data.vehicle_model !== undefined) {
            fields.push(`vehicle_model = $${idx++}`);
            values.push(data.vehicle_model);
        }
        if (data.is_available !== undefined) {
            fields.push(`is_available = $${idx++}`);
            values.push(data.is_available);
        }
        if (data.notes !== undefined) {
            fields.push(`notes = $${idx++}`);
            values.push(data.notes);
        }
        if (fields.length === 0)
            return null;
        fields.push(`updated_at = NOW()`);
        values.push(id);
        const result = await database_1.default.query(`
      UPDATE taxi_companies SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *
    `, values);
        return result.rows[0] || null;
    }
    static async deleteCompany(id) {
        const result = await database_1.default.query('DELETE FROM taxi_companies WHERE id = $1 RETURNING id', [id]);
        return (result.rowCount ?? 0) > 0;
    }
    static async getAllRequests() {
        const result = await database_1.default.query(`
      SELECT tr.*, tc.name as company_name, tc.phone as company_phone
      FROM taxi_requests tr
      LEFT JOIN taxi_companies tc ON tr.taxi_company_id = tc.id
      ORDER BY tr.created_at DESC
    `);
        return result.rows;
    }
    static async createRequest(data) {
        const id = (0, uuid_1.v4)();
        const result = await database_1.default.query(`
      INSERT INTO taxi_requests (id, user_id, room_code, guest_name, phone, pickup_location, destination, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *
    `, [id, data.user_id || null, data.room_code, data.guest_name || null, data.phone || null, data.pickup_location || 'Hotel', data.destination || null, data.notes || null]);
        return result.rows[0];
    }
    static async updateRequestStatus(id, status) {
        const result = await database_1.default.query(`
      UPDATE taxi_requests SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *
    `, [status, id]);
        return result.rows[0] || null;
    }
    static async assignCompany(requestId, companyId) {
        const result = await database_1.default.query(`
      UPDATE taxi_requests SET taxi_company_id = $1, updated_at = NOW() WHERE id = $2 RETURNING *
    `, [companyId, requestId]);
        return result.rows[0] || null;
    }
    static async deleteRequest(id) {
        const result = await database_1.default.query('DELETE FROM taxi_requests WHERE id = $1 RETURNING id', [id]);
        return (result.rowCount ?? 0) > 0;
    }
    static async getRequestsByRoom(roomCode) {
        const result = await database_1.default.query(`
      SELECT tr.*, tc.name as company_name, tc.phone as company_phone
      FROM taxi_requests tr
      LEFT JOIN taxi_companies tc ON tr.taxi_company_id = tc.id
      WHERE tr.room_code = $1 ORDER BY tr.created_at DESC
    `, [roomCode]);
        return result.rows;
    }
}
exports.TaxiModel = TaxiModel;
//# sourceMappingURL=Taxi.js.map