"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRestaurantAccounting = exports.removeCategory = exports.editCategory = exports.addCategory = exports.deleteReservation = exports.removeRestaurant = exports.getAllReservations = exports.editRestaurant = exports.addRestaurant = exports.deleteMenuItem = exports.updateMenuItem = exports.addMenuItem = exports.getUserReservations = exports.getReservation = exports.createReservation = exports.getMenuByCategory = exports.getMenu = exports.getRestaurants = void 0;
const Restaurant_1 = require("../models/Restaurant");
// Get all restaurants (admin: includes inactive)
const getRestaurants = async (req, res) => {
    try {
        const all = req.query.all === 'true';
        const restaurants = await Restaurant_1.RestaurantModel.getAll(all);
        res.json({ data: restaurants });
    }
    catch (error) {
        console.error('Get restaurants error:', error);
        res.status(500).json({ error: 'Failed to get restaurants' });
    }
};
exports.getRestaurants = getRestaurants;
// Get full menu (optionally filtered by restaurant)
const getMenu = async (req, res) => {
    try {
        const restaurantId = req.query.restaurant_id;
        const all = req.query.all === 'true';
        const menuItems = await Restaurant_1.RestaurantModel.getMenuItems(undefined, restaurantId, all);
        const categories = await Restaurant_1.RestaurantModel.getMenuCategories(restaurantId, all);
        // Group items by category
        const menu = categories.map(category => ({
            ...category,
            items: menuItems.filter(item => item.category_id === category.id)
        }));
        res.json({ data: menu });
    }
    catch (error) {
        console.error('Get menu error:', error);
        res.status(500).json({ error: 'Failed to get menu' });
    }
};
exports.getMenu = getMenu;
// Get menu by category
const getMenuByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const all = req.query.all === 'true';
        const menuItems = await Restaurant_1.RestaurantModel.getMenuItems(categoryId, undefined, all);
        res.json({ data: menuItems });
    }
    catch (error) {
        console.error('Get menu by category error:', error);
        res.status(500).json({ error: 'Failed to get menu category' });
    }
};
exports.getMenuByCategory = getMenuByCategory;
// Create reservation
const createReservation = async (req, res) => {
    try {
        const userId = req.userId;
        const { restaurant_id, guests, reservation_time, notes, payment_method, items, room_code, guest_name } = req.body;
        if (!restaurant_id || !guests || !reservation_time) {
            return res.status(400).json({ error: 'Restaurant ID, guests, and reservation time are required' });
        }
        const reservation = await Restaurant_1.RestaurantModel.createReservation({
            user_id: userId,
            restaurant_id,
            guests,
            reservation_time,
            notes,
            payment_method,
            items,
            room_code,
            guest_name,
        });
        // Fetch full reservation with items
        const fullReservation = await Restaurant_1.RestaurantModel.getReservationById(reservation.id);
        res.json({
            success: true,
            message: 'Reservation created successfully',
            data: fullReservation,
        });
    }
    catch (error) {
        console.error('Create reservation error:', error);
        res.status(500).json({ error: 'Failed to create reservation' });
    }
};
exports.createReservation = createReservation;
// Get single reservation by ID
const getReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const reservation = await Restaurant_1.RestaurantModel.getReservationById(id);
        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }
        res.json({ data: reservation });
    }
    catch (error) {
        console.error('Get reservation error:', error);
        res.status(500).json({ error: 'Failed to get reservation' });
    }
};
exports.getReservation = getReservation;
// Get user reservations
const getUserReservations = async (req, res) => {
    try {
        const userId = req.userId;
        const reservations = await Restaurant_1.RestaurantModel.getUserReservations(userId);
        res.json({ data: reservations });
    }
    catch (error) {
        console.error('Get user reservations error:', error);
        res.status(500).json({ error: 'Failed to get reservations' });
    }
};
exports.getUserReservations = getUserReservations;
// Admin: Add menu item
const addMenuItem = async (req, res) => {
    try {
        const { category_id, name, description, price, image_url, is_vegetarian, is_vegan, is_gluten_free, allergens } = req.body;
        if (!category_id || !name || !description || price === undefined) {
            return res.status(400).json({ error: 'Category ID, name, description, and price are required' });
        }
        const menuItem = await Restaurant_1.RestaurantModel.createMenuItem({
            category_id,
            name,
            description,
            price,
            image_url,
            is_vegetarian: is_vegetarian || false,
            is_vegan: is_vegan || false,
            is_gluten_free: is_gluten_free || false,
            allergens: allergens || [],
        });
        res.json({
            success: true,
            message: 'Menu item created successfully',
            data: menuItem,
        });
    }
    catch (error) {
        console.error('Create menu item error:', error);
        res.status(500).json({ error: 'Failed to create menu item' });
    }
};
exports.addMenuItem = addMenuItem;
// Admin: Update menu item
const updateMenuItem = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const updated = await Restaurant_1.RestaurantModel.updateMenuItem(id, updates);
        if (!updated) {
            return res.status(404).json({ error: 'Menu item not found' });
        }
        res.json({ success: true, data: updated });
    }
    catch (error) {
        console.error('Update menu item error:', error);
        res.status(500).json({ error: 'Failed to update menu item' });
    }
};
exports.updateMenuItem = updateMenuItem;
// Admin: Delete menu item
const deleteMenuItem = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Restaurant_1.RestaurantModel.deleteMenuItem(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Menu item not found' });
        }
        res.json({ success: true, message: 'Menu item deleted successfully' });
    }
    catch (error) {
        console.error('Delete menu item error:', error);
        res.status(500).json({ error: 'Failed to delete menu item' });
    }
};
exports.deleteMenuItem = deleteMenuItem;
// Admin: Create restaurant
const addRestaurant = async (req, res) => {
    try {
        const { name, type, description, icon, hours, location, open_time, close_time, open_days, payment_cash, payment_card } = req.body;
        if (!name || !type) {
            return res.status(400).json({ error: 'Name and type are required' });
        }
        const restaurant = await Restaurant_1.RestaurantModel.createRestaurant({ name, type, description, icon, hours, location, open_time, close_time, open_days, payment_cash, payment_card });
        res.json({ success: true, data: restaurant });
    }
    catch (error) {
        console.error('Create restaurant error:', error);
        res.status(500).json({ error: 'Failed to create restaurant' });
    }
};
exports.addRestaurant = addRestaurant;
// Admin: Update restaurant
const editRestaurant = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await Restaurant_1.RestaurantModel.updateRestaurant(id, req.body);
        if (!updated)
            return res.status(404).json({ error: 'Restaurant not found' });
        res.json({ success: true, data: updated });
    }
    catch (error) {
        console.error('Update restaurant error:', error);
        res.status(500).json({ error: 'Failed to update restaurant' });
    }
};
exports.editRestaurant = editRestaurant;
// Admin: Get all reservations
const getAllReservations = async (req, res) => {
    try {
        const reservations = await Restaurant_1.RestaurantModel.getAllReservations();
        res.json({ data: reservations });
    }
    catch (error) {
        console.error('Get all reservations error:', error);
        res.status(500).json({ error: 'Failed to get reservations' });
    }
};
exports.getAllReservations = getAllReservations;
// Admin: Delete restaurant
const removeRestaurant = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Restaurant_1.RestaurantModel.deleteRestaurant(id);
        if (!deleted)
            return res.status(404).json({ error: 'Restaurant not found' });
        res.json({ success: true, message: 'Restaurant deleted successfully' });
    }
    catch (error) {
        console.error('Delete restaurant error:', error);
        res.status(500).json({ error: 'Failed to delete restaurant' });
    }
};
exports.removeRestaurant = removeRestaurant;
// Admin: Delete reservation
const deleteReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Restaurant_1.RestaurantModel.deleteReservation(id);
        if (!deleted)
            return res.status(404).json({ error: 'Reservation not found' });
        res.json({ success: true, message: 'Reservation deleted successfully' });
    }
    catch (error) {
        console.error('Delete reservation error:', error);
        res.status(500).json({ error: 'Failed to delete reservation' });
    }
};
exports.deleteReservation = deleteReservation;
// Admin: Add category
const addCategory = async (req, res) => {
    try {
        const { restaurant_id, name, description, icon } = req.body;
        if (!restaurant_id || !name) {
            return res.status(400).json({ error: 'Restaurant ID and name are required' });
        }
        const cat = await Restaurant_1.RestaurantModel.createCategory({ restaurant_id, name, description, icon });
        res.json({ success: true, data: cat });
    }
    catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({ error: 'Failed to create category' });
    }
};
exports.addCategory = addCategory;
// Admin: Update category
const editCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await Restaurant_1.RestaurantModel.updateCategory(id, req.body);
        if (!updated)
            return res.status(404).json({ error: 'Category not found' });
        res.json({ success: true, data: updated });
    }
    catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({ error: 'Failed to update category' });
    }
};
exports.editCategory = editCategory;
// Admin: Delete category
const removeCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Restaurant_1.RestaurantModel.deleteCategory(id);
        if (!deleted)
            return res.status(404).json({ error: 'Category not found' });
        res.json({ success: true, message: 'Category deleted successfully' });
    }
    catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({ error: 'Failed to delete category' });
    }
};
exports.removeCategory = removeCategory;
// Admin: Restaurant accounting
const getRestaurantAccounting = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const accounting = await Restaurant_1.RestaurantModel.getAccounting(start_date, end_date);
        res.json({ data: accounting });
    }
    catch (error) {
        console.error('Get restaurant accounting error:', error);
        res.status(500).json({ error: 'Failed to get accounting data' });
    }
};
exports.getRestaurantAccounting = getRestaurantAccounting;
//# sourceMappingURL=restaurant.js.map