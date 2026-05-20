"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteRequest = exports.getAllRequests = exports.deleteGuide = exports.updateGuide = exports.createGuide = exports.deleteAdminService = exports.updateAdminService = exports.createAdminService = exports.deleteFeature = exports.updateFeature = exports.createFeature = exports.getGuideById = exports.getGuides = exports.updateRequestStatus = exports.getRoomRequests = exports.createRequest = exports.getServices = exports.getMap = exports.getFeatures = void 0;
const Accessibility_1 = require("../models/Accessibility");
const getFeatures = async (req, res) => {
    try {
        const features = await Accessibility_1.AccessibilityModel.getRoomFeatures();
        res.json({ data: features });
    }
    catch (error) {
        console.error('Get accessibility features error:', error);
        res.status(500).json({ error: 'Failed to get features' });
    }
};
exports.getFeatures = getFeatures;
const getMap = async (req, res) => {
    try {
        const mapItems = await Accessibility_1.AccessibilityModel.getMapItems();
        res.json({ data: mapItems });
    }
    catch (error) {
        console.error('Get accessibility map error:', error);
        res.status(500).json({ error: 'Failed to get map items' });
    }
};
exports.getMap = getMap;
const getServices = async (req, res) => {
    try {
        const services = await Accessibility_1.AccessibilityModel.getServices();
        res.json({ data: services });
    }
    catch (error) {
        console.error('Get accessibility services error:', error);
        res.status(500).json({ error: 'Failed to get services' });
    }
};
exports.getServices = getServices;
const createRequest = async (req, res) => {
    try {
        const userId = req.userId;
        const { roomCode, serviceId, notes, guestName } = req.body;
        if (!roomCode || !serviceId) {
            return res.status(400).json({ error: 'Room code and service ID are required' });
        }
        const request = await Accessibility_1.AccessibilityModel.createRequest({
            user_id: userId,
            room_code: roomCode,
            guest_name: guestName,
            service_id: serviceId,
            notes: notes || '',
        });
        res.json({
            success: true,
            message: 'Accessibility request created successfully',
            data: request,
        });
    }
    catch (error) {
        console.error('Create accessibility request error:', error);
        res.status(500).json({ error: 'Failed to create request' });
    }
};
exports.createRequest = createRequest;
const getRoomRequests = async (req, res) => {
    try {
        const { roomCode } = req.params;
        if (!roomCode) {
            return res.status(400).json({ error: 'Room code is required' });
        }
        const requests = await Accessibility_1.AccessibilityModel.getRequestsByRoom(roomCode);
        res.json({ data: requests });
    }
    catch (error) {
        console.error('Get room accessibility requests error:', error);
        res.status(500).json({ error: 'Failed to get requests' });
    }
};
exports.getRoomRequests = getRoomRequests;
const updateRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!id || !status) {
            return res.status(400).json({ error: 'Request ID and status are required' });
        }
        const updatedRequest = await Accessibility_1.AccessibilityModel.updateRequestStatus(id, status);
        if (!updatedRequest) {
            return res.status(404).json({ error: 'Request not found' });
        }
        res.json({
            success: true,
            message: 'Request status updated successfully',
            data: updatedRequest,
        });
    }
    catch (error) {
        console.error('Update accessibility request status error:', error);
        res.status(500).json({ error: 'Failed to update request status' });
    }
};
exports.updateRequestStatus = updateRequestStatus;
const getGuides = async (req, res) => {
    try {
        const guides = await Accessibility_1.AccessibilityModel.getGuides();
        res.json({ data: guides });
    }
    catch (error) {
        console.error('Get accessibility guides error:', error);
        res.status(500).json({ error: 'Failed to get guides' });
    }
};
exports.getGuides = getGuides;
const getGuideById = async (req, res) => {
    try {
        const { id } = req.params;
        const guide = await Accessibility_1.AccessibilityModel.getGuideById(id);
        if (!guide) {
            return res.status(404).json({ error: 'Guide not found' });
        }
        res.json({ data: guide });
    }
    catch (error) {
        console.error('Get accessibility guide error:', error);
        res.status(500).json({ error: 'Failed to get guide' });
    }
};
exports.getGuideById = getGuideById;
// Admin CRUD for features
const createFeature = async (req, res) => {
    try {
        const feature = await Accessibility_1.AccessibilityModel.createFeature(req.body);
        res.status(201).json({ data: feature });
    }
    catch (error) {
        console.error('Create feature error:', error);
        res.status(500).json({ error: 'Failed to create feature' });
    }
};
exports.createFeature = createFeature;
const updateFeature = async (req, res) => {
    try {
        const feature = await Accessibility_1.AccessibilityModel.updateFeature(req.params.id, req.body);
        if (!feature)
            return res.status(404).json({ error: 'Feature not found' });
        res.json({ data: feature });
    }
    catch (error) {
        console.error('Update feature error:', error);
        res.status(500).json({ error: 'Failed to update feature' });
    }
};
exports.updateFeature = updateFeature;
const deleteFeature = async (req, res) => {
    try {
        const deleted = await Accessibility_1.AccessibilityModel.deleteFeature(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Feature not found' });
        res.json({ message: 'Feature deleted' });
    }
    catch (error) {
        console.error('Delete feature error:', error);
        res.status(500).json({ error: 'Failed to delete feature' });
    }
};
exports.deleteFeature = deleteFeature;
// Admin CRUD for services
const createAdminService = async (req, res) => {
    try {
        const service = await Accessibility_1.AccessibilityModel.createAdminService(req.body);
        res.status(201).json({ data: service });
    }
    catch (error) {
        console.error('Create admin service error:', error);
        res.status(500).json({ error: 'Failed to create service' });
    }
};
exports.createAdminService = createAdminService;
const updateAdminService = async (req, res) => {
    try {
        const service = await Accessibility_1.AccessibilityModel.updateAdminService(req.params.id, req.body);
        if (!service)
            return res.status(404).json({ error: 'Service not found' });
        res.json({ data: service });
    }
    catch (error) {
        console.error('Update admin service error:', error);
        res.status(500).json({ error: 'Failed to update service' });
    }
};
exports.updateAdminService = updateAdminService;
const deleteAdminService = async (req, res) => {
    try {
        const deleted = await Accessibility_1.AccessibilityModel.deleteAdminService(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Service not found' });
        res.json({ message: 'Service deleted' });
    }
    catch (error) {
        console.error('Delete admin service error:', error);
        res.status(500).json({ error: 'Failed to delete service' });
    }
};
exports.deleteAdminService = deleteAdminService;
// Admin CRUD for guides
const createGuide = async (req, res) => {
    try {
        const guide = await Accessibility_1.AccessibilityModel.createGuide(req.body);
        res.status(201).json({ data: guide });
    }
    catch (error) {
        console.error('Create guide error:', error);
        res.status(500).json({ error: 'Failed to create guide' });
    }
};
exports.createGuide = createGuide;
const updateGuide = async (req, res) => {
    try {
        const guide = await Accessibility_1.AccessibilityModel.updateGuide(req.params.id, req.body);
        if (!guide)
            return res.status(404).json({ error: 'Guide not found' });
        res.json({ data: guide });
    }
    catch (error) {
        console.error('Update guide error:', error);
        res.status(500).json({ error: 'Failed to update guide' });
    }
};
exports.updateGuide = updateGuide;
const deleteGuide = async (req, res) => {
    try {
        const deleted = await Accessibility_1.AccessibilityModel.deleteGuide(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Guide not found' });
        res.json({ message: 'Guide deleted' });
    }
    catch (error) {
        console.error('Delete guide error:', error);
        res.status(500).json({ error: 'Failed to delete guide' });
    }
};
exports.deleteGuide = deleteGuide;
// Admin: Get all accessibility requests
const getAllRequests = async (req, res) => {
    try {
        const requests = await Accessibility_1.AccessibilityModel.getAllRequests();
        res.json({ data: requests });
    }
    catch (error) {
        console.error('Get all accessibility requests error:', error);
        res.status(500).json({ error: 'Failed to get requests' });
    }
};
exports.getAllRequests = getAllRequests;
// Admin: Delete accessibility request
const deleteRequest = async (req, res) => {
    try {
        const deleted = await Accessibility_1.AccessibilityModel.deleteRequest(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Request not found' });
        res.json({ message: 'Request deleted' });
    }
    catch (error) {
        console.error('Delete accessibility request error:', error);
        res.status(500).json({ error: 'Failed to delete request' });
    }
};
exports.deleteRequest = deleteRequest;
//# sourceMappingURL=accessibility.js.map