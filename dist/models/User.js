"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const database_1 = __importDefault(require("../config/database"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const uuid_1 = require("uuid");
class UserModel {
    static async create(userData) {
        const id = (0, uuid_1.v4)();
        const hashedPassword = await bcrypt_1.default.hash(userData.password_hash || '', 10);
        const query = `
      INSERT INTO users (id, username, email, password_hash, first_name, last_name, role, room_code, department)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
        const result = await database_1.default.query(query, [
            id,
            userData.username,
            userData.email,
            hashedPassword,
            userData.first_name,
            userData.last_name,
            userData.role || 'guest',
            userData.room_code,
            userData.department,
        ]);
        return result.rows[0];
    }
    static async findByUsername(username) {
        const query = 'SELECT * FROM users WHERE username = $1';
        const result = await database_1.default.query(query, [username]);
        return result.rows[0] || null;
    }
    static async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = $1';
        const result = await database_1.default.query(query, [email]);
        return result.rows[0] || null;
    }
    static async findById(id) {
        const query = 'SELECT * FROM users WHERE id = $1';
        const result = await database_1.default.query(query, [id]);
        return result.rows[0] || null;
    }
    static async verifyPassword(plainPassword, hashedPassword) {
        return bcrypt_1.default.compare(plainPassword, hashedPassword);
    }
    static async update(id, updates) {
        const fields = [];
        const values = [];
        let paramIndex = 1;
        for (const [key, value] of Object.entries(updates)) {
            fields.push(`${key} = $${paramIndex}`);
            values.push(value);
            paramIndex++;
        }
        values.push(id);
        const query = `
      UPDATE users SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${paramIndex}
      RETURNING *
    `;
        const result = await database_1.default.query(query, values);
        return result.rows[0];
    }
}
exports.UserModel = UserModel;
//# sourceMappingURL=User.js.map