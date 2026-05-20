"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const qr_1 = require("../controllers/qr");
const router = (0, express_1.Router)();
router.get('/generate', qr_1.generateQR);
exports.default = router;
//# sourceMappingURL=qr.js.map