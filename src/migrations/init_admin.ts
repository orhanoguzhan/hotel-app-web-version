import pool from '../config/database';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const INVALID_HASH_PLACEHOLDER = '$2a$10$hashedpassword';

export const seedAdminUser = async () => {
  try {
    // Check if admin with email exists
    const checkQuery = "SELECT * FROM users WHERE email = 'admin@hotel.com' LIMIT 1";
    const checkResult = await pool.query(checkQuery);

    const passwordHash = await bcrypt.hash('admin123', 10);

    if (checkResult.rows.length > 0) {
      const existingAdmin = checkResult.rows[0];
      // Update existing admin with correct hash and role if needed
      await pool.query(
        `UPDATE users SET password_hash = $1, role = 'admin', is_active = true, updated_at = NOW() WHERE id = $2`,
        [passwordHash, existingAdmin.id]
      );
      console.log('✅ Admin kullanıcısının şifresi güncellendi: admin123');
      return;
    }

    // Create default admin
    const id = uuidv4();

    const query = `
      INSERT INTO users (id, email, password_hash, first_name, last_name, role, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (email) DO UPDATE SET password_hash = $3, role = 'admin'
      RETURNING *
    `;

    const result = await pool.query(query, [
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
  } catch (error) {
    console.error('❌ Admin kullanıcı oluşturma hatası:', error);
  }
};
