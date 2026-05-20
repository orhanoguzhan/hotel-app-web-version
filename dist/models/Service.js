"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceModel = void 0;
const database_1 = __importDefault(require("../config/database"));
const uuid_1 = require("uuid");
class ServiceModel {
    static async getAll() {
        const query = 'SELECT * FROM services WHERE available = true ORDER BY category';
        const result = await database_1.default.query(query);
        return result.rows;
    }
    static async getByCategory(category) {
        const query = 'SELECT * FROM services WHERE category = $1 AND available = true';
        const result = await database_1.default.query(query, [category]);
        return result.rows;
    }
    static async getById(id) {
        const query = 'SELECT * FROM services WHERE id = $1';
        const result = await database_1.default.query(query, [id]);
        return result.rows[0] || null;
    }
    static async update(id, data) {
        const fields = [];
        const values = [];
        let paramIndex = 1;
        for (const [key, value] of Object.entries(data)) {
            if (value !== undefined) {
                fields.push(`${key} = $${paramIndex}`);
                values.push(value);
                paramIndex++;
            }
        }
        if (fields.length === 0)
            return this.getById(id);
        values.push(id);
        const query = `UPDATE services SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
        const result = await database_1.default.query(query, values);
        return result.rows[0] || null;
    }
    static async delete(id) {
        const query = 'DELETE FROM services WHERE id = $1';
        const result = await database_1.default.query(query, [id]);
        return result.rowCount !== null && result.rowCount > 0;
    }
    static async create(serviceData) {
        const id = (0, uuid_1.v4)();
        const query = `
      INSERT INTO services (id, name, category, description, icon, available)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
        const result = await database_1.default.query(query, [
            id,
            serviceData.name,
            serviceData.category,
            serviceData.description,
            serviceData.icon,
            serviceData.available,
        ]);
        return result.rows[0];
    }
}
exports.ServiceModel = ServiceModel;
//# sourceMappingURL=Service.js.map