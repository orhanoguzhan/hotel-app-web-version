"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const settings_1 = require("../controllers/settings");
const router = (0, express_1.Router)();
router.get('/', auth_1.authMiddleware, admin_1.staffMiddleware, settings_1.getAllSettings);
router.get('/:key', auth_1.authMiddleware, admin_1.staffMiddleware, settings_1.getSetting);
router.put('/:key', auth_1.authMiddleware, admin_1.staffMiddleware, settings_1.updateSetting);
router.post('/bulk', auth_1.authMiddleware, admin_1.staffMiddleware, settings_1.bulkUpdateSettings);
exports.default = router;
//# sourceMappingURL=settings.js.map