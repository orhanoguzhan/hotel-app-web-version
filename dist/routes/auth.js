"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../controllers/auth");
const auth_2 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/login', auth_1.login);
router.get('/profile', auth_2.authMiddleware, auth_1.getProfile);
router.put('/password', auth_2.authMiddleware, auth_1.changePassword);
exports.default = router;
//# sourceMappingURL=auth.js.map