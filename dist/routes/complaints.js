"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const complaints_1 = require("../controllers/complaints");
const router = (0, express_1.Router)();
// Guest routes - no auth needed (guests use room_code)
router.post('/request', complaints_1.createRequest);
router.get('/requests/:roomCode', complaints_1.getRoomRequests);
// Admin routes - requires staff+
router.get('/admin/requests', auth_1.authMiddleware, admin_1.staffMiddleware, complaints_1.getAllRequests);
router.patch('/admin/requests/:id/status', auth_1.authMiddleware, admin_1.staffMiddleware, complaints_1.updateRequestStatus);
router.delete('/admin/requests/:id', auth_1.authMiddleware, admin_1.staffMiddleware, complaints_1.deleteRequest);
exports.default = router;
//# sourceMappingURL=complaints.js.map