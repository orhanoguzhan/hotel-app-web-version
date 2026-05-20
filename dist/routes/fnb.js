"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const fnb_1 = require("../controllers/fnb");
const router = (0, express_1.Router)();
router.get('/orders', auth_1.authMiddleware, admin_1.staffMiddleware, fnb_1.getOrders);
router.get('/orders/:id', auth_1.authMiddleware, admin_1.staffMiddleware, fnb_1.getOrderById);
router.put('/orders/:id/status', auth_1.authMiddleware, admin_1.staffMiddleware, fnb_1.updateOrderStatus);
router.put('/orders/:id/assign', auth_1.authMiddleware, admin_1.staffMiddleware, fnb_1.assignOrder);
exports.default = router;
//# sourceMappingURL=fnb.js.map