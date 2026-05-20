import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';
import { ServiceModel } from '../models/Service';
import { RequestModel } from '../models/Request';
import { createGuestNotification } from './notifications';

const HK_TASK_MAP: Record<string, string> = {
  'Oda Temizliği': 'cleaning',
  'Havlu Değişimi': 'turndown',
  'Çamaşırhane': 'laundry',
  'Çamaşır': 'laundry',
};

export const getServices = async (req: Request, res: Response) => {
  try {
    const { category } = req.query;
    let services;

    if (category) {
      services = await ServiceModel.getByCategory(category as string);
    } else {
      services = await ServiceModel.getAll();
    }

    res.json(services);
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ error: 'Failed to get services' });
  }
};

export const createServiceRequest = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId || null;
    const { service_id, room_code, priority, description } = req.body;

    if (!service_id || !room_code) {
      return res.status(400).json({ error: 'Service ID and room code required' });
    }

    const service = await ServiceModel.getById(service_id);

    const request = await RequestModel.create({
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
        const roomResult = await pool.query(
          'SELECT id FROM rooms WHERE room_number = $1',
          [room_code]
        );
        if (roomResult.rows.length > 0) {
          const roomId = roomResult.rows[0].id;
          const taskType = HK_TASK_MAP[service.name] || 'cleaning';
          await pool.query(
            `INSERT INTO housekeeping_tasks (id, room_id, task_type, status, priority, notes, scheduled_date)
             VALUES ($1, $2, $3, 'pending', $4, $5, CURRENT_DATE)`,
            [uuidv4(), roomId, taskType, priority || 'medium', description || `${service.name} talebi`]
          );
          console.log(`🧹 Housekeeping task created for room ${room_code}: ${taskType}`);
        }
      } catch (hkErr) {
        console.error('Failed to create housekeeping task:', hkErr);
      }
    }

    res.status(201).json(request);
  } catch (error) {
    console.error('Create service request error:', error);
    res.status(500).json({ error: 'Failed to create request' });
  }
};

export const getUserRequests = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const userRole = (req as any).userRole;

    // Staff/admin ise tüm talepleri getir, guest ise sadece kendi taleplerini
    let requests;
    if (userRole === 'staff' || userRole === 'admin') {
      requests = await RequestModel.getAll();
    } else {
      requests = await RequestModel.getByUserId(userId);
    }

    res.json(requests);
  } catch (error) {
    console.error('Get user requests error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
};

export const getRequestsByRoom = async (req: Request, res: Response) => {
  try {
    const { roomCode } = req.params;
    if (!roomCode) {
      return res.status(400).json({ error: 'Room code required' });
    }
    const requests = await RequestModel.getByRoomCode(roomCode);
    // Join service name/icon
    const result = await pool.query(
      `SELECT sr.*, s.name as service_name, s.icon as service_icon, s.category as service_category,
              CONCAT(a.first_name, ' ', a.last_name) as assigned_name,
              CONCAT(c.first_name, ' ', c.last_name) as completed_name
       FROM service_requests sr
       LEFT JOIN services s ON sr.service_id = s.id
       LEFT JOIN users a ON sr.assigned_to = a.id
       LEFT JOIN users c ON sr.completed_by = c.id
       WHERE sr.room_code = $1
       ORDER BY sr.created_at DESC`,
      [roomCode]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get requests by room error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
};

export const createService = async (req: Request, res: Response) => {
  try {
    const { name, category, description, icon, available } = req.body;

    if (!name || !category) {
      return res.status(400).json({ error: 'Name and category required' });
    }

    const service = await ServiceModel.create({
      name,
      category,
      description: description || '',
      icon: icon || '',
      available: available !== undefined ? available : true,
    });

    res.status(201).json(service);
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ error: 'Failed to create service' });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, category, description, icon, available } = req.body;

    const service = await ServiceModel.update(id, { name, category, description, icon, available });

    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json(service);
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ error: 'Failed to update service' });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await ServiceModel.delete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ error: 'Failed to delete service' });
  }
};

export const getAllRequests = async (req: Request, res: Response) => {
  try {
    const requests = await RequestModel.getAllWithServiceName();
    res.json(requests);
  } catch (error) {
    console.error('Get all requests error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
};

export const deleteRequest = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await RequestModel.delete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Request not found' });
    }

    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    console.error('Delete request error:', error);
    res.status(500).json({ error: 'Failed to delete request' });
  }
};

export const deleteGuestRequest = async (req: Request, res: Response) => {
  try {
    const { roomCode, requestId } = req.params;
    // Verify the request belongs to this room
    const request = await RequestModel.getById(requestId);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    if (request.room_code !== roomCode) {
      return res.status(403).json({ error: 'This request does not belong to your room' });
    }
    const deleted = await RequestModel.delete(requestId);
    if (!deleted) {
      return res.status(404).json({ error: 'Request not found' });
    }
    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    console.error('Delete guest request error:', error);
    res.status(500).json({ error: 'Failed to delete request' });
  }
};

export const updateRequestStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, assigned_to, completed_by } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status required' });
    }

    const extraFields: any = {};
    if (assigned_to !== undefined) extraFields.assigned_to = assigned_to;
    if (completed_by !== undefined) extraFields.completed_by = completed_by;

    const request = await RequestModel.updateStatus(id, status, extraFields);

    // Create guest notification when service is completed
    if (status === 'completed' && request) {
      try {
        const reqData = await pool.query(
          `SELECT sr.room_code, sr.service_id, s.name as service_name,
                  CONCAT(u.first_name, ' ', u.last_name) as staff_name
           FROM service_requests sr
           LEFT JOIN services s ON sr.service_id = s.id
           LEFT JOIN users u ON sr.completed_by = u.id
           WHERE sr.id = $1`,
          [id]
        );
        if (reqData.rows.length > 0) {
          const d = reqData.rows[0];
          await createGuestNotification(
            d.room_code,
            'service_completed',
            'Hizmet Tamamlandı',
            `${d.service_name || 'Hizmet'} talebiniz tamamlandı.`,
            'service_request',
            id,
            completed_by,
            d.staff_name
          );
        }
      } catch (notifErr) {
        console.error('Failed to create guest notification:', notifErr);
      }
    }

    res.json(request);
  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({ error: 'Failed to update request' });
  }
};
