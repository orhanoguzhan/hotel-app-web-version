"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const taxi_1 = require("../controllers/taxi");
const router = (0, express_1.Router)();
// Guest-facing: list available companies + create request
router.get('/companies', taxi_1.getCompanies);
router.post('/requests', taxi_1.createRequest);
router.get('/requests/room/:roomCode', taxi_1.getRequestsByRoom);
// Admin/staff: full CRUD
router.get('/admin/companies', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.getCompanies);
router.get('/admin/companies/:id', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.getCompany);
router.post('/admin/companies', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.createCompany);
router.put('/admin/companies/:id', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.updateCompany);
router.delete('/admin/companies/:id', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.deleteCompany);
router.get('/admin/requests', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.getRequests);
router.put('/admin/requests/:id/status', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.updateRequestStatus);
router.put('/admin/requests/:id/assign', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.assignCompany);
router.delete('/admin/requests/:id', auth_1.authMiddleware, admin_1.staffMiddleware, taxi_1.deleteRequest);
exports.default = router;
//# sourceMappingURL=taxi.js.map