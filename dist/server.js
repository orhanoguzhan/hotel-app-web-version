"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const db_1 = require("./config/db");
const faults_1 = __importDefault(require("./routes/faults"));
const auth_1 = __importDefault(require("./routes/auth"));
const services_1 = __importDefault(require("./routes/services"));
const events_1 = __importDefault(require("./routes/events"));
const hotel_1 = __importDefault(require("./routes/hotel"));
const housekeeping_1 = __importDefault(require("./routes/housekeeping"));
const invoices_1 = __importDefault(require("./routes/invoices"));
const reports_1 = __importDefault(require("./routes/reports"));
const users_1 = __importDefault(require("./routes/users"));
const weather_1 = __importDefault(require("./routes/weather"));
const fitness_1 = __importDefault(require("./routes/fitness"));
const accessibility_1 = __importDefault(require("./routes/accessibility"));
const restaurant_1 = __importDefault(require("./routes/restaurant"));
const roomServiceMenu_1 = __importDefault(require("./routes/roomServiceMenu"));
const adminRoomServiceMenu_1 = __importDefault(require("./routes/adminRoomServiceMenu"));
const fnb_1 = __importDefault(require("./routes/fnb"));
const ratings_1 = __importDefault(require("./routes/ratings"));
const spa_1 = __importDefault(require("./routes/spa"));
const taxi_1 = __importDefault(require("./routes/taxi"));
const complaints_1 = __importDefault(require("./routes/complaints"));
const settings_1 = __importDefault(require("./routes/settings"));
const sync_1 = __importDefault(require("./routes/sync"));
const admin_1 = __importDefault(require("./routes/admin"));
const qr_1 = __importDefault(require("./routes/qr"));
const reservations_1 = __importDefault(require("./routes/reservations"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const auth_2 = require("./middleware/auth");
const rateLimit_1 = require("./middleware/rateLimit");
const services_2 = require("./controllers/services");
const helmet_1 = __importDefault(require("helmet"));
const seed_staff_users_1 = require("./migrations/seed_staff_users");
const init_admin_1 = require("./migrations/init_admin");
const createRestaurantTables_1 = require("./migrations/createRestaurantTables");
const Sync_1 = require("./models/Sync");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
const isProduction = process.env.NODE_ENV === 'production';
if (isProduction) {
    app.set('trust proxy', 1);
}
const corsOptions = {
    origin: isProduction
        ? ['https://your-frontend-domain.vercel.app', 'https://*.railway.app']
        : ['http://localhost:3000', 'http://localhost:8081', 'http://10.0.2.2:3000', 'http://10.0.2.2:3001', 'http://localhost:3001'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true,
};
app.use((0, cors_1.default)(corsOptions));
// FIX: CSP connectSrc must allow same-origin API calls from the admin panel
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
        useDefaults: false,
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            scriptSrcAttr: null,
            styleSrc: ["'self'", 'https:', "'unsafe-inline'"],
            imgSrc: ["'self'", 'data:', 'blob:'],
            connectSrc: ["'self'"],
            baseUri: ["'self'"],
            fontSrc: ["'self'", "https:", "data:"],
            formAction: ["'self'"],
            frameAncestors: ["'self'"],
            objectSrc: ["'none'"],
        },
    },
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
app.use('/api', rateLimit_1.rateLimit);
app.use('/api/faults', faults_1.default);
app.use('/api/auth', auth_1.default);
// Guest-facing routes – placed before the services router so they take priority
app.get('/api/services/requests-by-room/:roomCode', services_2.getRequestsByRoom);
app.delete('/api/services/requests-by-room/:roomCode/:requestId', services_2.deleteGuestRequest);
app.use('/api/services', services_1.default);
app.use('/api/events', events_1.default);
app.use('/api/hotel', hotel_1.default);
app.use('/api/housekeeping', housekeeping_1.default);
app.use('/api/invoices', invoices_1.default);
app.use('/api/reports', reports_1.default);
app.use('/api/users', users_1.default);
app.use('/api/weather', weather_1.default);
app.use('/api/fitness', fitness_1.default);
app.use('/api/accessibility', accessibility_1.default);
app.use('/api/restaurant', restaurant_1.default);
app.use('/api/room-service-menu', roomServiceMenu_1.default);
app.use('/api/admin/room-service', adminRoomServiceMenu_1.default);
app.use('/api/fnb', fnb_1.default);
app.use('/api/spa', spa_1.default);
app.use('/api/taxi', taxi_1.default);
app.use('/api/complaints', complaints_1.default);
app.use('/api/settings', settings_1.default);
app.use('/api/admin', admin_1.default);
app.use('/api/reservations', reservations_1.default);
app.use('/api/notifications', notifications_1.default);
app.use('/api/sync', sync_1.default);
app.use('/api/ratings', ratings_1.default);
app.use('/api/qr', qr_1.default);
// ─── FIX: Admin panel static serving ───────────────────────────────────────
// PROBLEM: express.static({ redirect: true } default) redirects /admin → /admin/
// which the browser re-requests as /admin/? (with trailing slash becoming query).
// FIX: disable the redirect and add an explicit SPA catch-all route.
const adminPublicPath = path_1.default.join(__dirname, '../public/admin');
app.use('/admin', express_1.default.static(adminPublicPath, {
    redirect: false, // KEY: prevents /admin → /admin/ 301 redirect
}));
// SPA catch-all: serve index.html for /admin and any /admin/* path so that
// direct navigation and browser refresh work correctly
app.get(['/admin', '/admin/*splat'], (_req, res) => {
    res.sendFile(path_1.default.join(adminPublicPath, 'index.html'));
});
// ────────────────────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});
app.use(auth_2.errorHandler);
app.listen(PORT, async () => {
    console.log(`🚀 Sunucu çalışıyor: http://localhost:${PORT}`);
    console.log(`🎛️  Admin panel:     http://localhost:${PORT}/admin`);
    await (0, db_1.initDB)();
    await (0, seed_staff_users_1.seedStaffUsers)();
    await (0, init_admin_1.seedAdminUser)();
    await (0, createRestaurantTables_1.createRestaurantTables)();
    await (0, createRestaurantTables_1.seedRestaurantData)();
    // Background SQL Server → PostgreSQL sync every 15 seconds
    setInterval(async () => {
        try {
            await Sync_1.SyncModel.syncRoomsToPostgres();
        }
        catch (_) { /* SQL Server unreachable */ }
    }, 15000);
});
//# sourceMappingURL=server.js.map