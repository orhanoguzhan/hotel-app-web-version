"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateRequestStatus = exports.deleteGuestRequest = exports.deleteRequest = exports.getAllRequests = exports.deleteService = exports.updateService = exports.createService = exports.getRequestsByRoom = exports.getUserRequests = exports.createServiceRequest = exports.getServices = void 0;
const uuid_1 = require("uuid");
const database_1 = __importDefault(require("../config/database"));
const Service_1 = require("../models/Service");
const Request_1 = require("../models/Request");
const notifications_1 = require("./notifications");
const HK_TASK_MAP = {
    'Oda Temizliği': 'cleaning',
    'Havlu Değişimi': 'turndown',
    'Çamaşırhane': 'laundry',
    'Çamaşır': 'laundry',
};
const getServices = async (req, res) => {
    try {
        const { category } = req.query;
        let services;
        if (category) {
            services = await Service_1.ServiceModel.getByCategory(category);
        }
        else {
            services = await Service_1.ServiceModel.getAll();
        }
        res.json(services);
    }
    catch (error) {
        console.error('Get services error:', error);
        res.status(500).json({ error: 'Failed to get services' });
    }
};
exports.getServices = getServices;
const createServiceRequest = async (req, res) => {
    try {
        const userId = req.userId || null;
        const { service_id, room_code, priority, description } = req.body;
        if (!service_id || !room_code) {
            return res.status(400).json({ error: 'Service ID and room code required' });
        }
        const service = await Service_1.ServiceModel.getById(service_id);
        const request = await Request_1.RequestModel.create({
            user_id: userId,
            service_id,
            room_code,
            status: 'pending',
            priority: priority || 'medium',
            description: description || '',
        });
        // If service is Housekeeping category, auto-create housekeeping task
        if (service && service.category === 'Housekeeping') {
            try {
                const roomResult = await database_1.default.query('SELECT id FROM rooms WHERE room_number = $1', [room_code]);
                if (roomResult.rows.length > 0) {
                    const roomId = roomResult.rows[0].id;
                    const taskType = HK_TASK_MAP[service.name] || 'cleaning';
                    await database_1.default.query(`INSERT INTO housekeeping_tasks (id, room_id, task_type, status, priority, notes, scheduled_date)
             VALUES ($1, $2, $3, 'pending', $4, $5, CURRENT_DATE)`, [(0, uuid_1.v4)(), roomId, taskType, priority || 'medium', description || `${service.name} talebi`]);
                    console.log(`🧹 Housekeeping task created for room ${room_code}: ${taskType}`);
                }
            }
            catch (hkErr) {
                console.error('Failed to create housekeeping task:', hkErr);
            }
        }
        res.status(201).json(request);
    }
    catch (error) {
        console.error('Create service request error:', error);
        res.status(500).json({ error: 'Failed to create request' });
    }
};
exports.createServiceRequest = createServiceRequest;
const getUserRequests = async (req, res) => {
    try {
        const userId = req.userId;
        const userRole = req.userRole;
        // Staff/admin ise tüm talepleri getir, guest ise sadece kendi taleplerini
        let requests;
        if (userRole === 'staff' || userRole === 'admin') {
            requests = await Request_1.RequestModel.getAll();
        }
        else {
            requests = await Request_1.RequestModel.getByUserId(userId);
        }
        res.json(requests);
    }
    catch (error) {
        console.error('Get user requests error:', error);
        res.status(500).json({ error: 'Failed to get requests' });
    }
};
exports.getUserRequests = getUserRequests;
const getRequestsByRoom = async (req, res) => {
    try {
        const { roomCode } = req.params;
        if (!roomCode) {
            return res.status(400).json({ error: 'Room code required' });
        }
        const requests = await Request_1.RequestModel.getByRoomCode(roomCode);
        // Join service name/icon
        const result = await database_1.default.query(`SELECT sr.*, s.name as service_name, s.icon as service_icon, s.category as service_category,
              CONCAT(a.first_name, ' ', a.last_name) as assigned_name,
              CONCAT(c.first_name, ' ', c.last_name) as completed_name
       FROM service_requests sr
       LEFT JOIN services s ON sr.service_id = s.id
       LEFT JOIN users a ON sr.assigned_to = a.id
       LEFT JOIN users c ON sr.completed_by = c.id
       WHERE sr.room_code = $1
       ORDER BY sr.created_at DESC`, [roomCode]);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get requests by room error:', error);
        res.status(500).json({ error: 'Failed to get requests' });
    }
};
exports.getRequestsByRoom = getRequestsByRoom;
const createService = async (req, res) => {
    try {
        const { name, category, description, icon, available } = req.body;
        if (!name || !category) {
            return res.status(400).json({ error: 'Name and category required' });
        }
        const service = await Service_1.ServiceModel.create({
            name,
            category,
            description: description || '',
            icon: icon || '',
            available: available !== undefined ? available : true,
        });
        res.status(201).json(service);
    }
    catch (error) {
        console.error('Create service error:', error);
        res.status(500).json({ error: 'Failed to create service' });
    }
};
exports.createService = createService;
const updateService = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, category, description, icon, available } = req.body;
        const service = await Service_1.ServiceModel.update(id, { name, category, description, icon, available });
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json(service);
    }
    catch (error) {
        console.error('Update service error:', error);
        res.status(500).json({ error: 'Failed to update service' });
    }
};
exports.updateService = updateService;
const deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Service_1.ServiceModel.delete(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json({ message: 'Service deleted successfully' });
    }
    catch (error) {
        console.error('Delete service error:', error);
        res.status(500).json({ error: 'Failed to delete service' });
    }
};
exports.deleteService = deleteService;
const getAllRequests = async (req, res) => {
    try {
        const requests = await Request_1.RequestModel.getAllWithServiceName();
        res.json(requests);
    }
    catch (error) {
        console.error('Get all requests error:', error);
        res.status(500).json({ error: 'Failed to get requests' });
    }
};
exports.getAllRequests = getAllRequests;
const deleteRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Request_1.RequestModel.delete(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Request not found' });
        }
        res.json({ message: 'Request deleted successfully' });
    }
    catch (error) {
        console.error('Delete request error:', error);
        res.status(500).json({ error: 'Failed to delete request' });
    }
};
exports.deleteRequest = deleteRequest;
const deleteGuestRequest = async (req, res) => {
    try {
        const { roomCode, requestId } = req.params;
        // Verify the request belongs to this room
        const request = await Request_1.RequestModel.getById(requestId);
        if (!request) {
            return res.status(404).json({ error: 'Request not found' });
        }
        if (request.room_code !== roomCode) {
            return res.status(403).json({ error: 'This request does not belong to your room' });
        }
        const deleted = await Request_1.RequestModel.delete(requestId);
        if (!deleted) {
            return res.status(404).json({ error: 'Request not found' });
        }
        res.json({ message: 'Request deleted successfully' });
    }
    catch (error) {
        console.error('Delete guest request error:', error);
        res.status(500).json({ error: 'Failed to delete request' });
    }
};
exports.deleteGuestRequest = deleteGuestRequest;
const updateRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, assigned_to, completed_by } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'Status required' });
        }
        const extraFields = {};
        if (assigned_to !== undefined)
            extraFields.assigned_to = assigned_to;
        if (completed_by !== undefined)
            extraFields.completed_by = completed_by;
        const request = await Request_1.RequestModel.updateStatus(id, status, extraFields);
        // Create guest notification when service is completed
        if (status === 'completed' && request) {
            try {
                const reqData = await database_1.default.query(`SELECT sr.room_code, sr.service_id, s.name as service_name,
                  CONCAT(u.first_name, ' ', u.last_name) as staff_name
           FROM service_requests sr
           LEFT JOIN services s ON sr.service_id = s.id
           LEFT JOIN users u ON sr.completed_by = u.id
           WHERE sr.id = $1`, [id]);
                if (reqData.rows.length > 0) {
                    const d = reqData.rows[0];
                    await (0, notifications_1.createGuestNotification)(d.room_code, 'service_completed', 'Hizmet Tamamlandı', `${d.service_name || 'Hizmet'} talebiniz tamamlandı.`, 'service_request', id, completed_by, d.staff_name);
                }
            }
            catch (notifErr) {
                console.error('Failed to create guest notification:', notifErr);
            }
        }
        res.json(request);
    }
    catch (error) {
        console.error('Update request status error:', error);
        res.status(500).json({ error: 'Failed to update request' });
    }
};
exports.updateRequestStatus = updateRequestStatus;
//# sourceMappingURL=services.js.map