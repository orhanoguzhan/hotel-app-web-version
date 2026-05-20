"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const invoices_1 = require("../controllers/invoices");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authMiddleware, invoices_1.getInvoices);
router.post('/', auth_1.authMiddleware, invoices_1.createInvoice);
router.put('/:id', auth_1.authMiddleware, invoices_1.updateInvoice);
router.delete('/:id', auth_1.authMiddleware, invoices_1.deleteInvoice);
router.get('/stats', auth_1.authMiddleware, invoices_1.getInvoiceStats);
exports.default = router;
//# sourceMappingURL=invoices.js.map