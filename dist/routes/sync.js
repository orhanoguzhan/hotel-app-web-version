"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sync_1 = require("../controllers/sync");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const router = (0, express_1.Router)();
router.get('/rooms', auth_1.authMiddleware, admin_1.staffMiddleware, sync_1.syncController.getRoomStatuses);
router.get('/guests', auth_1.authMiddleware, admin_1.staffMiddleware, sync_1.syncController.getGuests);
router.get('/guest/:tc', auth_1.authMiddleware, admin_1.staffMiddleware, sync_1.syncController.getGuestDetail);
router.get('/test', sync_1.syncController.testConnection);
router.post('/reconnect', auth_1.authMiddleware, admin_1.staffMiddleware, sync_1.syncController.reconnect);
router.post('/sync-rooms', auth_1.authMiddleware, admin_1.staffMiddleware, sync_1.syncController.syncRooms);
router.get('/sync-status', auth_1.authMiddleware, admin_1.staffMiddleware, sync_1.syncController.getSyncStatus);
exports.default = router;
//# sourceMappingURL=sync.js.map