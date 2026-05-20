"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedStaffUsers = void 0;
const db_1 = require("../config/db");
const uuid_1 = require("uuid");
const bcrypt_1 = __importDefault(require("bcrypt"));
const seedStaffUsers = async () => {
    try {
        // Check if staff users already exist with username
        const existingUsers = await db_1.pool.query("SELECT username FROM users WHERE username IN ('admin', 'resepsiyon', 'housekeeping', 'teknik') LIMIT 1");
        if (existingUsers.rows.length > 0) {
            console.log('✅ Personel kullanıcıları zaten mevcut');
            return;
        }
        // Hash password (PIN: 1234)
        const pinHash = await bcrypt_1.default.hash('1234', 10);
        // Staff users data
        const staffUsers = [
            {
                id: (0, uuid_1.v4)(),
                username: 'admin',
                email: 'admin@safeline.com',
                password_hash: pinHash,
                first_name: 'Ali',
                last_name: 'Yılmaz',
                role: 'admin',
                department: 'Yönetim',
                is_active: true,
            },
            {
                id: (0, uuid_1.v4)(),
                username: 'resepsiyon',
                email: 'resepsiyon@safeline.com',
                password_hash: pinHash,
                first_name: 'Zeynep',
                last_name: 'Kaya',
                role: 'staff',
                department: 'Resepsiyon',
                is_active: true,
            },
            {
                id: (0, uuid_1.v4)(),
                username: 'housekeeping',
                email: 'housekeeping@safeline.com',
                password_hash: pinHash,
                first_name: 'Mehmet',
                last_name: 'Demir',
                role: 'staff',
                department: 'Housekeeping',
                is_active: true,
            },
            {
                id: (0, uuid_1.v4)(),
                username: 'teknik',
                email: 'teknik@safeline.com',
                password_hash: pinHash,
                first_name: 'Murat',
                last_name: 'Aydın',
                role: 'staff',
                department: 'Teknik Servis',
                is_active: true,
            },
        ];
        // Insert staff users
        for (const user of staffUsers) {
            await db_1.pool.query(`INSERT INTO users (id, username, email, password_hash, first_name, last_name, role, department, is_active, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)
         ON CONFLICT (username) DO NOTHING`, [
                user.id,
                user.username,
                user.email,
                user.password_hash,
                user.first_name,
                user.last_name,
                user.role,
                user.department,
                user.is_active,
            ]);
        }
        console.log('✅ 4 personel kullanıcısı oluşturuldu:');
        console.log('   - admin / 1234 (Yönetici)');
        console.log('   - resepsiyon / 1234 (Resepsiyon)');
        console.log('   - housekeeping / 1234 (Kat Hizmetleri)');
        console.log('   - teknik / 1234 (Teknik Servis)');
    }
    catch (error) {
        console.error('❌ Personel kullanıcıları oluşturulurken hata:', error);
    }
};
exports.seedStaffUsers = seedStaffUsers;
exports.default = exports.seedStaffUsers;
//# sourceMappingURL=seed_staff_users.js.map