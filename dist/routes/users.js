"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const users_1 = require("../controllers/users");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authMiddleware, users_1.getUsers);
router.get('/staff', auth_1.authMiddleware, users_1.getStaffUsers);
router.get('/staff-tracking', auth_1.authMiddleware, users_1.getStaffTracking);
router.get('/:id', auth_1.authMiddleware, users_1.getUserById);
router.post('/', auth_1.authMiddleware, users_1.createUser);
router.put('/:id', auth_1.authMiddleware, users_1.updateUser);
router.delete('/:id', auth_1.authMiddleware, users_1.deleteUser);
router.post('/:id/change-password', auth_1.authMiddleware, users_1.changePassword);
exports.default = router;
//# sourceMappingURL=users.js.map