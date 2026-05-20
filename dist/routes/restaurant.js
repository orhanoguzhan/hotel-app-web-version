"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const restaurant_1 = require("../controllers/restaurant");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Public routes (guests can view, no auth needed)
router.get('/restaurants', restaurant_1.getRestaurants);
router.get('/menu', restaurant_1.getMenu);
router.get('/menu/:categoryId', restaurant_1.getMenuByCategory);
router.post('/reserve', restaurant_1.createReservation);
router.get('/reservations', auth_1.authMiddleware, restaurant_1.getUserReservations);
router.get('/reservations/:id', auth_1.authMiddleware, restaurant_1.getReservation);
// Orders route (admin) - STUB (returns empty array)
router.get('/orders', auth_1.adminMiddleware, (_req, res) => res.json({ data: [] }));
// Admin only routes
router.get('/admin/reservations', auth_1.adminMiddleware, restaurant_1.getAllReservations);
router.get('/admin/accounting', auth_1.adminMiddleware, restaurant_1.getRestaurantAccounting);
router.delete('/admin/reservations/:id', auth_1.adminMiddleware, restaurant_1.deleteReservation);
router.post('/menu', auth_1.adminMiddleware, restaurant_1.addMenuItem);
router.put('/menu/:id', auth_1.adminMiddleware, restaurant_1.updateMenuItem);
router.delete('/menu/:id', auth_1.adminMiddleware, restaurant_1.deleteMenuItem);
// Restaurant CRUD
router.post('/restaurants', auth_1.adminMiddleware, restaurant_1.addRestaurant);
router.put('/restaurants/:id', auth_1.adminMiddleware, restaurant_1.editRestaurant);
router.delete('/restaurants/:id', auth_1.adminMiddleware, restaurant_1.removeRestaurant);
// Category CRUD
router.post('/categories', auth_1.adminMiddleware, restaurant_1.addCategory);
router.put('/categories/:id', auth_1.adminMiddleware, restaurant_1.editCategory);
router.delete('/categories/:id', auth_1.adminMiddleware, restaurant_1.removeCategory);
exports.default = router;
//# sourceMappingURL=restaurant.js.map