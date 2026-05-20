"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const spa_1 = require("../controllers/spa");
const router = (0, express_1.Router)();
// Public routes (guests can view, no auth needed)
router.get('/packages', spa_1.getPackages);
router.get('/therapists', spa_1.getTherapists);
router.get('/availability', spa_1.getAvailability);
router.get('/settings', spa_1.getSettings);
router.post('/reserve', spa_1.createReservation);
// User-specific (requires auth)
router.get('/reservations', auth_1.authMiddleware, spa_1.getUserReservations);
router.get('/bookings', auth_1.authMiddleware, spa_1.getUserReservations);
router.patch('/reservations/:id/cancel', auth_1.authMiddleware, spa_1.cancelReservation);
// Package CRUD (admin)
router.post('/packages', auth_1.adminMiddleware, spa_1.createPackage);
router.put('/packages/:id', auth_1.adminMiddleware, spa_1.updatePackage);
router.delete('/packages/:id', auth_1.adminMiddleware, spa_1.deletePackage);
router.put('/settings', auth_1.adminMiddleware, spa_1.updateSettings);
// Therapist CRUD (admin)
router.post('/therapists', auth_1.adminMiddleware, spa_1.createTherapist);
router.put('/therapists/:id', auth_1.adminMiddleware, spa_1.updateTherapist);
router.delete('/therapists/:id', auth_1.adminMiddleware, spa_1.deleteTherapist);
// Admin: reservations & accounting
router.get('/admin/reservations', auth_1.adminMiddleware, spa_1.getAllReservations);
router.get('/admin/accounting', auth_1.adminMiddleware, spa_1.getSpaAccounting);
router.put('/reservations/:id/status', auth_1.adminMiddleware, spa_1.updateReservationStatus);
router.delete('/reservations/:id', auth_1.adminMiddleware, spa_1.deleteReservation);
exports.default = router;
//# sourceMappingURL=spa.js.map