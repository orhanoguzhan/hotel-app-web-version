"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = __importDefault(require("../config/database"));
const initializeDatabase = async () => {
    try {
        // Create users table
        await database_1.default.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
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
        // Create services table
        await database_1.default.query(`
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
        // Create service_requests table
        await database_1.default.query(`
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
        // Insert sample services
        await database_1.default.query(`
      INSERT INTO services (id, name, category, description, icon, available)
      SELECT * FROM (VALUES
        ('550e8400-e29b-41d4-a716-446655440001', 'Room Cleaning', 'Housekeeping', 'Professional room cleaning service', 'broom', true),
        ('550e8400-e29b-41d4-a716-446655440002', 'Room Service', 'Food & Beverage', 'In-room dining service', 'food', true),
        ('550e8400-e29b-41d4-a716-446655440003', 'Spa Services', 'Wellness', 'Relaxing spa treatments', 'spa', true),
        ('550e8400-e29b-41d4-a716-446655440004', 'Maintenance', 'Maintenance', 'Equipment and facility repairs', 'wrench', true),
        ('550e8400-e29b-41d4-a716-446655440005', 'Concierge', 'Concierge', 'Concierge assistance', 'help', true)
      ) AS t(id, name, category, description, icon, available)
      WHERE NOT EXISTS (SELECT 1 FROM services LIMIT 1)
    `);
        console.log('Database initialized successfully');
    }
    catch (error) {
        console.error('Database initialization error:', error);
    }
};
exports.default = initializeDatabase;
//# sourceMappingURL=init.js.map