"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const housekeeping_1 = require("../controllers/housekeeping");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authMiddleware, housekeeping_1.getHousekeepingTasks);
router.post('/', auth_1.authMiddleware, housekeeping_1.createHousekeepingTask);
router.put('/:id', auth_1.authMiddleware, housekeeping_1.updateHousekeepingTask);
router.delete('/:id', auth_1.authMiddleware, housekeeping_1.deleteHousekeepingTask);
router.get('/stats', auth_1.authMiddleware, housekeeping_1.getHousekeepingStats);
router.get('/:id/logs', auth_1.authMiddleware, housekeeping_1.getHousekeepingLogs);
exports.default = router;
//# sourceMappingURL=housekeeping.js.map