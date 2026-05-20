"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedRestaurantData = exports.createRestaurantTables = void 0;
const database_1 = __importDefault(require("../config/database"));
const createRestaurantTables = async () => {
    try {
        console.log('Creating restaurant tables...');
        // Create restaurants table
        await database_1.default.query(`
      CREATE TABLE IF NOT EXISTS restaurants (
        id UUID PRIMARY KEY,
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
        // Create menu_categories table
        await database_1.default.query(`
      CREATE TABLE IF NOT EXISTS menu_categories (
        id UUID PRIMARY KEY,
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
        // Create menu_items table
        await database_1.default.query(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id UUID PRIMARY KEY,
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
        // Add missing columns to existing menu_items table (safe migration)
        await database_1.default.query(`
      ALTER TABLE menu_items
        ADD COLUMN IF NOT EXISTS image_url TEXT,
        ADD COLUMN IF NOT EXISTS is_gluten_free BOOLEAN DEFAULT false,
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    `).catch(() => { });
        // Add missing columns to menu_categories table
        await database_1.default.query(`
      ALTER TABLE menu_categories
        ADD COLUMN IF NOT EXISTS name VARCHAR(100),
        ADD COLUMN IF NOT EXISTS description TEXT,
        ADD COLUMN IF NOT EXISTS icon VARCHAR(100),
        ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    `).catch(() => { });
        // Sync name column from category column if needed
        await database_1.default.query(`
      UPDATE menu_categories SET name = category WHERE name IS NULL AND category IS NOT NULL
    `).catch(() => { });
        // Add missing updated_at to restaurants
        await database_1.default.query(`
      ALTER TABLE restaurants
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    `).catch(() => { });
        // Add pricing_type column
        await database_1.default.query(`
      ALTER TABLE restaurants
        ADD COLUMN IF NOT EXISTS pricing_type VARCHAR(20) DEFAULT 'paid'
    `).catch(() => { });
        // Set default for existing rows
        await database_1.default.query(`
      UPDATE restaurants SET pricing_type = 'paid' WHERE pricing_type IS NULL
    `).catch(() => { });
        // Create restaurant_reservations table
        await database_1.default.query(`
      CREATE TABLE IF NOT EXISTS restaurant_reservations (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL,
        restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
        table_id UUID,
        guests INTEGER NOT NULL,
        reservation_time TIMESTAMP NOT NULL,
        notes TEXT,
        status VARCHAR(20) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log('Restaurant tables created successfully');
    }
    catch (error) {
        console.error('Error creating restaurant tables:', error);
        throw error;
    }
};
exports.createRestaurantTables = createRestaurantTables;
const seedRestaurantData = async () => {
    try {
        console.log('Seeding restaurant data...');
        // Insert sample restaurants
        const restaurants = [
            {
                id: '550e8400-e29b-41d4-a716-446655440200',
                name: 'Azure Ana Restoran',
                type: 'Açık Büfe',
                description: 'Klasik Türk mutfağı ve uluslararası lezzetler',
                icon: 'buffet',
                hours: '07:00 - 22:00',
                location: 'Zemin Kat',
                open_time: '07:00', close_time: '22:00',
                open_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440201',
                name: 'Rooftop Bar',
                type: 'Bar & Snack',
                description: 'Şehrin manzarası eşliğinde kokteyller ve atıştırmalıklar',
                icon: 'glass-cocktail',
                hours: '16:00 - 01:00',
                location: 'Çatı Katı',
                open_time: '16:00', close_time: '01:00',
                open_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440202',
                name: 'Pool Cafe',
                type: 'Hafif Atıştırmalık',
                description: 'Havuz başında ferahlatıcı içecekler ve hafif yemekler',
                icon: 'pool',
                hours: '10:00 - 18:00',
                location: 'Havuz Başı',
                open_time: '10:00', close_time: '18:00',
                open_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            }
        ];
        for (const restaurant of restaurants) {
            await database_1.default.query(`
        INSERT INTO restaurants (id, name, type, icon, hours, location, description, open_time, close_time, open_days)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (id) DO UPDATE SET open_time = EXCLUDED.open_time, close_time = EXCLUDED.close_time, open_days = EXCLUDED.open_days
      `, [restaurant.id, restaurant.name, restaurant.type, restaurant.icon, restaurant.hours, restaurant.location, restaurant.description, restaurant.open_time, restaurant.close_time, restaurant.open_days]);
        }
        // Insert sample menu categories
        const categories = [
            {
                id: '550e8400-e29b-41d4-a716-446655440210',
                restaurant_id: '550e8400-e29b-41d4-a716-446655440200',
                category: 'Ana Yemekler',
                display_order: 1
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440211',
                restaurant_id: '550e8400-e29b-41d4-a716-446655440200',
                category: 'Çorbalar',
                display_order: 2
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440212',
                restaurant_id: '550e8400-e29b-41d4-a716-446655440200',
                category: 'Salatalar',
                display_order: 3
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440213',
                restaurant_id: '550e8400-e29b-41d4-a716-446655440200',
                category: 'Tatlılar',
                display_order: 4
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440214',
                restaurant_id: '550e8400-e29b-41d4-a716-446655440200',
                category: 'İçecekler',
                display_order: 5
            }
        ];
        for (const category of categories) {
            await database_1.default.query(`
        INSERT INTO menu_categories (id, restaurant_id, category, display_order)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (id) DO NOTHING
      `, [category.id, category.restaurant_id, category.category, category.display_order]);
        }
        // Insert sample menu items
        const menuItems = [
            {
                id: '550e8400-e29b-41d4-a716-446655440220',
                category_id: '550e8400-e29b-41d4-a716-446655440210',
                name: 'Izgara Köfte',
                description: 'El yapımı köfte, pilav ve salata ile servis edilir',
                price: 85.00,
                is_vegetarian: false,
                is_vegan: false,
                is_gluten_free: false,
                allergens: ['gluten', 'et']
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440221',
                category_id: '550e8400-e29b-41d4-a716-446655440210',
                name: 'Tavuk Şiş',
                description: 'Marine edilmiş tavuk şiş, sebze ve pilav ile',
                price: 75.00,
                is_vegetarian: false,
                is_vegan: false,
                is_gluten_free: false,
                allergens: ['gluten']
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440222',
                category_id: '550e8400-e29b-41d4-a716-446655440211',
                name: 'Mercimek Çorbası',
                description: 'Geleneksel kırmızı mercimek çorbası, ekmek ile',
                price: 25.00,
                is_vegetarian: true,
                is_vegan: true,
                allergens: []
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440223',
                category_id: '550e8400-e29b-41d4-a716-446655440212',
                name: 'Çoban Salata',
                description: 'Domates, salatalık, soğan, biber ve zeytinyağı',
                price: 35.00,
                is_vegetarian: true,
                is_vegan: true,
                allergens: []
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440224',
                category_id: '550e8400-e29b-41d4-a716-446655440213',
                name: 'Baklava',
                description: 'Antep fıstıklı geleneksel baklava',
                price: 45.00,
                is_vegetarian: true,
                is_vegan: false,
                allergens: ['gluten', 'fındık', 'süt']
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440225',
                category_id: '550e8400-e29b-41d4-a716-446655440214',
                name: 'Türk Kahvesi',
                description: 'Geleneksel Türk kahvesi',
                price: 15.00,
                is_vegetarian: true,
                is_vegan: true,
                allergens: []
            }
        ];
        for (const item of menuItems) {
            await database_1.default.query(`
        INSERT INTO menu_items (id, category_id, name, description, price, is_vegetarian, is_vegan, allergens)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO NOTHING
      `, [
                item.id, item.category_id, item.name, item.description, item.price,
                item.is_vegetarian, item.is_vegan, item.allergens
            ]);
        }
        console.log('Restaurant data seeded successfully');
    }
    catch (error) {
        console.error('Error seeding restaurant data:', error);
        throw error;
    }
};
exports.seedRestaurantData = seedRestaurantData;
//# sourceMappingURL=createRestaurantTables.js.map