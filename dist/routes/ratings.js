"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const ratings_1 = require("../controllers/ratings");
const router = (0, express_1.Router)();
router.post('/', ratings_1.submitRating);
router.get('/request/:requestId', ratings_1.getRequestRating);
router.get('/staff/:staffId', auth_1.authMiddleware, admin_1.staffMiddleware, ratings_1.getStaffRatings);
router.get('/summary', auth_1.authMiddleware, admin_1.staffMiddleware, ratings_1.getRatingSummary);
exports.default = router;
//# sourceMappingURL=ratings.js.map