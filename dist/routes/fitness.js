"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const fitness_1 = require("../controllers/fitness");
const router = (0, express_1.Router)();
// Public routes (guests can view, no auth needed)
router.get('/equipment', fitness_1.getEquipment);
router.get('/classes', fitness_1.getClasses);
router.get('/capacity', fitness_1.getCapacity);
router.get('/instructors', (_req, res) => res.json({ data: [] }));
router.post('/reserve', fitness_1.reserveClass);
// User-specific (requires auth)
router.get('/reservations', auth_1.authMiddleware, fitness_1.getUserReservations);
router.get('/bookings', auth_1.authMiddleware, fitness_1.getUserReservations);
// Admin reservations & accounting
router.get('/admin/reservations', auth_1.adminMiddleware, fitness_1.getAllReservations);
router.get('/admin/accounting', auth_1.adminMiddleware, fitness_1.getFitnessAccounting);
// Admin only
router.post('/categories', auth_1.adminMiddleware, fitness_1.createCategory);
router.put('/categories/:id', auth_1.adminMiddleware, fitness_1.updateCategory);
router.delete('/categories/:id', auth_1.adminMiddleware, fitness_1.deleteCategory);
router.post('/classes', auth_1.adminMiddleware, fitness_1.createClass);
router.put('/classes/:id', auth_1.adminMiddleware, fitness_1.updateClass);
router.delete('/classes/:id', auth_1.adminMiddleware, fitness_1.deleteClass);
exports.default = router;
//# sourceMappingURL=fitness.js.map