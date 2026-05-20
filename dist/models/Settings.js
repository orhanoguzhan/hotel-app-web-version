"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsModel = void 0;
const database_1 = __importDefault(require("../config/database"));
class SettingsModel {
    static async getAll() {
        const result = await database_1.default.query('SELECT * FROM hotel_settings ORDER BY category, key');
        return result.rows;
    }
    static async getByKey(key) {
        const result = await database_1.default.query('SELECT * FROM hotel_settings WHERE key = $1', [key]);
        return result.rows[0] || null;
    }
    static async update(key, value) {
        const result = await database_1.default.query(`UPDATE hotel_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2 RETURNING *`, [value, key]);
        return result.rows[0] || null;
    }
    static async bulkUpdate(entries) {
        const client = await database_1.default.connect();
        try {
            await client.query('BEGIN');
            for (const e of entries) {
                await client.query(`UPDATE hotel_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2`, [e.value, e.key]);
            }
            await client.query('COMMIT');
            return true;
        }
        catch (err) {
            await client.query('ROLLBACK');
            throw err;
        }
        finally {
            client.release();
        }
    }
    static async getCategories() {
        const result = await database_1.default.query('SELECT DISTINCT category FROM hotel_settings ORDER BY category');
        return result.rows.map(r => r.category);
    }
}
exports.SettingsModel = SettingsModel;
//# sourceMappingURL=Settings.js.map