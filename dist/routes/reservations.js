"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_1 = require("../middleware/admin");
const reservations_1 = require("../controllers/reservations");
const router = (0, express_1.Router)();
router.use(admin_1.adminMiddleware);
router.get('/', reservations_1.listReservations);
router.post('/', reservations_1.createReservation);
router.put('/:id', reservations_1.updateReservation);
router.delete('/:id', reservations_1.deleteReservation);
exports.default = router;
//# sourceMappingURL=reservations.js.map