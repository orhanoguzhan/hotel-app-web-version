import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { initDB } from './config/db';
import faultRoutes from './routes/faults';
import authRoutes from './routes/auth';
import servicesRoutes from './routes/services';
import eventsRoutes from './routes/events';
import hotelRoutes from './routes/hotel';
import housekeepingRoutes from './routes/housekeeping';
import invoicesRoutes from './routes/invoices';
import reportsRoutes from './routes/reports';
import usersRoutes from './routes/users';
import weatherRoutes from './routes/weather';
import fitnessRoutes from './routes/fitness';
import accessibilityRoutes from './routes/accessibility';
import restaurantRoutes from './routes/restaurant';
import roomServiceMenuRoutes from './routes/roomServiceMenu';
import adminRoomServiceMenuRoutes from './routes/adminRoomServiceMenu';
import fnbRoutes from './routes/fnb';
import ratingsRoutes from './routes/ratings';
import spaRoutes from './routes/spa';
import taxiRoutes from './routes/taxi';
import complaintsRoutes from './routes/complaints';
import settingsRoutes from './routes/settings';
import syncRoutes from './routes/sync';
import adminRoutes from './routes/admin';
import qrRoutes from './routes/qr';
import reservationsRoutes from './routes/reservations';
import notificationsRoutes from './routes/notifications';
import { errorHandler } from './middleware/auth';
import { rateLimit } from './middleware/rateLimit';
import { getRequestsByRoom, deleteGuestRequest } from './controllers/services';
import helmet from 'helmet';
import { seedStaffUsers } from './migrations/seed_staff_users';
import { seedAdminUser } from './migrations/init_admin';
import { createRestaurantTables, seedRestaurantData } from './migrations/createRestaurantTables';
import { SyncModel } from './models/Sync';

dotenv.config();

const app = express();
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

app.use(cors(corsOptions));

// FIX: CSP connectSrc must allow same-origin API calls from the admin panel
app.use(helmet({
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

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api', rateLimit);

app.use('/api/faults', faultRoutes);
app.use('/api/auth', authRoutes);
// Guest-facing routes – placed before the services router so they take priority
app.get('/api/services/requests-by-room/:roomCode', getRequestsByRoom);
app.delete('/api/services/requests-by-room/:roomCode/:requestId', deleteGuestRequest);

app.use('/api/services', servicesRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/hotel', hotelRoutes);
app.use('/api/housekeeping', housekeepingRoutes);
app.use('/api/invoices', invoicesRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/fitness', fitnessRoutes);
app.use('/api/accessibility', accessibilityRoutes);
app.use('/api/restaurant', restaurantRoutes);
app.use('/api/room-service-menu', roomServiceMenuRoutes);
app.use('/api/admin/room-service', adminRoomServiceMenuRoutes);
app.use('/api/fnb', fnbRoutes);
app.use('/api/spa', spaRoutes);
app.use('/api/taxi', taxiRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reservations', reservationsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/ratings', ratingsRoutes);
app.use('/api/qr', qrRoutes);

// ─── FIX: Admin panel static serving ───────────────────────────────────────
// PROBLEM: express.static({ redirect: true } default) redirects /admin → /admin/
// which the browser re-requests as /admin/? (with trailing slash becoming query).
// FIX: disable the redirect and add an explicit SPA catch-all route.
const adminPublicPath = path.join(__dirname, '../public/admin');

app.use('/admin', express.static(adminPublicPath, {
  redirect: false, // KEY: prevents /admin → /admin/ 301 redirect
}));

// SPA catch-all: serve index.html for /admin and any /admin/* path so that
// direct navigation and browser refresh work correctly
app.get(['/admin', '/admin/*splat'], (_req, res) => {
  res.sendFile(path.join(adminPublicPath, 'index.html'));
});
// ────────────────────────────────────────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(PORT, async () => {
  console.log(`🚀 Sunucu çalışıyor: http://localhost:${PORT}`);
  console.log(`🎛️  Admin panel:     http://localhost:${PORT}/admin`);
  await initDB();
  await seedStaffUsers();
  await seedAdminUser();
  await createRestaurantTables();
  await seedRestaurantData();

  // Background SQL Server → PostgreSQL sync every 15 seconds
  setInterval(async () => {
    try {
      await SyncModel.syncRoomsToPostgres();
    } catch (_) { /* SQL Server unreachable */ }
  }, 15000);
});
