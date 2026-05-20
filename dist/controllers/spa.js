"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSpaAccounting = exports.deleteReservation = exports.updateReservationStatus = exports.getAllReservations = exports.deleteTherapist = exports.updateTherapist = exports.createTherapist = exports.deletePackage = exports.updatePackage = exports.createPackage = exports.updateSettings = exports.getSettings = exports.getAvailability = exports.cancelReservation = exports.getUserReservations = exports.createReservation = exports.getTherapists = exports.getPackages = void 0;
const Spa_1 = require("../models/Spa");
const getPackages = async (req, res) => {
    try {
        const all = req.query.all === 'true';
        const packages = await Spa_1.SpaModel.getPackages(all);
        res.json({ data: packages });
    }
    catch (error) {
        console.error('Get spa packages error:', error);
        res.status(500).json({ error: 'Failed to get spa packages' });
    }
};
exports.getPackages = getPackages;
const getTherapists = async (req, res) => {
    try {
        const therapists = await Spa_1.SpaModel.getTherapists();
        res.json({ data: therapists });
    }
    catch (error) {
        console.error('Get spa therapists error:', error);
        res.status(500).json({ error: 'Failed to get therapists' });
    }
};
exports.getTherapists = getTherapists;
const createReservation = async (req, res) => {
    try {
        const userId = req.userId;
        const { packageId, therapistId, time, notes, room_code, guest_name } = req.body;
        if (!packageId || !time) {
            return res.status(400).json({ error: 'Package ID and time are required' });
        }
        const pkg = await Spa_1.SpaModel.getPackageById(packageId);
        if (!pkg) {
            return res.status(404).json({ error: 'Package not found' });
        }
        const reservation = await Spa_1.SpaModel.createReservation({
            user_id: userId,
            package_id: packageId,
            therapist_id: therapistId,
            reservation_time: time,
            notes: notes || '',
            room_code: room_code || null,
            guest_name: guest_name || null,
        });
        res.json({
            success: true,
            message: `${pkg.name} reservation created successfully`,
            data: reservation,
        });
    }
    catch (error) {
        console.error('Create spa reservation error:', error);
        res.status(500).json({ error: 'Failed to create reservation' });
    }
};
exports.createReservation = createReservation;
const getUserReservations = async (req, res) => {
    try {
        const userId = req.userId;
        const reservations = await Spa_1.SpaModel.getUserReservations(userId);
        res.json({ data: reservations });
    }
    catch (error) {
        console.error('Get spa reservations error:', error);
        res.status(500).json({ error: 'Failed to get reservations' });
    }
};
exports.getUserReservations = getUserReservations;
const cancelReservation = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        const cancelled = await Spa_1.SpaModel.cancelReservation(id, userId);
        if (!cancelled) {
            return res.status(404).json({ error: 'Reservation not found' });
        }
        res.json({
            success: true,
            message: 'Reservation cancelled successfully',
        });
    }
    catch (error) {
        console.error('Cancel spa reservation error:', error);
        res.status(500).json({ error: 'Failed to cancel reservation' });
    }
};
exports.cancelReservation = cancelReservation;
const getAvailability = async (req, res) => {
    try {
        const { date, package_id, therapist_id } = req.query;
        if (!date) {
            return res.status(400).json({ error: 'Date is required' });
        }
        const availability = await Spa_1.SpaModel.getAvailability(date, package_id, therapist_id);
        res.json({ data: availability });
    }
    catch (error) {
        console.error('Get spa availability error:', error);
        res.status(500).json({ error: 'Failed to get availability' });
    }
};
exports.getAvailability = getAvailability;
const getSettings = async (_req, res) => {
    try {
        const settings = await Spa_1.SpaModel.getSettings();
        res.json({ data: settings });
    }
    catch (error) {
        console.error('Get spa settings error:', error);
        res.status(500).json({ error: 'Failed to get settings' });
    }
};
exports.getSettings = getSettings;
const updateSettings = async (req, res) => {
    try {
        const { open_days, open_time, close_time } = req.body;
        const settings = await Spa_1.SpaModel.updateSettings({ open_days, open_time, close_time });
        res.json({ success: true, message: 'Settings updated', data: settings });
    }
    catch (error) {
        console.error('Update spa settings error:', error);
        res.status(500).json({ error: 'Failed to update settings' });
    }
};
exports.updateSettings = updateSettings;
const createPackage = async (req, res) => {
    try {
        const { name, duration, price, description, icon, display_order, pricing_type, is_active } = req.body;
        if (!name || !duration) {
            return res.status(400).json({ error: 'Name and duration are required' });
        }
        const isFree = pricing_type === 'free';
        const pkg = await Spa_1.SpaModel.createPackage({
            name, duration, price: isFree ? 0 : (price ?? 0), description: description || '', icon: icon || '',
            display_order: display_order ?? 0, pricing_type: pricing_type || 'paid', is_active: is_active ?? true,
        });
        res.json({ success: true, message: 'Package created successfully', data: pkg });
    }
    catch (error) {
        console.error('Create spa package error:', error);
        res.status(500).json({ error: 'Failed to create package' });
    }
};
exports.createPackage = createPackage;
const updatePackage = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, duration, price, description, icon, display_order, pricing_type, is_active } = req.body;
        const isFree = pricing_type === 'free';
        const pkg = await Spa_1.SpaModel.updatePackage(id, {
            name, duration, price: isFree ? 0 : price, description, icon, display_order, pricing_type, is_active
        });
        if (!pkg) {
            return res.status(404).json({ error: 'Package not found' });
        }
        res.json({ success: true, message: 'Package updated successfully', data: pkg });
    }
    catch (error) {
        console.error('Update spa package error:', error);
        res.status(500).json({ error: 'Failed to update package' });
    }
};
exports.updatePackage = updatePackage;
const deletePackage = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Spa_1.SpaModel.deletePackage(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Package not found' });
        }
        res.json({ success: true, message: 'Package deleted successfully' });
    }
    catch (error) {
        console.error('Delete spa package error:', error);
        res.status(500).json({ error: 'Failed to delete package' });
    }
};
exports.deletePackage = deletePackage;
const createTherapist = async (req, res) => {
    try {
        const { name, specialty, experience, is_active } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }
        const therapist = await Spa_1.SpaModel.createTherapist({
            name, specialty: specialty || '', experience: experience || '', is_active: is_active ?? true,
        });
        res.json({ success: true, message: 'Therapist created successfully', data: therapist });
    }
    catch (error) {
        console.error('Create spa therapist error:', error);
        res.status(500).json({ error: 'Failed to create therapist' });
    }
};
exports.createTherapist = createTherapist;
const updateTherapist = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, specialty, experience, is_active } = req.body;
        const therapist = await Spa_1.SpaModel.updateTherapist(id, { name, specialty, experience, is_active });
        if (!therapist) {
            return res.status(404).json({ error: 'Therapist not found' });
        }
        res.json({ success: true, message: 'Therapist updated successfully', data: therapist });
    }
    catch (error) {
        console.error('Update spa therapist error:', error);
        res.status(500).json({ error: 'Failed to update therapist' });
    }
};
exports.updateTherapist = updateTherapist;
const deleteTherapist = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Spa_1.SpaModel.deleteTherapist(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Therapist not found' });
        }
        res.json({ success: true, message: 'Therapist deleted successfully' });
    }
    catch (error) {
        console.error('Delete spa therapist error:', error);
        res.status(500).json({ error: 'Failed to delete therapist' });
    }
};
exports.deleteTherapist = deleteTherapist;
const getAllReservations = async (req, res) => {
    try {
        const reservations = await Spa_1.SpaModel.getAllReservations();
        res.json({ data: reservations });
    }
    catch (error) {
        console.error('Get all spa reservations error:', error);
        res.status(500).json({ error: 'Failed to get reservations' });
    }
};
exports.getAllReservations = getAllReservations;
const updateReservationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }
        const reservation = await Spa_1.SpaModel.updateReservationStatus(id, status);
        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }
        res.json({ success: true, message: 'Reservation status updated', data: reservation });
    }
    catch (error) {
        console.error('Update reservation status error:', error);
        res.status(500).json({ error: 'Failed to update reservation status' });
    }
};
exports.updateReservationStatus = updateReservationStatus;
const deleteReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Spa_1.SpaModel.deleteReservation(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Reservation not found' });
        }
        res.json({ success: true, message: 'Reservation deleted successfully' });
    }
    catch (error) {
        console.error('Delete spa reservation error:', error);
        res.status(500).json({ error: 'Failed to delete reservation' });
    }
};
exports.deleteReservation = deleteReservation;
const getSpaAccounting = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const accounting = await Spa_1.SpaModel.getAccounting(start_date, end_date);
        res.json({ data: accounting });
    }
    catch (error) {
        console.error('Get spa accounting error:', error);
        res.status(500).json({ error: 'Failed to get accounting data' });
    }
};
exports.getSpaAccounting = getSpaAccounting;
//# sourceMappingURL=spa.js.map