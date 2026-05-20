"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../middleware/upload");
const faults_1 = require("../controllers/faults");
const router = (0, express_1.Router)();
// Public routes - no auth required (guests can submit faults, check categories)
router.post('/', upload_1.upload.single('photo'), faults_1.createFault);
router.get('/categories', faults_1.getCategories);
router.get('/room/:roomId', faults_1.getFaultsByRoom);
router.get('/:id', faults_1.getFaultById);
// Protected routes - auth required (staff/admin operations)
router.get('/', auth_1.authMiddleware, faults_1.getFaults);
router.get('/statistics', auth_1.authMiddleware, faults_1.getStatistics);
router.put('/:id', auth_1.authMiddleware, faults_1.updateFault);
router.patch('/:id/status', auth_1.authMiddleware, faults_1.updateFaultStatus);
router.delete('/:id', auth_1.authMiddleware, faults_1.deleteFault);
router.get('/:id/logs', auth_1.authMiddleware, faults_1.getFaultLogs);
exports.default = router;
//# sourceMappingURL=faults.js.map