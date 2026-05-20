"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const accessibility_1 = require("../controllers/accessibility");
const router = (0, express_1.Router)();
// Guest routes - no auth needed for public data
router.get('/features', accessibility_1.getFeatures);
router.get('/map', accessibility_1.getMap);
router.get('/services', accessibility_1.getServices);
router.get('/guides', accessibility_1.getGuides);
router.get('/guides/:id', accessibility_1.getGuideById);
// Guest routes - request creation (no auth needed, guests use room_code)
router.post('/request', accessibility_1.createRequest);
router.get('/requests/:roomCode', accessibility_1.getRoomRequests);
router.patch('/requests/:id/status', accessibility_1.updateRequestStatus);
// Admin: requests overview
router.get('/admin/requests', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.getAllRequests);
router.delete('/admin/requests/:id', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.deleteRequest);
// Admin CRUD - requires staff+
router.post('/admin/features', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.createFeature);
router.put('/admin/features/:id', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.updateFeature);
router.delete('/admin/features/:id', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.deleteFeature);
router.post('/admin/services', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.createAdminService);
router.put('/admin/services/:id', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.updateAdminService);
router.delete('/admin/services/:id', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.deleteAdminService);
router.post('/admin/guides', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.createGuide);
router.put('/admin/guides/:id', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.updateGuide);
router.delete('/admin/guides/:id', auth_1.authMiddleware, admin_1.staffMiddleware, accessibility_1.deleteGuide);
exports.default = router;
//# sourceMappingURL=accessibility.js.map