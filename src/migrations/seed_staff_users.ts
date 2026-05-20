import { pool } from '../config/db';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

export const seedStaffUsers = async () => {
  try {
    // Check if staff users already exist with username
    const existingUsers = await pool.query(
      "SELECT username FROM users WHERE username IN ('admin', 'resepsiyon', 'housekeeping', 'teknik') LIMIT 1"
    );

    if (existingUsers.rows.length > 0) {
      console.log('✅ Personel kullanıcıları zaten mevcut');
      return;
    }

    // Hash password (PIN: 1234)
    const pinHash = await bcrypt.hash('1234', 10);

    // Staff users data
    const staffUsers = [
      {
        id: uuidv4(),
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
        id: uuidv4(),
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
        id: uuidv4(),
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
        id: uuidv4(),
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
      await pool.query(
        `INSERT INTO users (id, username, email, password_hash, first_name, last_name, role, department, is_active, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)
         ON CONFLICT (username) DO NOTHING`,
        [
          user.id,
          user.username,
          user.email,
          user.password_hash,
          user.first_name,
          user.last_name,
          user.role,
          user.department,
          user.is_active,
        ]
      );
    }

    console.log('✅ 4 personel kullanıcısı oluşturuldu:');
    console.log('   - admin / 1234 (Yönetici)');
    console.log('   - resepsiyon / 1234 (Resepsiyon)');
    console.log('   - housekeeping / 1234 (Kat Hizmetleri)');
    console.log('   - teknik / 1234 (Teknik Servis)');
  } catch (error) {
    console.error('❌ Personel kullanıcıları oluşturulurken hata:', error);
  }
};

export default seedStaffUsers;
