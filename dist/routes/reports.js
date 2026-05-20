"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const reports_1 = require("../controllers/reports");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/dashboard', auth_1.authMiddleware, reports_1.getDashboardStats);
router.get('/revenue', auth_1.authMiddleware, reports_1.getRevenueReport);
router.get('/occupancy', auth_1.authMiddleware, reports_1.getOccupancyReport);
router.get('/housekeeping', auth_1.authMiddleware, reports_1.getHousekeepingReport);
router.get('/guests', auth_1.authMiddleware, reports_1.getGuestReport);
router.get('/financial-summary', auth_1.authMiddleware, reports_1.getFinancialSummary);
router.get('/activity-log', auth_1.authMiddleware, reports_1.getActivityLog);
router.get('/restaurant', auth_1.authMiddleware, reports_1.getRestaurantReport);
router.get('/staff-activity', auth_1.authMiddleware, reports_1.getStaffActivityReport);
exports.default = router;
//# sourceMappingURL=reports.js.map