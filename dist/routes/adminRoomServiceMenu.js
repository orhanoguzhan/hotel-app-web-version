"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const roomServiceMenu_1 = require("../controllers/roomServiceMenu");
const router = (0, express_1.Router)();
// Tüm admin route'ları auth + admin middleware ile korunur
router.get('/menu', auth_1.authMiddleware, admin_1.adminMiddleware, roomServiceMenu_1.getAllMenuItems);
router.post('/menu', auth_1.authMiddleware, admin_1.adminMiddleware, roomServiceMenu_1.addMenuItem);
router.put('/menu/:id', auth_1.authMiddleware, admin_1.adminMiddleware, roomServiceMenu_1.updateMenuItem);
router.delete('/menu/:id', auth_1.authMiddleware, admin_1.adminMiddleware, roomServiceMenu_1.deleteMenuItem);
exports.default = router;
//# sourceMappingURL=adminRoomServiceMenu.js.map