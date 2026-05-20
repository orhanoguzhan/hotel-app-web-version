"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_1 = require("../middleware/admin");
const admin_2 = require("../controllers/admin");
const router = (0, express_1.Router)();
// All routes require admin access
router.use(admin_1.adminMiddleware);
// Dashboard stats
router.get('/stats', admin_2.getStats);
// Recent activities
router.get('/activities', admin_2.getRecentActivities);
// Database tables
router.get('/tables', admin_2.getTables);
router.get('/tables/:table/schema', admin_2.getTableSchema);
router.get('/tables/:table/data', admin_2.getTableData);
router.post('/tables/:table', admin_2.createRecord);
router.put('/tables/:table/:id', admin_2.updateRecord);
router.delete('/tables/:table/:id', admin_2.deleteRecord);
// Query executor
router.post('/query', admin_2.executeQuery);
exports.default = router;
//# sourceMappingURL=admin.js.map