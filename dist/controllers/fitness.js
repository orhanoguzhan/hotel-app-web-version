"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFitnessAccounting = exports.getAllReservations = exports.deleteClass = exports.updateClass = exports.createClass = exports.deleteCategory = exports.updateCategory = exports.createCategory = exports.getUserReservations = exports.reserveClass = exports.getCapacity = exports.getClasses = exports.getEquipment = void 0;
const Fitness_1 = require("../models/Fitness");
const getEquipment = async (req, res) => {
    try {
        const equipment = await Fitness_1.FitnessModel.getEquipmentCategories();
        const hours = await Fitness_1.FitnessModel.getOperatingHours();
        res.json({
            data: equipment,
            hours: hours,
        });
    }
    catch (error) {
        console.error('Get equipment error:', error);
        res.status(500).json({ error: 'Failed to get equipment data' });
    }
};
exports.getEquipment = getEquipment;
const getClasses = async (req, res) => {
    try {
        const classes = await Fitness_1.FitnessModel.getClasses();
        res.json({ data: classes });
    }
    catch (error) {
        console.error('Get classes error:', error);
        res.status(500).json({ error: 'Failed to get classes' });
    }
};
exports.getClasses = getClasses;
const getCapacity = async (req, res) => {
    try {
        const capacity = await Fitness_1.FitnessModel.getCapacity();
        const settings = await Fitness_1.FitnessModel.getOperatingHours();
        res.json({
            data: capacity,
            maxCapacity: settings.max_capacity
        });
    }
    catch (error) {
        console.error('Get capacity error:', error);
        res.status(500).json({ error: 'Failed to get capacity data' });
    }
};
exports.getCapacity = getCapacity;
const reserveClass = async (req, res) => {
    try {
        const userId = req.userId;
        const { classId, notes, room_code, guest_name } = req.body;
        if (!classId) {
            return res.status(400).json({ error: 'Class ID is required' });
        }
        const reservation = await Fitness_1.FitnessModel.createReservation({
            user_id: userId,
            class_id: classId,
            notes: notes || '',
            room_code: room_code || null,
            guest_name: guest_name || null,
        });
        res.json({
            success: true,
            message: 'Reservation created successfully',
            data: reservation,
        });
    }
    catch (error) {
        console.error('Reserve class error:', error);
        res.status(500).json({ error: 'Failed to create reservation' });
    }
};
exports.reserveClass = reserveClass;
const getUserReservations = async (req, res) => {
    try {
        const userId = req.userId;
        const reservations = await Fitness_1.FitnessModel.getUserReservations(userId);
        res.json({ data: reservations });
    }
    catch (error) {
        console.error('Get user reservations error:', error);
        res.status(500).json({ error: 'Failed to get reservations' });
    }
};
exports.getUserReservations = getUserReservations;
const createCategory = async (req, res) => {
    try {
        const category = await Fitness_1.FitnessModel.createCategory(req.body);
        res.status(201).json({ success: true, data: category });
    }
    catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({ error: 'Failed to create category' });
    }
};
exports.createCategory = createCategory;
const updateCategory = async (req, res) => {
    try {
        const category = await Fitness_1.FitnessModel.updateCategory(req.params.id, req.body);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }
        res.json({ success: true, data: category });
    }
    catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({ error: 'Failed to update category' });
    }
};
exports.updateCategory = updateCategory;
const deleteCategory = async (req, res) => {
    try {
        const deleted = await Fitness_1.FitnessModel.deleteCategory(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Category not found' });
        }
        res.json({ success: true, message: 'Category deleted successfully' });
    }
    catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({ error: 'Failed to delete category' });
    }
};
exports.deleteCategory = deleteCategory;
const createClass = async (req, res) => {
    try {
        const fitnessClass = await Fitness_1.FitnessModel.createClass(req.body);
        res.status(201).json({ success: true, data: fitnessClass });
    }
    catch (error) {
        console.error('Create class error:', error);
        res.status(500).json({ error: 'Failed to create class' });
    }
};
exports.createClass = createClass;
const updateClass = async (req, res) => {
    try {
        const fitnessClass = await Fitness_1.FitnessModel.updateClass(req.params.id, req.body);
        if (!fitnessClass) {
            return res.status(404).json({ error: 'Class not found' });
        }
        res.json({ success: true, data: fitnessClass });
    }
    catch (error) {
        console.error('Update class error:', error);
        res.status(500).json({ error: 'Failed to update class' });
    }
};
exports.updateClass = updateClass;
const deleteClass = async (req, res) => {
    try {
        const deleted = await Fitness_1.FitnessModel.deleteClass(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Class not found' });
        }
        res.json({ success: true, message: 'Class deleted successfully' });
    }
    catch (error) {
        console.error('Delete class error:', error);
        res.status(500).json({ error: 'Failed to delete class' });
    }
};
exports.deleteClass = deleteClass;
const getAllReservations = async (req, res) => {
    try {
        const reservations = await Fitness_1.FitnessModel.getAllReservations();
        res.json({ data: reservations });
    }
    catch (error) {
        console.error('Get all fitness reservations error:', error);
        res.status(500).json({ error: 'Failed to get reservations' });
    }
};
exports.getAllReservations = getAllReservations;
const getFitnessAccounting = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const accounting = await Fitness_1.FitnessModel.getAccounting(start_date, end_date);
        res.json({ data: accounting });
    }
    catch (error) {
        console.error('Get fitness accounting error:', error);
        res.status(500).json({ error: 'Failed to get accounting data' });
    }
};
exports.getFitnessAccounting = getFitnessAccounting;
//# sourceMappingURL=fitness.js.map