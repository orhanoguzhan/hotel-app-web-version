"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const roomServiceMenu_1 = require("../controllers/roomServiceMenu");
const router = (0, express_1.Router)();
router.get('/', roomServiceMenu_1.getMenuItems);
router.post('/order', roomServiceMenu_1.createOrder);
exports.default = router;
//# sourceMappingURL=roomServiceMenu.js.map