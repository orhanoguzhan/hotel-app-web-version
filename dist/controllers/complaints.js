"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteRequest = exports.updateRequestStatus = exports.getAllRequests = exports.getRoomRequests = exports.createRequest = void 0;
const Complaint_1 = require("../models/Complaint");
const createRequest = async (req, res) => {
    try {
        const userId = req.userId;
        const { roomCode, guestName, type, subject, message } = req.body;
        if (!roomCode || !type || !subject || !message) {
            return res.status(400).json({ error: 'Room code, type, subject and message are required' });
        }
        if (!['complaint', 'suggestion'].includes(type)) {
            return res.status(400).json({ error: 'Type must be complaint or suggestion' });
        }
        const request = await Complaint_1.ComplaintModel.createRequest({
            user_id: userId,
            room_code: roomCode,
            guest_name: guestName,
            type,
            subject,
            message,
        });
        res.status(201).json({
            success: true,
            message: type === 'complaint' ? 'Şikayetiniz iletildi' : 'Öneriniz iletildi',
            data: request,
        });
    }
    catch (error) {
        console.error('Create complaint error:', error);
        res.status(500).json({ error: 'Failed to create request' });
    }
};
exports.createRequest = createRequest;
const getRoomRequests = async (req, res) => {
    try {
        const { roomCode } = req.params;
        if (!roomCode)
            return res.status(400).json({ error: 'Room code is required' });
        const requests = await Complaint_1.ComplaintModel.getRequestsByRoom(roomCode);
        res.json({ data: requests });
    }
    catch (error) {
        console.error('Get room complaints error:', error);
        res.status(500).json({ error: 'Failed to get requests' });
    }
};
exports.getRoomRequests = getRoomRequests;
const getAllRequests = async (req, res) => {
    try {
        const data = await Complaint_1.ComplaintModel.getAllRequests();
        // Filter by type if query param provided
        const type = req.query.type;
        const filtered = type ? data.filter((r) => r.type === type) : data;
        // Count stats
        const stats = {
            total: data.length,
            complaints: data.filter((r) => r.type === 'complaint').length,
            suggestions: data.filter((r) => r.type === 'suggestion').length,
            pending: data.filter((r) => r.status === 'pending').length,
            inProgress: data.filter((r) => r.status === 'in_progress').length,
            resolved: data.filter((r) => r.status === 'resolved').length,
            rejected: data.filter((r) => r.status === 'rejected').length,
        };
        res.json({ data: filtered, stats });
    }
    catch (error) {
        console.error('Get all complaints error:', error);
        res.status(500).json({ error: 'Failed to get requests' });
    }
};
exports.getAllRequests = getAllRequests;
const updateRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!id || !status)
            return res.status(400).json({ error: 'ID and status are required' });
        if (!['pending', 'in_progress', 'resolved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }
        const updated = await Complaint_1.ComplaintModel.updateRequestStatus(id, status);
        if (!updated)
            return res.status(404).json({ error: 'Request not found' });
        res.json({ success: true, data: updated });
    }
    catch (error) {
        console.error('Update complaint status error:', error);
        res.status(500).json({ error: 'Failed to update status' });
    }
};
exports.updateRequestStatus = updateRequestStatus;
const deleteRequest = async (req, res) => {
    try {
        const deleted = await Complaint_1.ComplaintModel.deleteRequest(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Request not found' });
        res.json({ message: 'Request deleted' });
    }
    catch (error) {
        console.error('Delete complaint error:', error);
        res.status(500).json({ error: 'Failed to delete request' });
    }
};
exports.deleteRequest = deleteRequest;
//# sourceMappingURL=complaints.js.map