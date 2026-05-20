"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDB = exports.pool = void 0;
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
const bcrypt_1 = __importDefault(require("bcrypt"));
dotenv_1.default.config();
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT || '5432', 10);
const DB_NAME = process.env.DB_NAME || 'azure_resort';
const DB_USER = process.env.DB_USER || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD ?? 'ANADOLU72';
const SAMPLE_PASSWORD_HASH = bcrypt_1.default.hashSync('admin123', 10);
const createDatabaseIfMissing = async () => {
    const adminPool = new pg_1.Pool({
        host: DB_HOST,
        port: DB_PORT,
        database: 'postgres',
        user: DB_USER,
        password: DB_PASSWORD,
    });
    try {
        const result = await adminPool.query('SELECT 1 FROM pg_database WHERE datname = $1', [DB_NAME]);
        if (result.rowCount === 0) {
            await adminPool.query(`CREATE DATABASE "${DB_NAME}"`);
            console.log(`✅ Database created: ${DB_NAME}`);
        }
    }
    finally {
        await adminPool.end();
    }
};
exports.pool = new pg_1.Pool({
    host: DB_HOST,
    port: DB_PORT,
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
});
const initDB = async () => {
    try {
        await createDatabaseIfMissing();
        // Users table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        username VARCHAR(50) UNIQUE,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        role VARCHAR(20) DEFAULT 'guest',
        room_code VARCHAR(50),
        department VARCHAR(100),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Add username column if not exists (for existing databases)
        try {
            await exports.pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(50) UNIQUE`);
        }
        catch (e) {
            // Column might already exist
        }
        // Services table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id UUID PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT,
        icon VARCHAR(50),
        available BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Service requests table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS service_requests (
        id UUID PRIMARY KEY,
        user_id UUID REFERENCES users(id),
        service_id UUID REFERENCES services(id),
        room_code VARCHAR(50) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        priority VARCHAR(20) DEFAULT 'medium',
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Add assigned_to and completed_by columns (safe if already exist)
        await exports.pool.query(`
      ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES users(id)
    `);
        await exports.pool.query(`
      ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS completed_by UUID REFERENCES users(id)
    `);
        try {
            await exports.pool.query(`ALTER TABLE housekeeping_tasks ADD COLUMN IF NOT EXISTS completed_by UUID REFERENCES users(id)`);
        }
        catch (e) { }
        // Fault requests table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS fault_requests (
        id SERIAL PRIMARY KEY,
        room_id VARCHAR(10) NOT NULL,
        category VARCHAR(50) NOT NULL,
        priority VARCHAR(20) NOT NULL DEFAULT 'Orta',
        description TEXT,
        photo_url VARCHAR(500),
        status VARCHAR(20) NOT NULL DEFAULT 'Bekliyor',
        assigned_to UUID REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Add assigned_to column if missing (existing databases)
        try {
            await exports.pool.query(`ALTER TABLE fault_requests ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES users(id)`);
        }
        catch (e) { }
        try {
            await exports.pool.query(`ALTER TABLE fault_requests ADD COLUMN IF NOT EXISTS completed_by UUID REFERENCES users(id)`);
        }
        catch (e) { }
        // Events table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        location VARCHAR(255) NOT NULL,
        start_time VARCHAR(10) NOT NULL,
        end_time VARCHAR(10),
        date DATE NOT NULL,
        icon VARCHAR(50) DEFAULT 'calendar',
        category VARCHAR(50) DEFAULT 'general',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Rooms table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS rooms (
        id UUID PRIMARY KEY,
        room_number VARCHAR(10) UNIQUE NOT NULL,
        floor INTEGER NOT NULL DEFAULT 1,
        room_type VARCHAR(50) DEFAULT 'standard',
        status VARCHAR(20) DEFAULT 'available',
        guest_name VARCHAR(255),
        checkin_date DATE,
        checkout_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Insert sample events
        await exports.pool.query(`
      INSERT INTO events (id, title, description, location, start_time, end_time, date, icon, category, is_active)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440010'::uuid, 'Canlı Müzik', 'Rooftop bardaki canlı müzik performansı', 'Rooftop Bar', '20:00', '23:00', CURRENT_DATE, 'music', 'entertainment', true),
        ('550e8400-e29b-41d4-a716-446655440011'::uuid, 'Yoga Seansı', 'Sabah yoga seansı ile güne zinde başlayın', 'Spa Merkezi', '07:00', '08:00', CURRENT_DATE + 1, 'meditation', 'wellness', true),
        ('550e8400-e29b-41d4-a716-446655440012'::uuid, 'Aqua Aerobik', 'Havuzda eğlenceli aerobik seansı', 'Havuz', '10:00', '11:00', CURRENT_DATE + 1, 'swim', 'wellness', true),
        ('550e8400-e29b-41d4-a716-446655440013'::uuid, 'Şarap Tadımı', 'Seçkin şaraplarımızı tadın', 'Restoran', '18:00', '20:00', CURRENT_DATE + 2, 'glass-wine', 'dining', true)
      ) AS t(id, title, description, location, start_time, end_time, date, icon, category, is_active)
      WHERE NOT EXISTS (SELECT 1 FROM events LIMIT 1)
    `);
        // Housekeeping tasks table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS housekeeping_tasks (
        id UUID PRIMARY KEY,
        room_id UUID REFERENCES rooms(id),
        task_type VARCHAR(20) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        priority VARCHAR(20) DEFAULT 'medium',
        assigned_to UUID REFERENCES users(id),
        notes TEXT,
        scheduled_date DATE NOT NULL,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Status history for tracking all changes
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS status_history (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        entity_type VARCHAR(50) NOT NULL,
        entity_id VARCHAR(50) NOT NULL,
        old_status VARCHAR(50),
        new_status VARCHAR(50) NOT NULL,
        changed_by UUID REFERENCES users(id),
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Invoices table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id UUID PRIMARY KEY,
        room_id UUID REFERENCES rooms(id),
        guest_name VARCHAR(255) NOT NULL,
        invoice_number VARCHAR(50) UNIQUE NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        tax_amount DECIMAL(10, 2) DEFAULT 0,
        total_amount DECIMAL(10, 2) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        payment_method VARCHAR(50),
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Room reservations (hotel bookings) - MUST be created before inserting data
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS reservations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
        room_code VARCHAR(20) NOT NULL,
        check_in_date DATE NOT NULL,
        check_out_date DATE NOT NULL,
        total_guests INTEGER DEFAULT 1,
        total_amount DECIMAL(10,2) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'confirmed',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Insert sample rooms
        await exports.pool.query(`
      INSERT INTO rooms (id, room_number, floor, room_type, status, guest_name, checkin_date, checkout_date)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440100'::uuid, '101', 1, 'standard', 'occupied', 'Ahmet Yılmaz', CURRENT_DATE - 2, CURRENT_DATE + 3),
        ('550e8400-e29b-41d4-a716-446655440101'::uuid, '102', 1, 'standard', 'occupied', 'Mehmet Kaya', CURRENT_DATE - 1, CURRENT_DATE + 2),
        ('550e8400-e29b-41d4-a716-446655440102'::uuid, '103', 1, 'deluxe', 'available', NULL, NULL, NULL),
        ('550e8400-e29b-41d4-a716-446655440103'::uuid, '104', 1, 'standard', 'occupied', 'Ayşe Demir', CURRENT_DATE, CURRENT_DATE + 4),
        ('550e8400-e29b-41d4-a716-446655440104'::uuid, '105', 1, 'suite', 'maintenance', NULL, NULL, NULL),
        ('550e8400-e29b-41d4-a716-446655440105'::uuid, '201', 2, 'standard', 'occupied', 'Fatma Şahin', CURRENT_DATE - 3, CURRENT_DATE + 1),
        ('550e8400-e29b-41d4-a716-446655440106'::uuid, '202', 2, 'deluxe', 'available', NULL, NULL, NULL),
        ('550e8400-e29b-41d4-a716-446655440107'::uuid, '203', 2, 'standard', 'occupied', 'Can Özdemir', CURRENT_DATE, CURRENT_DATE + 5)
      ) AS t(id, room_number, floor, room_type, status, guest_name, checkin_date, checkout_date)
      WHERE NOT EXISTS (SELECT 1 FROM rooms LIMIT 1)
    `);
        // Insert sample services
        await exports.pool.query(`
      INSERT INTO services (id, name, category, description, icon, available)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440001'::uuid, 'Oda Temizliği', 'Housekeeping', 'Profesyonel oda temizliği hizmeti', 'broom', true),
        ('550e8400-e29b-41d4-a716-446655440002'::uuid, 'Oda Servisi', 'Food & Beverage', 'Odaya yemek servisi', 'food', true),
        ('550e8400-e29b-41d4-a716-446655440003'::uuid, 'Spa Hizmetleri', 'Wellness', 'Rahatlatıcı spa tedavileri', 'spa', true),
        ('550e8400-e29b-41d4-a716-446655440004'::uuid, 'Bakım Onarım', 'Maintenance', 'Ekipman ve tesis onarımları', 'wrench', true),
        ('550e8400-e29b-41d4-a716-446655440005'::uuid, 'Concierge', 'Concierge', 'Concierge yardım hattı', 'help', true),
        ('550e8400-e29b-41d4-a716-446655440006'::uuid, 'Havlu Değişimi', 'Housekeeping', 'Temiz havlu talebi', 'towel', true),
        ('550e8400-e29b-41d4-a716-446655440007'::uuid, 'Çamaşırhane', 'Housekeeping', 'Çamaşır yıkama ve ütüleme', 'tshirt-v', true)
      ) AS t(id, name, category, description, icon, available)
      WHERE NOT EXISTS (SELECT 1 FROM services LIMIT 1)
    `);
        // Insert sample users (admin, staff, guests)
        await exports.pool.query(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, role, department, is_active, created_at)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440300'::uuid, 'admin@hotel.com', $1, 'Ali', 'Yılmaz', 'admin', 'Yönetim', true, CURRENT_TIMESTAMP - INTERVAL '30 days'),
        ('550e8400-e29b-41d4-a716-446655440301'::uuid, 'manager@hotel.com', $1, 'Zeynep', 'Kaya', 'admin', 'Genel Müdürlük', true, CURRENT_TIMESTAMP - INTERVAL '25 days'),
        ('550e8400-e29b-41d4-a716-446655440302'::uuid, 'reception1@hotel.com', $1, 'Mehmet', 'Demir', 'staff', 'Resepsiyon', true, CURRENT_TIMESTAMP - INTERVAL '20 days'),
        ('550e8400-e29b-41d4-a716-446655440303'::uuid, 'reception2@hotel.com', $1, 'Ayşe', 'Şahin', 'staff', 'Resepsiyon', true, CURRENT_TIMESTAMP - INTERVAL '18 days'),
        ('550e8400-e29b-41d4-a716-446655440304'::uuid, 'housekeeping1@hotel.com', $1, 'Fatma', 'Öztürk', 'staff', 'Kat Hizmetleri', true, CURRENT_TIMESTAMP - INTERVAL '15 days'),
        ('550e8400-e29b-41d4-a716-446655440305'::uuid, 'housekeeping2@hotel.com', $1, 'Hasan', 'Kara', 'staff', 'Kat Hizmetleri', true, CURRENT_TIMESTAMP - INTERVAL '12 days'),
        ('550e8400-e29b-41d4-a716-446655440306'::uuid, 'technician@hotel.com', $1, 'Murat', 'Aydın', 'staff', 'Teknik Servis', true, CURRENT_TIMESTAMP - INTERVAL '10 days'),
        ('550e8400-e29b-41d4-a716-446655440307'::uuid, 'restaurant@hotel.com', $1, 'Selin', 'Yıldız', 'staff', 'Restoran', true, CURRENT_TIMESTAMP - INTERVAL '8 days'),
        ('550e8400-e29b-41d4-a716-446655440308'::uuid, 'spa@hotel.com', $1, 'Can', 'Özdemir', 'staff', 'Spa', true, CURRENT_TIMESTAMP - INTERVAL '5 days'),
        ('550e8400-e29b-41d4-a716-446655440309'::uuid, 'guest1@test.com', $1, 'John', 'Smith', 'guest', NULL, true, CURRENT_TIMESTAMP - INTERVAL '3 days'),
        ('550e8400-e29b-41d4-a716-446655440310'::uuid, 'guest2@test.com', $1, 'Emma', 'Johnson', 'guest', NULL, true, CURRENT_TIMESTAMP - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440311'::uuid, 'guest3@test.com', $1, 'Michael', 'Brown', 'guest', NULL, true, CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440312'::uuid, 'guest4@test.com', $1, 'Sophie', 'Martin', 'guest', NULL, true, CURRENT_TIMESTAMP),
        ('550e8400-e29b-41d4-a716-446655440313'::uuid, 'guest5@test.com', $1, 'Lucas', 'Garcia', 'guest', NULL, true, CURRENT_TIMESTAMP)
      ) AS t(id, email, password_hash, first_name, last_name, role, department, is_active, created_at)
      WHERE NOT EXISTS (SELECT 1 FROM users WHERE role IN ('admin', 'staff') LIMIT 1)
    `, [SAMPLE_PASSWORD_HASH]);
        // Insert additional rooms (total 20 rooms across 3 floors)
        await exports.pool.query(`
      INSERT INTO rooms (id, room_number, floor, room_type, status, guest_name, checkin_date, checkout_date)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440108'::uuid, '106', 1, 'deluxe', 'available', NULL, NULL, NULL),
        ('550e8400-e29b-41d4-a716-446655440109'::uuid, '107', 1, 'suite', 'occupied', 'John Smith', CURRENT_DATE - 1, CURRENT_DATE + 4),
        ('550e8400-e29b-41d4-a716-446655440110'::uuid, '108', 1, 'standard', 'occupied', 'Emma Johnson', CURRENT_DATE - 2, CURRENT_DATE + 3),
        ('550e8400-e29b-41d4-a716-446655440111'::uuid, '204', 2, 'standard', 'available', NULL, NULL, NULL),
        ('550e8400-e29b-41d4-a716-446655440112'::uuid, '205', 2, 'deluxe', 'occupied', 'Michael Brown', CURRENT_DATE, CURRENT_DATE + 5),
        ('550e8400-e29b-41d4-a716-446655440113'::uuid, '206', 2, 'suite', 'occupied', 'Sophie Martin', CURRENT_DATE - 3, CURRENT_DATE + 2),
        ('550e8400-e29b-41d4-a716-446655440114'::uuid, '207', 2, 'standard', 'maintenance', NULL, NULL, NULL),
        ('550e8400-e29b-41d4-a716-446655440115'::uuid, '301', 3, 'standard', 'available', NULL, NULL, NULL),
        ('550e8400-e29b-41d4-a716-446655440116'::uuid, '302', 3, 'standard', 'occupied', 'Lucas Garcia', CURRENT_DATE - 1, CURRENT_DATE + 6),
        ('550e8400-e29b-41d4-a716-446655440117'::uuid, '303', 3, 'deluxe', 'available', NULL, NULL, NULL),
        ('550e8400-e29b-41d4-a716-446655440118'::uuid, '304', 3, 'suite', 'occupied', 'Hans Müller', CURRENT_DATE - 2, CURRENT_DATE + 3),
        ('550e8400-e29b-41d4-a716-446655440119'::uuid, '305', 3, 'standard', 'occupied', 'Maria Schmidt', CURRENT_DATE, CURRENT_DATE + 5)
      ) AS t(id, room_number, floor, room_type, status, guest_name, checkin_date, checkout_date)
      WHERE NOT EXISTS (SELECT 1 FROM rooms WHERE room_number IN ('107', '204', '301') LIMIT 1)
    `);
        // Insert sample room reservations
        await exports.pool.query(`
      INSERT INTO reservations (id, user_id, room_id, room_code, check_in_date, check_out_date, total_guests, total_amount, status, notes, created_at)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440500'::uuid, '550e8400-e29b-41d4-a716-446655440309'::uuid, '550e8400-e29b-41d4-a716-446655440100'::uuid, '101', CURRENT_DATE - 2, CURRENT_DATE + 3, 2, 4500.00, 'checked_in', '2 yetişkin, 1 çocuk', CURRENT_TIMESTAMP - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440501'::uuid, '550e8400-e29b-41d4-a716-446655440310'::uuid, '550e8400-e29b-41d4-a716-446655440101'::uuid, '102', CURRENT_DATE - 1, CURRENT_DATE + 2, 1, 2000.00, 'checked_in', 'İş seyahati', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440502'::uuid, '550e8400-e29b-41d4-a716-446655440311'::uuid, '550e8400-e29b-41d4-a716-446655440107'::uuid, '107', CURRENT_DATE - 1, CURRENT_DATE + 4, 2, 6000.00, 'checked_in', 'Balayı çifti', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440503'::uuid, '550e8400-e29b-41d4-a716-446655440312'::uuid, '550e8400-e29b-41d4-a716-446655440109'::uuid, '204', CURRENT_DATE - 2, CURRENT_DATE + 3, 3, 7500.00, 'checked_in', 'Aile tatili', CURRENT_TIMESTAMP - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440504'::uuid, '550e8400-e29b-41d4-a716-446655440313'::uuid, '550e8400-e29b-41d4-a716-446655440113'::uuid, '301', CURRENT_DATE, CURRENT_DATE + 5, 2, 5000.00, 'confirmed', 'Erken rezervasyon', CURRENT_TIMESTAMP - INTERVAL '3 days'),
        ('550e8400-e29b-41d4-a716-446655440505'::uuid, '550e8400-e29b-41d4-a716-446655440312'::uuid, '550e8400-e29b-41d4-a716-446655440116'::uuid, '304', CURRENT_DATE - 2, CURRENT_DATE + 3, 1, 3500.00, 'checked_in', 'Tek kişilik konaklama', CURRENT_TIMESTAMP - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440506'::uuid, '550e8400-e29b-41d4-a716-446655440313'::uuid, '550e8400-e29b-41d4-a716-446655440119'::uuid, '305', CURRENT_DATE, CURRENT_DATE + 5, 2, 4000.00, 'confirmed', 'Hafta sonu kaçamağı', CURRENT_TIMESTAMP - INTERVAL '5 days'),
        ('550e8400-e29b-41d4-a716-446655440507'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440108'::uuid, '106', CURRENT_DATE + 1, CURRENT_DATE + 3, 2, 2400.00, 'confirmed', 'Online rezervasyon', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440508'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440114'::uuid, '302', CURRENT_DATE + 2, CURRENT_DATE + 7, 4, 12000.00, 'confirmed', 'Uzun konaklama', CURRENT_TIMESTAMP - INTERVAL '4 days')
      ) AS t(id, user_id, room_id, room_code, check_in_date, check_out_date, total_guests, total_amount, status, notes, created_at)
      WHERE NOT EXISTS (SELECT 1 FROM reservations WHERE room_code = '101' LIMIT 1)
    `);
        // Insert additional events
        await exports.pool.query(`
      INSERT INTO events (id, title, description, location, start_time, end_time, date, icon, category, is_active)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440020'::uuid, 'Kokteyl Saati', 'Rooftop bardaki kokteyl etkinliği', 'Rooftop Bar', '17:00', '19:00', CURRENT_DATE + 1, 'glass-cocktail', 'dining', true),
        ('550e8400-e29b-41d4-a716-446655440021'::uuid, 'Masaj Workshop', 'Rahatlatıcı masaj teknikleri workshop', 'Spa Merkezi', '14:00', '16:00', CURRENT_DATE + 2, 'spa', 'wellness', true),
        ('550e8400-e29b-41d4-a716-446655440022'::uuid, 'Film Gecesi', 'Açık havada film gösterimi', 'Havuz Başı', '21:00', '23:30', CURRENT_DATE + 3, 'movie', 'entertainment', true),
        ('550e8400-e29b-41d4-a716-446655440023'::uuid, 'Çocuk Aktivitesi', 'Yüz boyama ve oyunlar', 'Bahçe', '15:00', '17:00', CURRENT_DATE + 2, 'face-man-shimmer', 'family', true),
        ('550e8400-e29b-41d4-a716-446655440024'::uuid, 'DJ Parti', 'Gece partisi DJ performansı', 'Disko', '22:00', '02:00', CURRENT_DATE + 4, 'music', 'entertainment', true),
        ('550e8400-e29b-41d4-a716-446655440025'::uuid, 'Kahvaltı Büfesi', 'Açık büfe kahvaltı', 'Restoran', '07:00', '10:30', CURRENT_DATE, 'food', 'dining', true),
        ('550e8400-e29b-41d4-a716-446655440026'::uuid, 'Resim Sergisi', 'Yerel sanatçıların resim sergisi', 'Lobi', '10:00', '18:00', CURRENT_DATE + 5, 'palette', 'culture', true),
        ('550e8400-e29b-41d4-a716-446655440027'::uuid, 'Fitness Dersi', 'Grup fitness dersi', 'Spor Salonu', '09:00', '10:00', CURRENT_DATE + 1, 'dumbbell', 'wellness', true),
        ('550e8400-e29b-41d4-a716-446655440028'::uuid, 'Sushi Night', 'Japon sushi gecesi', 'Restoran', '19:00', '22:00', CURRENT_DATE + 2, 'food', 'dining', true),
        ('550e8400-e29b-41d4-a716-446655440029'::uuid, 'Piyano Resitali', 'Klasik müzik piyano resitali', 'Lobi', '20:00', '21:30', CURRENT_DATE + 3, 'music', 'culture', true)
      ) AS t(id, title, description, location, start_time, end_time, date, icon, category, is_active)
      WHERE NOT EXISTS (SELECT 1 FROM events WHERE title = 'Kokteyl Saati' LIMIT 1)
    `);
        // Insert sample service requests
        await exports.pool.query(`
      INSERT INTO service_requests (id, user_id, service_id, room_code, status, priority, description, created_at)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440400'::uuid, '550e8400-e29b-41d4-a716-446655440309'::uuid, '550e8400-e29b-41d4-a716-446655440001'::uuid, '107', 'pending', 'high', 'Oda temizliği talebi - acil', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
        ('550e8400-e29b-41d4-a716-446655440401'::uuid, '550e8400-e29b-41d4-a716-446655440310'::uuid, '550e8400-e29b-41d4-a716-446655440002'::uuid, '108', 'in_progress', 'medium', 'Akşam yemeği odaya servis', CURRENT_TIMESTAMP - INTERVAL '4 hours'),
        ('550e8400-e29b-41d4-a716-446655440402'::uuid, '550e8400-e29b-41d4-a716-446655440311'::uuid, '550e8400-e29b-41d4-a716-446655440003'::uuid, '205', 'completed', 'medium', 'Masaj randevusu talebi', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440403'::uuid, '550e8400-e29b-41d4-a716-446655440312'::uuid, '550e8400-e29b-41d4-a716-446655440006'::uuid, '206', 'pending', 'low', 'Ek havlu isteği', CURRENT_TIMESTAMP - INTERVAL '30 minutes'),
        ('550e8400-e29b-41d4-a716-446655440404'::uuid, '550e8400-e29b-41d4-a716-446655440313'::uuid, '550e8400-e29b-41d4-a716-446655440007'::uuid, '302', 'in_progress', 'medium', 'Çamaşır yıkama servisi', CURRENT_TIMESTAMP - INTERVAL '3 hours'),
        ('550e8400-e29b-41d4-a716-446655440405'::uuid, '550e8400-e29b-41d4-a716-446655440309'::uuid, '550e8400-e29b-41d4-a716-446655440005'::uuid, '107', 'completed', 'low', 'Taksi rezervasyonu', CURRENT_TIMESTAMP - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440406'::uuid, '550e8400-e29b-41d4-a716-446655440310'::uuid, '550e8400-e29b-41d4-a716-446655440001'::uuid, '108', 'pending', 'medium', 'Günlük temizlik', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
        ('550e8400-e29b-41d4-a716-446655440407'::uuid, '550e8400-e29b-41d4-a716-446655440312'::uuid, '550e8400-e29b-41d4-a716-446655440002'::uuid, '206', 'cancelled', 'low', 'Geç yemeği iptali', CURRENT_TIMESTAMP - INTERVAL '5 hours'),
        ('550e8400-e29b-41d4-a716-446655440408'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440003'::uuid, '304', 'pending', 'high', 'Spa paketi talebi', CURRENT_TIMESTAMP - INTERVAL '45 minutes'),
        ('550e8400-e29b-41d4-a716-446655440409'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440006'::uuid, '101', 'completed', 'medium', 'Havlu değişimi yapıldı', CURRENT_TIMESTAMP - INTERVAL '6 hours'),
        ('550e8400-e29b-41d4-a716-446655440410'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440001'::uuid, '102', 'in_progress', 'urgent', 'VIP temizlik talebi', CURRENT_TIMESTAMP - INTERVAL '15 minutes'),
        ('550e8400-e29b-41d4-a716-446655440411'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440007'::uuid, '104', 'pending', 'medium', 'Ütüleme servisi', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
        ('550e8400-e29b-41d4-a716-446655440412'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440005'::uuid, '205', 'completed', 'low', 'Restoran rezervasyonu', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440413'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440002'::uuid, '302', 'pending', 'medium', 'Kahvaltı odaya servis', CURRENT_TIMESTAMP - INTERVAL '10 minutes'),
        ('550e8400-e29b-41d4-a716-446655440414'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440003'::uuid, '107', 'in_progress', 'low', 'Spor salonu kullanımı', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
        ('550e8400-e29b-41d4-a716-446655440415'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440001'::uuid, '304', 'completed', 'medium', 'Akşam temizliği', CURRENT_TIMESTAMP - INTERVAL '8 hours'),
        ('550e8400-e29b-41d4-a716-446655440416'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440006'::uuid, '108', 'pending', 'low', 'Banyo havluları', CURRENT_TIMESTAMP - INTERVAL '20 minutes'),
        ('550e8400-e29b-41d4-a716-446655440417'::uuid, NULL, '550e8400-e29b-41d4-a716-446655440005'::uuid, '206', 'completed', 'high', 'Uçak bileti rezervasyonu', CURRENT_TIMESTAMP - INTERVAL '3 hours')
      ) AS t(id, user_id, service_id, room_code, status, priority, description, created_at)
      WHERE NOT EXISTS (SELECT 1 FROM service_requests LIMIT 1)
    `);
        // Insert sample fault requests
        await exports.pool.query(`
      INSERT INTO fault_requests (room_id, category, priority, description, photo_url, status, created_at)
      SELECT * FROM (VALUES
        ('101', 'Klima', 'Yüksek', 'Klima soğuk üflemiyor, sadece fan çalışıyor', '/uploads/faults/klima_101.jpg', 'Bekliyor', CURRENT_TIMESTAMP - INTERVAL '3 hours'),
        ('102', 'TV', 'Orta', 'Televizyon açılmıyor, siyah ekran', '/uploads/faults/tv_102.jpg', 'İşlemde', CURRENT_TIMESTAMP - INTERVAL '5 hours'),
        ('103', 'WiFi', 'Yüksek', 'İnternet bağlantısı çok yavaş, sürekli kopuyor', NULL, 'Bekliyor', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
        ('104', 'Elektrik', 'Acil', 'Banyo ışığı çalışmıyor', NULL, 'İşlemde', CURRENT_TIMESTAMP - INTERVAL '30 minutes'),
        ('105', 'Su/Tesisat', 'Yüksek', 'Lavabo tıkalı, su gitmiyor', '/uploads/faults/su_105.jpg', 'Bekliyor', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
        ('106', 'Mobilya', 'Düşük', 'Sandalye ayağı kırık', NULL, 'Bekliyor', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('107', 'Klima', 'Orta', 'Klima çok gürültülü çalışıyor', '/uploads/faults/klima_107.jpg', 'Çözüldü', CURRENT_TIMESTAMP - INTERVAL '6 hours'),
        ('108', 'TV', 'Düşük', 'Uzaktan kumanda çalışmıyor', NULL, 'Bekliyor', CURRENT_TIMESTAMP - INTERVAL '4 hours'),
        ('201', 'WiFi', 'Yüksek', 'Oda içinde sinyal yok', NULL, 'İşlemde', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
        ('202', 'Elektrik', 'Acil', 'Prizlerden elektrik gelmiyor', NULL, 'Çözüldü', CURRENT_TIMESTAMP - INTERVAL '8 hours'),
        ('203', 'Su/Tesisat', 'Orta', 'Duş musluğu damlatıyor', '/uploads/faults/su_203.jpg', 'Bekliyor', CURRENT_TIMESTAMP - INTERVAL '12 hours'),
        ('204', 'Klima', 'Orta', 'Termostat ayarı tutmuyor', NULL, 'Bekliyor', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('205', 'Diğer', 'Düşük', 'Balkon kapısı zor açılıyor', NULL, 'İşlemde', CURRENT_TIMESTAMP - INTERVAL '3 hours'),
        ('206', 'Mobilya', 'Yüksek', 'Yatak ses yapıyor, yayları bozuk', '/uploads/faults/mobilya_206.jpg', 'Bekliyor', CURRENT_TIMESTAMP - INTERVAL '45 minutes'),
        ('207', 'WiFi', 'Orta', 'Şifre kabul etmiyor', NULL, 'Çözüldü', CURRENT_TIMESTAMP - INTERVAL '4 hours')
      ) AS t(room_id, category, priority, description, photo_url, status, created_at)
      WHERE NOT EXISTS (SELECT 1 FROM fault_requests LIMIT 1)
    `);
        // Insert sample housekeeping tasks
        await exports.pool.query(`
      INSERT INTO housekeeping_tasks (id, room_id, task_type, status, priority, assigned_to, notes, scheduled_date, completed_at)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440500'::uuid, '550e8400-e29b-41d4-a716-446655440100'::uuid, 'cleaning', 'completed', 'high', '550e8400-e29b-41d4-a716-446655440304'::uuid, 'Günlük temizlik tamamlandı', CURRENT_DATE, CURRENT_TIMESTAMP - INTERVAL '2 hours'),
        ('550e8400-e29b-41d4-a716-446655440501'::uuid, '550e8400-e29b-41d4-a716-446655440101'::uuid, 'cleaning', 'in_progress', 'medium', '550e8400-e29b-41d4-a716-446655440304'::uuid, 'Standart oda temizliği', CURRENT_DATE, NULL),
        ('550e8400-e29b-41d4-a716-446655440502'::uuid, '550e8400-e29b-41d4-a716-446655440102'::uuid, 'inspection', 'pending', 'medium', NULL, 'Boş oda kontrolü', CURRENT_DATE, NULL),
        ('550e8400-e29b-41d4-a716-446655440503'::uuid, '550e8400-e29b-41d4-a716-446655440103'::uuid, 'cleaning', 'completed', 'high', '550e8400-e29b-41d4-a716-446655440305'::uuid, 'VIP temizliği', CURRENT_DATE, CURRENT_TIMESTAMP - INTERVAL '1 hour'),
        ('550e8400-e29b-41d4-a716-446655440504'::uuid, '550e8400-e29b-41d4-a716-446655440104'::uuid, 'maintenance', 'in_progress', 'urgent', '550e8400-e29b-41d4-a716-446655440305'::uuid, 'Bakım odası hazırlığı', CURRENT_DATE, NULL),
        ('550e8400-e29b-41d4-a716-446655440505'::uuid, '550e8400-e29b-41d4-a716-446655440105'::uuid, 'turndown', 'pending', 'low', NULL, 'Akşam hazırlığı beklemede', CURRENT_DATE + 1, NULL),
        ('550e8400-e29b-41d4-a716-446655440506'::uuid, '550e8400-e29b-41d4-a716-446655440106'::uuid, 'cleaning', 'completed', 'medium', '550e8400-e29b-41d4-a716-446655440304'::uuid, 'Günlük temizlik', CURRENT_DATE - 1, CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440507'::uuid, '550e8400-e29b-41d4-a716-446655440107'::uuid, 'inspection', 'completed', 'high', '550e8400-e29b-41d4-a716-446655440305'::uuid, 'Detaylı kontrol yapıldı', CURRENT_DATE - 1, CURRENT_TIMESTAMP - INTERVAL '20 hours'),
        ('550e8400-e29b-41d4-a716-446655440508'::uuid, '550e8400-e29b-41d4-a716-446655440108'::uuid, 'cleaning', 'pending', 'medium', NULL, 'Yeni misafir hazırlığı', CURRENT_DATE + 1, NULL),
        ('550e8400-e29b-41d4-a716-446655440509'::uuid, '550e8400-e29b-41d4-a716-446655440109'::uuid, 'turndown', 'completed', 'low', '550e8400-e29b-41d4-a716-446655440304'::uuid, 'Akşam servisi tamamlandı', CURRENT_DATE - 1, CURRENT_TIMESTAMP - INTERVAL '12 hours'),
        ('550e8400-e29b-41d4-a716-446655440510'::uuid, '550e8400-e29b-41d4-a716-446655440110'::uuid, 'cleaning', 'in_progress', 'high', '550e8400-e29b-41d4-a716-446655440305'::uuid, 'Özel temizlik talebi', CURRENT_DATE, NULL),
        ('550e8400-e29b-41d4-a716-446655440511'::uuid, '550e8400-e29b-41d4-a716-446655440111'::uuid, 'inspection', 'pending', 'low', NULL, 'Rutin kontrol', CURRENT_DATE + 2, NULL),
        ('550e8400-e29b-41d4-a716-446655440512'::uuid, '550e8400-e29b-41d4-a716-446655440112'::uuid, 'cleaning', 'completed', 'medium', '550e8400-e29b-41d4-a716-446655440304'::uuid, 'Günlük bakım', CURRENT_DATE, CURRENT_TIMESTAMP - INTERVAL '3 hours'),
        ('550e8400-e29b-41d4-a716-446655440513'::uuid, '550e8400-e29b-41d4-a716-446655440113'::uuid, 'maintenance', 'pending', 'high', NULL, 'Klima filtresi değişimi', CURRENT_DATE + 1, NULL),
        ('550e8400-e29b-41d4-a716-446655440514'::uuid, '550e8400-e29b-41d4-a716-446655440114'::uuid, 'maintenance', 'in_progress', 'urgent', '550e8400-e29b-41d4-a716-446655440305'::uuid, 'Elektrik tesisatı onarımı', CURRENT_DATE, NULL),
        ('550e8400-e29b-41d4-a716-446655440515'::uuid, '550e8400-e29b-41d4-a716-446655440115'::uuid, 'cleaning', 'pending', 'medium', NULL, 'Genel temizlik', CURRENT_DATE + 1, NULL),
        ('550e8400-e29b-41d4-a716-446655440516'::uuid, '550e8400-e29b-41d4-a716-446655440116'::uuid, 'turndown', 'pending', 'low', NULL, 'Akşam hazırlığı', CURRENT_DATE + 1, NULL),
        ('550e8400-e29b-41d4-a716-446655440517'::uuid, '550e8400-e29b-41d4-a716-446655440117'::uuid, 'inspection', 'completed', 'medium', '550e8400-e29b-41d4-a716-446655440305'::uuid, 'Kalite kontrolü', CURRENT_DATE - 2, CURRENT_TIMESTAMP - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440518'::uuid, '550e8400-e29b-41d4-a716-446655440118'::uuid, 'cleaning', 'completed', 'high', '550e8400-e29b-41d4-a716-446655440304'::uuid, 'VIP temizliği tamamlandı', CURRENT_DATE, CURRENT_TIMESTAMP - INTERVAL '30 minutes'),
        ('550e8400-e29b-41d4-a716-446655440519'::uuid, '550e8400-e29b-41d4-a716-446655440119'::uuid, 'cleaning', 'pending', 'low', NULL, 'Standart temizlik', CURRENT_DATE + 2, NULL),
        ('550e8400-e29b-41d4-a716-446655440520'::uuid, '550e8400-e29b-41d4-a716-446655440102'::uuid, 'maintenance', 'completed', 'medium', '550e8400-e29b-41d4-a716-446655440305'::uuid, 'Musluk tamiri yapıldı', CURRENT_DATE - 1, CURRENT_TIMESTAMP - INTERVAL '18 hours'),
        ('550e8400-e29b-41d4-a716-446655440521'::uuid, '550e8400-e29b-41d4-a716-446655440103'::uuid, 'turndown', 'completed', 'low', '550e8400-e29b-41d4-a716-446655440304'::uuid, 'Akşam servisi', CURRENT_DATE - 1, CURRENT_TIMESTAMP - INTERVAL '14 hours'),
        ('550e8400-e29b-41d4-a716-446655440522'::uuid, '550e8400-e29b-41d4-a716-446655440106'::uuid, 'inspection', 'pending', 'medium', NULL, 'Haftalık detaylı kontrol', CURRENT_DATE + 3, NULL)
      ) AS t(id, room_id, task_type, status, priority, assigned_to, notes, scheduled_date, completed_at)
      WHERE NOT EXISTS (SELECT 1 FROM housekeeping_tasks LIMIT 1)
    `);
        // Insert sample invoices
        await exports.pool.query(`
      INSERT INTO invoices (id, room_id, guest_name, invoice_number, amount, tax_amount, total_amount, status, payment_method, description, created_at)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440600'::uuid, '550e8400-e29b-41d4-a716-446655440100'::uuid, 'Ahmet Yılmaz', 'INV-20240503001', 2500.00, 450.00, 2950.00, 'paid', 'credit_card', '3 gece konaklama + oda servisi', CURRENT_TIMESTAMP - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440601'::uuid, '550e8400-e29b-41d4-a716-446655440101'::uuid, 'Mehmet Kaya', 'INV-20240503002', 1800.00, 324.00, 2124.00, 'paid', 'cash', '2 gece standart oda', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440602'::uuid, '550e8400-e29b-41d4-a716-446655440103'::uuid, 'Ayşe Demir', 'INV-20240503003', 3200.00, 576.00, 3776.00, 'pending', NULL, '4 gece deluxe oda + spa', CURRENT_TIMESTAMP - INTERVAL '12 hours'),
        ('550e8400-e29b-41d4-a716-446655440603'::uuid, '550e8400-e29b-41d4-a716-446655440105'::uuid, 'Fatma Şahin', 'INV-20240503004', 1500.00, 270.00, 1770.00, 'paid', 'bank_transfer', '2 gece konaklama', CURRENT_TIMESTAMP - INTERVAL '3 days'),
        ('550e8400-e29b-41d4-a716-446655440604'::uuid, '550e8400-e29b-41d4-a716-446655440107'::uuid, 'John Smith', 'INV-20240503005', 4500.00, 810.00, 5310.00, 'pending', NULL, 'Suite oda 5 gece + minibar', CURRENT_TIMESTAMP - INTERVAL '6 hours'),
        ('550e8400-e29b-41d4-a716-446655440605'::uuid, '550e8400-e29b-41d4-a716-446655440108'::uuid, 'Emma Johnson', 'INV-20240503006', 2100.00, 378.00, 2478.00, 'paid', 'credit_card', '3 gece konaklama + kahvaltı', CURRENT_TIMESTAMP - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440606'::uuid, '550e8400-e29b-41d4-a716-446655440112'::uuid, 'Michael Brown', 'INV-20240503007', 2800.00, 504.00, 3304.00, 'pending', NULL, 'Deluxe oda 4 gece', CURRENT_TIMESTAMP - INTERVAL '4 hours'),
        ('550e8400-e29b-41d4-a716-446655440607'::uuid, '550e8400-e29b-41d4-a716-446655440113'::uuid, 'Sophie Martin', 'INV-20240503008', 5000.00, 900.00, 5900.00, 'paid', 'credit_card', 'Suite 3 gece + spa paketi', CURRENT_TIMESTAMP - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440608'::uuid, '550e8400-e29b-41d4-a716-446655440116'::uuid, 'Lucas Garcia', 'INV-20240503009', 1900.00, 342.00, 2242.00, 'pending', NULL, 'Standart oda 3 gece', CURRENT_TIMESTAMP - INTERVAL '8 hours'),
        ('550e8400-e29b-41d4-a716-446655440609'::uuid, '550e8400-e29b-41d4-a716-446655440118'::uuid, 'Ahmet Yılmaz', 'INV-20240503010', 2400.00, 432.00, 2832.00, 'cancelled', NULL, 'İptal edildi', CURRENT_TIMESTAMP - INTERVAL '5 days'),
        ('550e8400-e29b-41d4-a716-446655440610'::uuid, '550e8400-e29b-41d4-a716-446655440100'::uuid, 'Ahmet Yılmaz', 'INV-20240502001', 800.00, 144.00, 944.00, 'paid', 'cash', 'Minibar ekstre', CURRENT_TIMESTAMP - INTERVAL '5 days'),
        ('550e8400-e29b-41d4-a716-446655440611'::uuid, '550e8400-e29b-41d4-a716-446655440101'::uuid, 'Mehmet Kaya', 'INV-20240502002', 350.00, 63.00, 413.00, 'paid', 'credit_card', 'Çamaşırhane hizmeti', CURRENT_TIMESTAMP - INTERVAL '4 days'),
        ('550e8400-e29b-41d4-a716-446655440612'::uuid, '550e8400-e29b-41d4-a716-446655440103'::uuid, 'Ayşe Demir', 'INV-20240502003', 600.00, 108.00, 708.00, 'paid', 'credit_card', 'Spa masajı', CURRENT_TIMESTAMP - INTERVAL '3 days'),
        ('550e8400-e29b-41d4-a716-446655440613'::uuid, '550e8400-e29b-41d4-a716-446655440105'::uuid, 'Fatma Şahin', 'INV-20240502004', 450.00, 81.00, 531.00, 'refunded', NULL, 'Restoran iadesi', CURRENT_TIMESTAMP - INTERVAL '6 days'),
        ('550e8400-e29b-41d4-a716-446655440614'::uuid, '550e8400-e29b-41d4-a716-446655440107'::uuid, 'John Smith', 'INV-20240502005', 750.00, 135.00, 885.00, 'paid', 'credit_card', 'Oda servisi', CURRENT_TIMESTAMP - INTERVAL '3 days'),
        ('550e8400-e29b-41d4-a716-446655440615'::uuid, '550e8400-e29b-41d4-a716-446655440112'::uuid, 'Michael Brown', 'INV-20240501001', 1200.00, 216.00, 1416.00, 'paid', 'bank_transfer', 'Ekstra gece', CURRENT_TIMESTAMP - INTERVAL '7 days'),
        ('550e8400-e29b-41d4-a716-446655440616'::uuid, '550e8400-e29b-41d4-a716-446655440113'::uuid, 'Sophie Martin', 'INV-20240501002', 500.00, 90.00, 590.00, 'paid', 'cash', 'Transfer hizmeti', CURRENT_TIMESTAMP - INTERVAL '6 days'),
        ('550e8400-e29b-41d4-a716-446655440617'::uuid, '550e8400-e29b-41d4-a716-446655440116'::uuid, 'Lucas Garcia', 'INV-20240504001', 1600.00, 288.00, 1888.00, 'pending', NULL, '2 gece konaklama', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
        ('550e8400-e29b-41d4-a716-446655440618'::uuid, '550e8400-e29b-41d4-a716-446655440118'::uuid, 'Ahmet Yılmaz', 'INV-20240504002', 900.00, 162.00, 1062.00, 'pending', NULL, 'Restoran ve minibar', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
        ('550e8400-e29b-41d4-a716-446655440619'::uuid, '550e8400-e29b-41d4-a716-446655440103'::uuid, 'Ayşe Demir', 'INV-20240504003', 1200.00, 216.00, 1416.00, 'pending', NULL, 'Geç çıkış + ekstra hizmetler', CURRENT_TIMESTAMP - INTERVAL '30 minutes')
      ) AS t(id, room_id, guest_name, invoice_number, amount, tax_amount, total_amount, status, payment_method, description, created_at)
      WHERE NOT EXISTS (SELECT 1 FROM invoices LIMIT 1)
    `);
        // ============================================
        // FITNESS MODULE TABLES
        // ============================================
        // Fitness equipment categories
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS fitness_equipment_categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(100) NOT NULL,
        icon VARCHAR(50) NOT NULL,
        color VARCHAR(7) DEFAULT '#5D9CE8',
        items TEXT[] DEFAULT '{}',
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Fitness classes
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS fitness_classes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        instructor VARCHAR(100) NOT NULL,
        schedule VARCHAR(10) NOT NULL,
        duration INTEGER NOT NULL,
        max_capacity INTEGER DEFAULT 20,
        day_pattern VARCHAR(50) NOT NULL,
        icon VARCHAR(50) DEFAULT 'dumbbell',
        level VARCHAR(50) DEFAULT 'Tüm Seviyeler',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Fitness settings
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS fitness_settings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        open_time VARCHAR(5) DEFAULT '06:00',
        close_time VARCHAR(5) DEFAULT '23:00',
        max_capacity INTEGER DEFAULT 25,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Fitness capacity
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS fitness_capacity (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        hour VARCHAR(5) NOT NULL,
        level VARCHAR(10) NOT NULL DEFAULT 'low',
        count INTEGER DEFAULT 0,
        max_capacity INTEGER DEFAULT 25,
        UNIQUE(hour)
      )
    `);
        // Fitness reservations
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS fitness_reservations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        class_id UUID REFERENCES fitness_classes(id) ON DELETE CASCADE,
        notes TEXT,
        status VARCHAR(20) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Insert default fitness data
        await exports.pool.query(`
      INSERT INTO fitness_equipment_categories (id, title, icon, color, items, display_order)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440700'::uuid, 'Kardiyo', 'run', '#5D9CE8', ARRAY['Koşu Bandı (4 adet)', 'Eliptik Bisiklet (2 adet)', 'Kondisyon Bisikleti (3 adet)', 'Ruder (2 adet)'], 1),
        ('550e8400-e29b-41d4-a716-446655440701'::uuid, 'Ağırlık', 'dumbbell', '#E8A85D', ARRAY['Dambıl Seti (2-30 kg)', 'Halter Seti', 'Smith Machine', 'Leg Press', 'Chest Press'], 2),
        ('550e8400-e29b-41d4-a716-446655440702'::uuid, 'Fonksiyonel', 'jump-rope', '#5DE8A3', ARRAY['TRX Suspension', 'Kettlebell', 'Battle Rope', 'Medicine Ball', 'Box Jump'], 3)
      ) AS t(id, title, icon, color, items, display_order)
      WHERE NOT EXISTS (SELECT 1 FROM fitness_equipment_categories LIMIT 1)
    `);
        // Insert default fitness classes
        await exports.pool.query(`
      INSERT INTO fitness_classes (id, name, instructor, schedule, duration, max_capacity, day_pattern, icon, level, is_active)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440710'::uuid, 'Sabah Yogası', 'Ayşe K.', '07:00', 60, 20, 'Her Gün', 'meditation', 'Tüm Seviyeler', true),
        ('550e8400-e29b-41d4-a716-446655440711'::uuid, 'Pilates', 'Zeynep T.', '10:00', 45, 15, 'Pzt-Çar-Cum', 'human', 'Orta', true),
        ('550e8400-e29b-41d4-a716-446655440712'::uuid, 'HIIT Kardiyo', 'Mehmet A.', '14:00', 30, 25, 'Sal-Per-Cmt', 'lightning-bolt', 'Zor', true),
        ('550e8400-e29b-41d4-a716-446655440713'::uuid, 'Zumba', 'Selin K.', '17:00', 60, 30, 'Pzt-Per-Cmt', 'music', 'Kolay', true),
        ('550e8400-e29b-41d4-a716-446655440714'::uuid, 'Esneklik', 'Can Y.', '19:00', 30, 20, 'Her Gün', 'yoga', 'Tüm Seviyeler', true)
      ) AS t(id, name, instructor, schedule, duration, max_capacity, day_pattern, icon, level, is_active)
      WHERE NOT EXISTS (SELECT 1 FROM fitness_classes LIMIT 1)
    `);
        // Insert default fitness settings
        await exports.pool.query(`
      INSERT INTO fitness_settings (id, open_time, close_time, max_capacity)
      SELECT '550e8400-e29b-41d4-a716-446655440720'::uuid, '06:00', '23:00', 25
      WHERE NOT EXISTS (SELECT 1 FROM fitness_settings LIMIT 1)
    `);
        // Insert default capacity data
        await exports.pool.query(`
      INSERT INTO fitness_capacity (id, hour, level, count, max_capacity)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440730'::uuid, '06:00', 'low', 2, 25),
        ('550e8400-e29b-41d4-a716-446655440731'::uuid, '07:00', 'medium', 8, 25),
        ('550e8400-e29b-41d4-a716-446655440732'::uuid, '08:00', 'high', 18, 25),
        ('550e8400-e29b-41d4-a716-446655440733'::uuid, '09:00', 'medium', 10, 25),
        ('550e8400-e29b-41d4-a716-446655440734'::uuid, '10:00', 'low', 3, 25),
        ('550e8400-e29b-41d4-a716-446655440735'::uuid, '14:00', 'medium', 12, 25),
        ('550e8400-e29b-41d4-a716-446655440736'::uuid, '17:00', 'high', 20, 25),
        ('550e8400-e29b-41d4-a716-446655440737'::uuid, '19:00', 'medium', 11, 25),
        ('550e8400-e29b-41d4-a716-446655440738'::uuid, '21:00', 'low', 4, 25),
        ('550e8400-e29b-41d4-a716-446655440739'::uuid, '22:00', 'low', 1, 25)
      ) AS t(id, hour, level, count, max_capacity)
      WHERE NOT EXISTS (SELECT 1 FROM fitness_capacity LIMIT 1)
    `);
        // ============================================
        // SPA MODULE TABLES
        // ============================================
        // Spa packages
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS spa_packages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        duration VARCHAR(20) NOT NULL,
        price DECIMAL(10,2) DEFAULT 0,
        description TEXT,
        icon VARCHAR(50) DEFAULT 'spa',
        display_order INTEGER DEFAULT 0,
        pricing_type VARCHAR(10) DEFAULT 'paid',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Spa therapists
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS spa_therapists (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        specialty VARCHAR(100),
        experience VARCHAR(50),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Spa reservations
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS spa_reservations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        package_id UUID REFERENCES spa_packages(id) ON DELETE CASCADE,
        therapist_id UUID REFERENCES spa_therapists(id) ON DELETE SET NULL,
        reservation_time TIMESTAMP NOT NULL,
        notes TEXT,
        status VARCHAR(20) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Spa settings
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS spa_settings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        open_days TEXT[] NOT NULL DEFAULT '{Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday}',
        open_time TIME NOT NULL DEFAULT '09:00',
        close_time TIME NOT NULL DEFAULT '21:00'
      )
    `);
        // Insert default spa settings if not exists
        await exports.pool.query(`
      INSERT INTO spa_settings (open_days, open_time, close_time)
      SELECT ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], '09:00', '21:00'
      WHERE NOT EXISTS (SELECT 1 FROM spa_settings LIMIT 1)
    `);
        // Insert default spa packages
        await exports.pool.query(`
      INSERT INTO spa_packages (id, name, duration, price, description, icon, display_order)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440750'::uuid, 'Klasik Masaj', '60 dk', 850.00, 'Sırt, boyun ve omuz bölgesi rahatlatıcı masaj', 'hand-water', 1),
        ('550e8400-e29b-41d4-a716-446655440751'::uuid, 'Aromaterapi', '90 dk', 1200.00, 'Uçucu yağlar ile derinlemesine gevşeme', 'flower', 2),
        ('550e8400-e29b-41d4-a716-446655440752'::uuid, 'Sıcak Taş', '75 dk', 1000.00, 'Bazalt taşları ile ısı terapisi', 'fire', 3),
        ('550e8400-e29b-41d4-a716-446655440753'::uuid, 'Hamam Paketi', '120 dk', 1500.00, 'Kese, köpük masajı ve dinlenme', 'water', 4),
        ('550e8400-e29b-41d4-a716-446655440754'::uuid, 'Çift Masajı', '90 dk', 2200.00, 'Yan yana özel süitte çift masajı', 'heart', 5),
        ('550e8400-e29b-41d4-a716-446655440755'::uuid, 'Detox Vücut', '60 dk', 950.00, 'Vücut peelingi ve nemlendirme', 'leaf', 6)
      ) AS t(id, name, duration, price, description, icon, display_order)
      WHERE NOT EXISTS (SELECT 1 FROM spa_packages LIMIT 1)
    `);
        // Insert default spa therapists
        await exports.pool.query(`
      INSERT INTO spa_therapists (id, name, specialty, experience)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440760'::uuid, 'Ayşe K.', 'Klasik & Aromaterapi', '8 yıl'),
        ('550e8400-e29b-41d4-a716-446655440761'::uuid, 'Mehmet A.', 'Sıcak Taş & Hamam', '12 yıl'),
        ('550e8400-e29b-41d4-a716-446655440762'::uuid, 'Zeynep T.', 'Çift & Detox', '6 yıl')
      ) AS t(id, name, specialty, experience)
      WHERE NOT EXISTS (SELECT 1 FROM spa_therapists LIMIT 1)
    `);
        // ============================================
        // RESTAURANT MODULE TABLES
        // ============================================
        // Restaurants
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS restaurants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        type VARCHAR(50) NOT NULL,
        icon VARCHAR(50) DEFAULT 'silverware-fork-knife',
        hours VARCHAR(50) NOT NULL,
        location VARCHAR(100) NOT NULL,
        description TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Add open_time, close_time, open_days columns (if not exist)
        try {
            await exports.pool.query(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS open_time TIME`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS close_time TIME`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS open_days TEXT[]`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS payment_cash BOOLEAN DEFAULT true`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS payment_card BOOLEAN DEFAULT true`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS is_bar BOOLEAN DEFAULT false`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE restaurant_reservations ADD COLUMN IF NOT EXISTS payment_method VARCHAR(20)`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE spa_packages ADD COLUMN IF NOT EXISTS pricing_type VARCHAR(10) DEFAULT 'paid'`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE spa_packages ALTER COLUMN price DROP NOT NULL`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE spa_packages ALTER COLUMN price SET DEFAULT 0`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE spa_reservations ADD COLUMN IF NOT EXISTS room_code VARCHAR(20)`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE spa_reservations ADD COLUMN IF NOT EXISTS guest_name VARCHAR(100)`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE spa_reservations ALTER COLUMN user_id DROP NOT NULL`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS spa_settings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        open_days TEXT[] NOT NULL DEFAULT '{Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday}',
        open_time TIME NOT NULL DEFAULT '09:00',
        close_time TIME NOT NULL DEFAULT '21:00'
      )
    `);
        }
        catch (_) { }
        try {
            await exports.pool.query(`
      INSERT INTO spa_settings (open_days, open_time, close_time)
      SELECT ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], '09:00', '21:00'
      WHERE NOT EXISTS (SELECT 1 FROM spa_settings LIMIT 1)
    `);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE fitness_reservations ADD COLUMN IF NOT EXISTS room_code VARCHAR(20)`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE fitness_reservations ADD COLUMN IF NOT EXISTS guest_name VARCHAR(100)`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE accessibility_requests ADD COLUMN IF NOT EXISTS guest_name VARCHAR(100)`);
        }
        catch (_) { }
        // Menu categories
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS menu_categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
        category VARCHAR(100) NOT NULL,
        name VARCHAR(100),
        description TEXT,
        icon VARCHAR(100),
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Menu items
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id UUID REFERENCES menu_categories(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        description TEXT,
        image_url TEXT,
        is_vegetarian BOOLEAN DEFAULT false,
        is_vegan BOOLEAN DEFAULT false,
        is_gluten_free BOOLEAN DEFAULT false,
        allergens TEXT[],
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Tables
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS tables (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
        table_number VARCHAR(20) NOT NULL,
        capacity INTEGER DEFAULT 2,
        is_active BOOLEAN DEFAULT true
      )
    `);
        // Restaurant reservations
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS restaurant_reservations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
        table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
        guests INTEGER NOT NULL,
        reservation_time TIMESTAMP NOT NULL,
        notes TEXT,
        status VARCHAR(20) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Add guest columns for non-auth reservations (if not exist)
        try {
            await exports.pool.query(`ALTER TABLE restaurant_reservations ADD COLUMN IF NOT EXISTS room_code VARCHAR(20)`);
        }
        catch (_) { }
        try {
            await exports.pool.query(`ALTER TABLE restaurant_reservations ADD COLUMN IF NOT EXISTS guest_name VARCHAR(255)`);
        }
        catch (_) { }
        // Reservation menu items (optional selections)
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS reservation_menu_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        reservation_id UUID REFERENCES restaurant_reservations(id) ON DELETE CASCADE,
        menu_item_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
        quantity INTEGER DEFAULT 1,
        price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Orders
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
        room_code VARCHAR(20),
        total_amount DECIMAL(10,2) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'pending',
        order_type VARCHAR(20) NOT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Order items
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
        menu_item_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        special_requests TEXT
      )
    `);
        // Insert default restaurants
        await exports.pool.query(`
      INSERT INTO restaurants (id, name, type, icon, hours, location, description)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440770'::uuid, 'Azure Ana Restoran', 'Açık Büfe', 'buffet', '07:00 - 22:00', 'Zemin Kat', 'Tüm gün açık büfe hizmeti'),
        ('550e8400-e29b-41d4-a716-446655440771'::uuid, 'Rooftop Bar', 'Bar & Snack', 'glass-cocktail', '16:00 - 01:00', 'Çatı Katı', 'Günbatımı kokteylleri ve atıştırmalıklar'),
        ('550e8400-e29b-41d4-a716-446655440772'::uuid, 'Pool Cafe', 'Hafif Atıştırmalık', 'pool', '10:00 - 18:00', 'Havuz Başı', 'Havuz başı hafif menü')
      ) AS t(id, name, type, icon, hours, location, description)
      WHERE NOT EXISTS (SELECT 1 FROM restaurants LIMIT 1)
    `);
        // ============================================
        // ACCESSIBILITY MODULE TABLES
        // ============================================
        // Accessibility room features
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS accessibility_room_features (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        icon VARCHAR(50) NOT NULL,
        title VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        color VARCHAR(7) DEFAULT '#5D9CE8',
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true
      )
    `);
        // Accessibility map items
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS accessibility_map_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        icon VARCHAR(50) NOT NULL,
        title VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        color VARCHAR(7) DEFAULT '#5D9CE8',
        location VARCHAR(100),
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true
      )
    `);
        // Accessibility services
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS accessibility_services (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        icon VARCHAR(50) NOT NULL,
        description TEXT,
        is_available BOOLEAN DEFAULT true
      )
    `);
        // Accessibility requests
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS accessibility_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        room_code VARCHAR(20) NOT NULL,
        service_id UUID REFERENCES accessibility_services(id) ON DELETE CASCADE,
        notes TEXT,
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Accessibility guides
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS accessibility_guides (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(100) NOT NULL,
        content TEXT NOT NULL,
        category VARCHAR(50) NOT NULL,
        icon VARCHAR(50) DEFAULT 'help-circle',
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true
      )
    `);
        // Complaints & Suggestions
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS complaints (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        room_code VARCHAR(20) NOT NULL,
        guest_name VARCHAR(100),
        type VARCHAR(20) NOT NULL DEFAULT 'complaint',
        subject VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Insert default accessibility room features
        await exports.pool.query(`
      INSERT INTO accessibility_room_features (id, icon, title, description, color, display_order)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440780'::uuid, 'door-open', 'Geniş Kapılar', 'Tekerlekli sandalye erişimine uygun 90cm kapı genişliği', '#5D9CE8', 1),
        ('550e8400-e29b-41d4-a716-446655440781'::uuid, 'human-wheelchair', 'Banyo Tutunma Barları', 'Duş ve tuvalet alanlarında paslanmaz çelik barlar', '#5DE8A3', 2),
        ('550e8400-e29b-41d4-a716-446655440782'::uuid, 'bed-single', 'Düşük Yükseklik Yatak', 'Kolay giriş/çıkış için ayarlanabilir yükseklik', '#E8A85D', 3),
        ('550e8400-e29b-41d4-a716-446655440783'::uuid, 'phone-ring', 'Acil Çağrı Butonu', 'Banyo ve başucunda acil durum çağrı butonu', '#E85D5D', 4),
        ('550e8400-e29b-41d4-a716-446655440784'::uuid, 'eye-off', 'Braille Yönlendirmeler', 'Koridorlarda ve asansörlerde Braille işaretler', '#9D5DE8', 5),
        ('550e8400-e29b-41d4-a716-446655440785'::uuid, 'volume-high', 'İşitme Döngüsü', 'Resepsiyon ve toplantı alanlarında işitme cihazı uyumlu sistem', '#D4A843', 6)
      ) AS t(id, icon, title, description, color, display_order)
      WHERE NOT EXISTS (SELECT 1 FROM accessibility_room_features LIMIT 1)
    `);
        // Insert default accessibility map items
        await exports.pool.query(`
      INSERT INTO accessibility_map_items (id, icon, title, description, color, location, display_order)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440790'::uuid, 'elevator-passenger', 'Asansörler', 'Tüm bloklarda engelli erişimli geniş asansörler', '#5D9CE8', 'Kat: Zemin, 1, 2, 3', 1),
        ('550e8400-e29b-41d4-a716-446655440791'::uuid, 'ramp', 'Rampa Erişimi', 'Otel girişi, havuz ve restorana tekerlekli sandalye rampaları', '#5DE8A3', 'Giriş & Havuz', 2),
        ('550e8400-e29b-41d4-a716-446655440792'::uuid, 'toilet', 'Engelli WC', 'Lobi, restoran ve havuz başı engelli tuvaletleri', '#E8A85D', 'Zemin Kat', 3),
        ('550e8400-e29b-41d4-a716-446655440793'::uuid, 'pool', 'Engelli Havuz Asansörü', 'Ana havuzda tekerlekli sandalye ile suya giriş asansörü', '#5D9CE8', 'Havuz', 4),
        ('550e8400-e29b-41d4-a716-446655440794'::uuid, 'parking', 'Engelli Otopark', 'Ana girişe en yakın 4 adet geniş park alanı', '#9D5DE8', 'Otopark', 5),
        ('550e8400-e29b-41d4-a716-446655440795'::uuid, 'help-circle', 'Bilgi Masası', '7/24 resepsiyonda engelli hizmetleri koordinatörü', '#D4A843', 'Resepsiyon', 6)
      ) AS t(id, icon, title, description, color, location, display_order)
      WHERE NOT EXISTS (SELECT 1 FROM accessibility_map_items LIMIT 1)
    `);
        // Insert default accessibility services
        await exports.pool.query(`
      INSERT INTO accessibility_services (id, name, icon, description)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440800'::uuid, 'Tekerlekli Sandalye Kiralama', 'wheelchair', 'Otel içinde kullanım için tekerlekli sandalye'),
        ('550e8400-e29b-41d4-a716-446655440801'::uuid, 'İşitme Cihazı Desteği', 'hearing-aid', 'İşitme cihazları ve piller'),
        ('550e8400-e29b-41d4-a716-446655440802'::uuid, 'Görme Engelli Rehber', 'account', 'Otel turu ve rehberlik hizmeti'),
        ('550e8400-e29b-41d4-a716-446655440803'::uuid, 'Duş Sandalyesi', 'chair-shower', 'Banyo için duş sandalyesi'),
        ('550e8400-e29b-41d4-a716-446655440804'::uuid, 'Oda İçi Rampa', 'ramp', 'Yatak odası için mobil rampa'),
        ('550e8400-e29b-41d4-a716-446655440805'::uuid, 'Titreşimli Alarm Saati', 'alarm', 'İşitme engelliler için titreşimli alarm')
      ) AS t(id, name, icon, description)
      WHERE NOT EXISTS (SELECT 1 FROM accessibility_services LIMIT 1)
    `);
        // ============================================
        // FAULT MODULE TABLES
        // ============================================
        // Fault categories
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS fault_categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(50) NOT NULL,
        icon VARCHAR(50) DEFAULT 'alert-circle',
        description TEXT,
        is_active BOOLEAN DEFAULT true
      )
    `);
        // Insert default fault categories
        await exports.pool.query(`
      INSERT INTO fault_categories (id, name, icon, description)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440810'::uuid, 'Klima', 'air-conditioner', 'Klima ve iklimlendirme sorunları'),
        ('550e8400-e29b-41d4-a716-446655440811'::uuid, 'TV', 'television', 'Televizyon ve eğlence sistemi sorunları'),
        ('550e8400-e29b-41d4-a716-446655440812'::uuid, 'WiFi', 'wifi', 'İnternet bağlantı sorunları'),
        ('550e8400-e29b-41d4-a716-446655440813'::uuid, 'Elektrik', 'lightning-bolt', 'Elektrik ve aydınlatma sorunları'),
        ('550e8400-e29b-41d4-a716-446655440814'::uuid, 'Su/Tesisat', 'water-pump', 'Su ve tesisat sorunları'),
        ('550e8400-e29b-41d4-a716-446655440815'::uuid, 'Mobilya', 'sofa', 'Mobilya ve dekorasyon sorunları'),
        ('550e8400-e29b-41d4-a716-446655440816'::uuid, 'Diğer', 'dots-horizontal', 'Diğer teknik sorunlar')
      ) AS t(id, name, icon, description)
      WHERE NOT EXISTS (SELECT 1 FROM fault_categories LIMIT 1)
    `);
        // ============================================
        // ROOM SERVICE MENU
        // ============================================
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS room_service_menu (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        category VARCHAR(100) NOT NULL,
        name VARCHAR(200) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL DEFAULT 0,
        icon VARCHAR(100) DEFAULT 'food',
        is_available BOOLEAN DEFAULT true,
        display_order INTEGER DEFAULT 0
      )
    `);
        await exports.pool.query(`
      INSERT INTO room_service_menu (id, name, category, description, price, icon, display_order)
      SELECT * FROM (VALUES
        -- Yiyecekler
        ('550e8400-e29b-41d4-a716-446655440a01'::uuid, 'Izgara Köfte',     'Yiyecekler', 'Izgara köfte, patates kızartması ve garnitür ile', 185.00, 'food', 1),
        ('550e8400-e29b-41d4-a716-446655440a02'::uuid, 'Tavuk Şiş',       'Yiyecekler', 'Tavuk şiş, pilav ve salata ile', 165.00, 'food', 2),
        ('550e8400-e29b-41d4-a716-446655440a03'::uuid, 'Makarna Bolognese','Yiyecekler', 'Kıymalı bolonez soslu makarna', 140.00, 'food', 3),
        ('550e8400-e29b-41d4-a716-446655440a04'::uuid, 'Karışık Pizza',   'Yiyecekler', 'Sucuklu, mantarlı, biberli karışık pizza', 175.00, 'food', 4),
        ('550e8400-e29b-41d4-a716-446655440a05'::uuid, 'Club Sandviç',    'Yiyecekler', 'Tavuk, marul, domates, mayonez ile club sandviç', 120.00, 'food', 5),
        ('550e8400-e29b-41d4-a716-446655440a06'::uuid, 'Patates Kızartması','Yiyecekler', 'Çıtır patates kızartması, ketçap ve mayonez ile', 75.00, 'food', 6),
        -- İçecekler
        ('550e8400-e29b-41d4-a716-446655440a10'::uuid, 'Şampanya',        'İçecekler', 'Soğutulmuş Fransız şampanyası (kadeh)', 250.00, 'champagne', 1),
        ('550e8400-e29b-41d4-a716-446655440a11'::uuid, 'Kırmızı Şarap',   'İçecekler', 'Kadeh kırmızı şarap (Şili)', 180.00, 'wine', 2),
        ('550e8400-e29b-41d4-a716-446655440a12'::uuid, 'Beyaz Şarap',     'İçecekler', 'Kadeh beyaz şarap (Ege)', 180.00, 'wine', 3),
        ('550e8400-e29b-41d4-a716-446655440a13'::uuid, 'Türk Kahvesi',    'İçecekler', 'Bol köpüklü Türk kahvesi', 75.00, 'coffee', 4),
        ('550e8400-e29b-41d4-a716-446655440a14'::uuid, 'Filtre Kahve',    'İçecekler', 'American filter kahve', 85.00, 'coffee', 5),
        ('550e8400-e29b-41d4-a716-446655440a15'::uuid, 'Çay',             'İçecekler', 'Demlik çay, 2 kişilik', 50.00, 'tea', 6),
        ('550e8400-e29b-41d4-a716-446655440a16'::uuid, 'Portakal Suyu',   'İçecekler', 'Taze sıkılmış portakal suyu', 65.00, 'fruit-water', 7),
        ('550e8400-e29b-41d4-a716-446655440a17'::uuid, 'Maden Suyu',      'İçecekler', 'Doğal maden suyu', 45.00, 'water', 8),
        ('550e8400-e29b-41d4-a716-446655440a18'::uuid, 'Su',              'İçecekler', 'İçme suyu 1.5L', 25.00, 'water', 9),
        -- Atıştırmalıklar
        ('550e8400-e29b-41d4-a716-446655440a20'::uuid, 'Meyve Tabağı',    'Atıştırmalıklar', 'Mevsim meyveleri tabağı', 110.00, 'fruit-grapes', 1),
        ('550e8400-e29b-41d4-a716-446655440a21'::uuid, 'Kuru Yemiş',      'Atıştırmalıklar', 'Karışık kuru yemiş tabağı', 85.00, 'seed', 2),
        ('550e8400-e29b-41d4-a716-446655440a22'::uuid, 'Peynir Tabağı',   'Atıştırmalıklar', 'İtalyan peynirleri, zeytin, kraker', 150.00, 'cheese', 3),
        ('550e8400-e29b-41d4-a716-446655440a23'::uuid, 'Cips',            'Atıştırmalıklar', 'Patates cipsi çeşitleri', 45.00, 'food', 4),
        -- Kahvaltı
        ('550e8400-e29b-41d4-a716-446655440a30'::uuid, 'Serpme Kahvaltı', 'Kahvaltı', 'Zengin serpme kahvaltı (2 kişilik)', 350.00, 'food', 1),
        ('550e8400-e29b-41d4-a716-446655440a31'::uuid, 'Kahvaltı Tabağı', 'Kahvaltı', 'Sahanda yumurta, sosis, peynir, zeytin', 175.00, 'egg', 2),
        ('550e8400-e29b-41d4-a716-446655440a32'::uuid, 'Menemen',         'Kahvaltı', 'Domates, biberli menemen', 135.00, 'food', 3),
        ('550e8400-e29b-41d4-a716-446655440a33'::uuid, 'Pankek',          'Kahvaltı', 'Ballı ve meyveli pankek (4 adet)', 120.00, 'food', 4)
      ) AS t(id, name, category, description, price, icon, display_order)
      WHERE NOT EXISTS (SELECT 1 FROM room_service_menu LIMIT 1)
    `);
        // ============================================
        // ROOM SERVICE ORDERS (F&B)
        // ============================================
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS room_service_orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        room_code VARCHAR(20) NOT NULL,
        items JSONB NOT NULL DEFAULT '[]',
        notes TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        assigned_to UUID REFERENCES users(id),
        completed_by UUID REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        try {
            await exports.pool.query(`ALTER TABLE room_service_orders ADD COLUMN IF NOT EXISTS completed_by UUID REFERENCES users(id)`);
        }
        catch (e) { }
        // ============================================
        // STAFF RATINGS
        // ============================================
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS staff_ratings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        service_request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
        staff_id UUID REFERENCES users(id) ON DELETE CASCADE,
        guest_room_code VARCHAR(20) NOT NULL,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(service_request_id)
      )
    `);
        // ============================================
        // NOTIFICATIONS (staff)
        // ============================================
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        body TEXT,
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // ============================================
        // GUEST NOTIFICATIONS
        // ============================================
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS guest_notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        room_code VARCHAR(20) NOT NULL,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        body TEXT,
        related_entity_type VARCHAR(50),
        related_entity_id VARCHAR(50),
        staff_id UUID REFERENCES users(id) ON DELETE SET NULL,
        staff_name VARCHAR(255),
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        await exports.pool.query(`
      CREATE INDEX IF NOT EXISTS idx_guest_notifications_room ON guest_notifications(room_code)
    `);
        // ============================================
        // DEVICE TOKENS (for push notifications)
        // ============================================
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS device_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        room_code VARCHAR(20) NOT NULL,
        token TEXT NOT NULL UNIQUE,
        platform VARCHAR(10),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Hotel settings (key-value store for admin configuration)
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS hotel_settings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        key VARCHAR(100) UNIQUE NOT NULL,
        value TEXT,
        type VARCHAR(20) DEFAULT 'text',
        category VARCHAR(50) DEFAULT 'general',
        label VARCHAR(200),
        description TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Insert default settings if empty
        const existing = await exports.pool.query('SELECT COUNT(*) FROM hotel_settings');
        if (parseInt(existing.rows[0].count) === 0) {
            const defaults = [
                ['hotel_name', 'Azure Resort & Spa', 'text', 'general', 'Otel Adı', 'Otel adı (fatura, bildirimlerde görünür)'],
                ['hotel_address', 'Akdeniz Mahallesi, Sahil Caddesi No:1, Antalya', 'text', 'general', 'Adres', 'Otel adresi'],
                ['hotel_phone', '+90 242 555 0123', 'text', 'general', 'Telefon', 'Otel telefon numarası'],
                ['hotel_email', 'info@azureresort.com', 'text', 'general', 'E-posta', 'Otel e-posta adresi'],
                ['hotel_website', 'https://azureresort.com', 'text', 'general', 'Web Sitesi', 'Otel web sitesi'],
                ['checkin_time', '14:00', 'text', 'general', 'Giriş Saati', 'Standart giriş saati'],
                ['checkout_time', '12:00', 'text', 'general', 'Çıkış Saati', 'Standart çıkış saati'],
                ['tax_rate', '18', 'text', 'general', 'KDV Oranı (%)', 'Vergi oranı yüzde olarak'],
                ['currency', '₺', 'text', 'general', 'Para Birimi', 'Varsayılan para birimi sembolü'],
                ['breakfast_hours', '07:00 - 10:30', 'text', 'general', 'Kahvaltı Saatleri', 'Kahvaltı servis saatleri'],
                ['pool_hours', '08:00 - 20:00', 'text', 'general', 'Havuz Saatleri', 'Havuz kullanım saatleri'],
                ['wifi_ssid', 'Azure Resort Guest', 'text', 'general', 'WiFi SSID', 'Misafir WiFi ağ adı'],
                ['wifi_password', 'welcome2025', 'text', 'general', 'WiFi Şifresi', 'Misafir WiFi şifresi'],
                ['max_guests_per_room', '4', 'text', 'general', 'Oda Başı Max. Kişi', 'Bir odada kalabilecek maksimum kişi sayısı'],
                ['early_checkin_fee', '50', 'text', 'general', 'Erken Giriş Ücreti (₺)', 'Erken giriş ücreti'],
                ['late_checkout_fee', '75', 'text', 'general', 'Geç Çıkış Ücreti (₺)', 'Geç çıkış ücreti'],
                ['default_room_price', '2500', 'text', 'general', 'Varsayılan Oda Fiyatı (₺)', 'Yeni odalar için varsayılan fiyat'],
            ];
            for (const d of defaults) {
                await exports.pool.query(`INSERT INTO hotel_settings (key, value, type, category, label, description) VALUES ($1,$2,$3,$4,$5,$6)`, d);
            }
        }
        // Room sync cache (mirrors SQL Server RmosFront room data)
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS room_sync_cache (
        room_no VARCHAR(20) PRIMARY KEY,
        status_code VARCHAR(10),
        status_label VARCHAR(100),
        konum_code VARCHAR(10),
        konum_label VARCHAR(100),
        yatak_code VARCHAR(10),
        yatak_label VARCHAR(100),
        bolge_code VARCHAR(10),
        bolge_label VARCHAR(100),
        manzara_code VARCHAR(10),
        manzara_label VARCHAR(100),
        guest_name VARCHAR(255),
        checkin TIMESTAMP,
        checkout TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Taxi companies table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS taxi_companies (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        driver_name VARCHAR(255),
        plate_number VARCHAR(50),
        vehicle_model VARCHAR(255),
        is_available BOOLEAN DEFAULT true,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Taxi requests table
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS taxi_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        room_code VARCHAR(50) NOT NULL,
        guest_name VARCHAR(255),
        phone VARCHAR(50),
        taxi_company_id UUID REFERENCES taxi_companies(id) ON DELETE SET NULL,
        pickup_location VARCHAR(255) DEFAULT 'Hotel',
        destination VARCHAR(255),
        pickup_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(20) DEFAULT 'pending',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ Veritabanı tabloları ve örnek veriler hazır');
    }
    catch (err) {
        console.error('❌ Veritabanı hatası:', err);
    }
};
exports.initDB = initDB;
//# sourceMappingURL=db.js.map