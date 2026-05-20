import { Request, Response } from 'express';
import { ComplaintModel } from '../models/Complaint';

export const createRequest = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { roomCode, guestName, type, subject, message } = req.body;

    if (!roomCode || !type || !subject || !message) {
      return res.status(400).json({ error: 'Room code, type, subject and message are required' });
    }
    if (!['complaint', 'suggestion'].includes(type)) {
      return res.status(400).json({ error: 'Type must be complaint or suggestion' });
    }

    const request = await ComplaintModel.createRequest({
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
  } catch (error: any) {
    console.error('Create complaint error:', error);
    res.status(500).json({ error: 'Failed to create request' });
  }
};

export const getRoomRequests = async (req: Request, res: Response) => {
  try {
    const { roomCode } = req.params;
    if (!roomCode) return res.status(400).json({ error: 'Room code is required' });
    const requests = await ComplaintModel.getRequestsByRoom(roomCode);
    res.json({ data: requests });
  } catch (error: any) {
    console.error('Get room complaints error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
};

export const getAllRequests = async (req: Request, res: Response) => {
  try {
    const data = await ComplaintModel.getAllRequests();

    // Filter by type if query param provided
    const type = req.query.type as string;
    const filtered = type ? data.filter((r: any) => r.type === type) : data;

    // Count stats
    const stats = {
      total: data.length,
      complaints: data.filter((r: any) => r.type === 'complaint').length,
      suggestions: data.filter((r: any) => r.type === 'suggestion').length,
      pending: data.filter((r: any) => r.status === 'pending').length,
      inProgress: data.filter((r: any) => r.status === 'in_progress').length,
      resolved: data.filter((r: any) => r.status === 'resolved').length,
      rejected: data.filter((r: any) => r.status === 'rejected').length,
    };

    res.json({ data: filtered, stats });
  } catch (error: any) {
    console.error('Get all complaints error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
};

export const updateRequestStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!id || !status) return res.status(400).json({ error: 'ID and status are required' });
    if (!['pending', 'in_progress', 'resolved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const updated = await ComplaintModel.updateRequestStatus(id, status);
    if (!updated) return res.status(404).json({ error: 'Request not found' });
    res.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('Update complaint status error:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
};

export const deleteRequest = async (req: Request, res: Response) => {
  try {
    const deleted = await ComplaintModel.deleteRequest(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Request not found' });
    res.json({ message: 'Request deleted' });
  } catch (error: any) {
    console.error('Delete complaint error:', error);
    res.status(500).json({ error: 'Failed to delete request' });
  }
};
