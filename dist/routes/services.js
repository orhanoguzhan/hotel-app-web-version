"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const services_1 = require("../controllers/services");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Public routes - no auth required (guests can list services and create requests)
router.get('/services', services_1.getServices);
router.post('/requests', services_1.createServiceRequest);
router.get('/requests-by-room/:roomCode', services_1.getRequestsByRoom);
// Protected routes - auth required (staff/admin operations)
router.get('/', auth_1.authMiddleware, services_1.getServices);
router.get('/requests', auth_1.authMiddleware, services_1.getUserRequests);
router.post('/', auth_1.authMiddleware, services_1.createService);
router.put('/:id', auth_1.authMiddleware, services_1.updateService);
router.delete('/:id', auth_1.authMiddleware, services_1.deleteService);
router.put('/requests/:id', auth_1.authMiddleware, services_1.updateRequestStatus);
router.get('/all-requests', auth_1.authMiddleware, services_1.getAllRequests);
router.delete('/requests/:id', auth_1.authMiddleware, services_1.deleteRequest);
exports.default = router;
//# sourceMappingURL=services.js.map