"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const hotel_1 = require("../controllers/hotel");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const router = (0, express_1.Router)();
router.get('/stats', hotel_1.getHotelStats);
router.get('/rooms', hotel_1.getRooms);
router.get('/rooms/code/:roomCode', hotel_1.getRoomByCode);
router.get('/dashboard', admin_1.adminMiddleware, hotel_1.getDashboardStats);
router.get('/rooms/:id/reservations', admin_1.adminMiddleware, hotel_1.getRoomReservations);
router.post('/rooms', admin_1.adminMiddleware, hotel_1.createRoom);
router.put('/rooms/:id', auth_1.authMiddleware, hotel_1.updateRoom);
router.delete('/rooms/:id', admin_1.adminMiddleware, hotel_1.deleteRoom);
exports.default = router;
//# sourceMappingURL=hotel.js.map