import { Request, Response } from 'express';
import { FaultModel } from '../models/Fault';
import { pool } from '../config/db';
import { createGuestNotification } from './notifications';

async function logStatusChange(entityType: string, entityId: string, oldStatus: string | null, newStatus: string, changedBy: string | undefined) {
  try {
    await pool.query(
      `INSERT INTO status_history (entity_type, entity_id, old_status, new_status, changed_by)
       VALUES ($1, $2, $3, $4, $5)`,
      [entityType, entityId, oldStatus, newStatus, changedBy || null]
    );
  } catch (err) {
    console.error('Failed to log status change:', err);
  }
}

export const getFaults = async (req: Request, res: Response) => {
  try {
    const { status, room_id, category } = req.query;
    
    const filters = {
      status: status as string | undefined,
      room_id: room_id as string | undefined,
      category: category as string | undefined,
    };
    
    const faults = await FaultModel.findAll(filters);
    const mapped = faults.map(f => ({ ...f, status: STATUS_MAP_REVERSE[f.status] || f.status }));
    res.json({ success: true, data: mapped });
  } catch (error: any) {
    console.error('Get faults error:', error);
    res.status(500).json({ error: 'Failed to get fault requests' });
  }
};

export const getFaultById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const fault = await FaultModel.findById(parseInt(id));
    
    if (!fault) {
      return res.status(404).json({ error: 'Fault request not found' });
    }
    
    res.json({ success: true, data: { ...fault, status: STATUS_MAP_REVERSE[fault.status] || fault.status } });
  } catch (error: any) {
    console.error('Get fault by id error:', error);
    res.status(500).json({ error: 'Failed to get fault request' });
  }
};

export const createFault = async (req: Request, res: Response) => {
  try {
    const { room_id, category, priority, description, status, assigned_to } = req.body;
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    
    if (!room_id || !category) {
      return res.status(400).json({ error: 'Room ID and category are required' });
    }
    
    const dbPriority = priority || 'Orta';
    const dbStatus = status ? (STATUS_MAP[status] || status) : 'Bekliyor';

    const fault = await FaultModel.create({
      room_id,
      category,
      priority: dbPriority,
      description: description || '',
      photo_url: photoUrl,
      status: dbStatus,
      assigned_to: assigned_to || undefined,
    });
    
    res.status(201).json({
      success: true,
      data: fault,
    });
  } catch (error: any) {
    console.error('Create fault error:', error);
    res.status(500).json({ error: 'Failed to create fault request' });
  }
};

const STATUS_MAP: Record<string, string> = {
  'pending': 'Bekliyor',
  'in-progress': 'İşlemde',
  'in_progress': 'İşlemde',
  'resolved': 'Çözüldü',
};
const STATUS_MAP_REVERSE: Record<string, string> = {
  'Bekliyor': 'pending',
  'İşlemde': 'in-progress',
  'Çözüldü': 'resolved',
};

export const updateFault = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { room_id, category, priority, description, status, photo_url, assigned_to } = req.body;

    const dbStatus = status ? (STATUS_MAP[status] || status) : undefined;

    const oldFault = await FaultModel.findById(parseInt(id));

    const data: any = {};
    if (room_id !== undefined) data.room_id = room_id;
    if (category !== undefined) data.category = category;
    if (priority !== undefined) data.priority = priority;
    if (description !== undefined) data.description = description;
    if (dbStatus !== undefined) data.status = dbStatus;
    if (photo_url !== undefined) data.photo_url = photo_url;
    if (assigned_to !== undefined) data.assigned_to = assigned_to || null;

    const updated = await FaultModel.update(parseInt(id), data);

    if (!updated) {
      return res.status(404).json({ error: 'Fault request not found' });
    }

    if (dbStatus && oldFault && oldFault.status !== dbStatus) {
      logStatusChange('fault', id, oldFault.status, dbStatus, (req as any).userId);
    }

    const result = { ...updated, status: STATUS_MAP_REVERSE[updated.status] || updated.status };

    res.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Update fault error:', error);
    if (error.message === 'Geçersiz durum değeri') {
      return res.status(400).json({ error: 'Invalid status value' });
    }
    res.status(500).json({ error: 'Failed to update fault request' });
  }
};

export const updateFaultStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, completed_by } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }
    
    const dbStatus = STATUS_MAP[status] || status;
    const oldFault = await FaultModel.findById(parseInt(id));
    const updatedFault = await FaultModel.updateStatus(parseInt(id), dbStatus, completed_by);
    
    if (!updatedFault) {
      return res.status(404).json({ error: 'Fault request not found' });
    }

    logStatusChange('fault', id, oldFault?.status || null, dbStatus, (req as any).userId);

    // Create guest notification when fault is resolved
    if (dbStatus === 'Çözüldü' && oldFault) {
      try {
        let staffName = '';
        if (completed_by) {
          const userRes = await pool.query(`SELECT first_name || ' ' || last_name AS name FROM users WHERE id = $1`, [completed_by]);
          if (userRes.rows.length > 0) staffName = userRes.rows[0].name;
        }
        await createGuestNotification(
          oldFault.room_id,
          'fault_resolved',
          'Arıza Çözüldü',
          `${oldFault.category} kategorisindeki arızanız çözüldü.`,
          'fault',
          id,
          completed_by,
          staffName
        );
      } catch (notifErr) {
        console.error('Failed to create guest notification:', notifErr);
      }
    }
    
    res.json({
      success: true,
      data: updatedFault,
    });
  } catch (error: any) {
    console.error('Update fault status error:', error);
    if (error.message === 'Geçersiz durum değeri') {
      return res.status(400).json({ error: 'Invalid status value' });
    }
    res.status(500).json({ error: 'Failed to update fault status' });
  }
};

export const deleteFault = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await FaultModel.delete(parseInt(id));
    
    if (!deleted) {
      return res.status(404).json({ error: 'Fault request not found' });
    }
    
    res.json({
      success: true,
      message: 'Fault request deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete fault error:', error);
    res.status(500).json({ error: 'Failed to delete fault request' });
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await FaultModel.getCategories();
    res.json({ data: categories });
  } catch (error: any) {
    console.error('Get fault categories error:', error);
    res.status(500).json({ error: 'Failed to get categories' });
  }
};

export const getStatistics = async (req: Request, res: Response) => {
  try {
    const statistics = await FaultModel.getStatistics();
    res.json({ data: statistics });
  } catch (error: any) {
    console.error('Get fault statistics error:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
};

export const getFaultLogs = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT sh.*, u.first_name || ' ' || u.last_name AS changed_by_name
      FROM status_history sh
      LEFT JOIN users u ON sh.changed_by = u.id
      WHERE sh.entity_type = 'fault' AND sh.entity_id = $1
      ORDER BY sh.changed_at DESC
    `, [id]);
    res.json(result.rows);
  } catch (error: any) {
    console.error('Get fault logs error:', error);
    res.status(500).json({ error: 'Failed to get fault logs' });
  }
};

export const getFaultsByRoom = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const faults = await FaultModel.getByRoomId(roomId);
    const mapped = faults.map(f => ({ ...f, status: STATUS_MAP_REVERSE[f.status] || f.status }));
    res.json({ success: true, data: mapped });
  } catch (error: any) {
    console.error('Get faults by room error:', error);
    res.status(500).json({ error: 'Failed to get faults for room' });
  }
};

