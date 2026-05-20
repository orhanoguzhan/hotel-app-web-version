"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedAdminUser = void 0;
const database_1 = __importDefault(require("../config/database"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const uuid_1 = require("uuid");
const INVALID_HASH_PLACEHOLDER = '$2a$10$hashedpassword';
const seedAdminUser = async () => {
    try {
        // Check if admin with email exists
        const checkQuery = "SELECT * FROM users WHERE email = 'admin@hotel.com' LIMIT 1";
        const checkResult = await database_1.default.query(checkQuery);
        const passwordHash = await bcrypt_1.default.hash('admin123', 10);
        if (checkResult.rows.length > 0) {
            const existingAdmin = checkResult.rows[0];
            // Update existing admin with correct hash and role if needed
            await database_1.default.query(`UPDATE users SET password_hash = $1, role = 'admin', is_active = true, updated_at = NOW() WHERE id = $2`, [passwordHash, existingAdmin.id]);
            console.log('✅ Admin kullanıcısının şifresi güncellendi: admin123');
            return;
        }
        // Create default admin
        const id = (0, uuid_1.v4)();
        const query = `
      INSERT INTO users (id, email, password_hash, first_name, last_name, role, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (email) DO UPDATE SET password_hash = $3, role = 'admin'
      RETURNING *
    `;
        const result = await database_1.default.query(query, [
            id,
            'admin@hotel.com',
            passwordHash,
            'System',
            'Administrator',
            'admin',
            true,
        ]);
        console.log('✅ Varsayılan admin kullanıcısı oluşturuldu:', result.rows[0].email);
        console.log('   Email: admin@hotel.com');
        console.log('   Password: admin123');
    }
    catch (error) {
        console.error('❌ Admin kullanıcı oluşturma hatası:', error);
    }
};
exports.seedAdminUser = seedAdminUser;
//# sourceMappingURL=init_admin.js.map