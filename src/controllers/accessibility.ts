import { Request, Response } from 'express';
import { AccessibilityModel } from '../models/Accessibility';

export const getFeatures = async (req: Request, res: Response) => {
  try {
    const features = await AccessibilityModel.getRoomFeatures();
    res.json({ data: features });
  } catch (error: any) {
    console.error('Get accessibility features error:', error);
    res.status(500).json({ error: 'Failed to get features' });
  }
};

export const getMap = async (req: Request, res: Response) => {
  try {
    const mapItems = await AccessibilityModel.getMapItems();
    res.json({ data: mapItems });
  } catch (error: any) {
    console.error('Get accessibility map error:', error);
    res.status(500).json({ error: 'Failed to get map items' });
  }
};

export const getServices = async (req: Request, res: Response) => {
  try {
    const services = await AccessibilityModel.getServices();
    res.json({ data: services });
  } catch (error: any) {
    console.error('Get accessibility services error:', error);
    res.status(500).json({ error: 'Failed to get services' });
  }
};

export const createRequest = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { roomCode, serviceId, notes, guestName } = req.body;
    
    if (!roomCode || !serviceId) {
      return res.status(400).json({ error: 'Room code and service ID are required' });
    }
    
    const request = await AccessibilityModel.createRequest({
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
  } catch (error: any) {
    console.error('Create accessibility request error:', error);
    res.status(500).json({ error: 'Failed to create request' });
  }
};

export const getRoomRequests = async (req: Request, res: Response) => {
  try {
    const { roomCode } = req.params;
    if (!roomCode) {
      return res.status(400).json({ error: 'Room code is required' });
    }
    
    const requests = await AccessibilityModel.getRequestsByRoom(roomCode);
    res.json({ data: requests });
  } catch (error: any) {
    console.error('Get room accessibility requests error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
};

export const updateRequestStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!id || !status) {
      return res.status(400).json({ error: 'Request ID and status are required' });
    }
    
    const updatedRequest = await AccessibilityModel.updateRequestStatus(id, status);
    if (!updatedRequest) {
      return res.status(404).json({ error: 'Request not found' });
    }
    
    res.json({
      success: true,
      message: 'Request status updated successfully',
      data: updatedRequest,
    });
  } catch (error: any) {
    console.error('Update accessibility request status error:', error);
    res.status(500).json({ error: 'Failed to update request status' });
  }
};

export const getGuides = async (req: Request, res: Response) => {
  try {
    const guides = await AccessibilityModel.getGuides();
    res.json({ data: guides });
  } catch (error: any) {
    console.error('Get accessibility guides error:', error);
    res.status(500).json({ error: 'Failed to get guides' });
  }
};

export const getGuideById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const guide = await AccessibilityModel.getGuideById(id);
    if (!guide) {
      return res.status(404).json({ error: 'Guide not found' });
    }
    res.json({ data: guide });
  } catch (error: any) {
    console.error('Get accessibility guide error:', error);
    res.status(500).json({ error: 'Failed to get guide' });
  }
};

// Admin CRUD for features
export const createFeature = async (req: Request, res: Response) => {
  try {
    const feature = await AccessibilityModel.createFeature(req.body);
    res.status(201).json({ data: feature });
  } catch (error: any) {
    console.error('Create feature error:', error);
    res.status(500).json({ error: 'Failed to create feature' });
  }
};

export const updateFeature = async (req: Request, res: Response) => {
  try {
    const feature = await AccessibilityModel.updateFeature(req.params.id, req.body);
    if (!feature) return res.status(404).json({ error: 'Feature not found' });
    res.json({ data: feature });
  } catch (error: any) {
    console.error('Update feature error:', error);
    res.status(500).json({ error: 'Failed to update feature' });
  }
};

export const deleteFeature = async (req: Request, res: Response) => {
  try {
    const deleted = await AccessibilityModel.deleteFeature(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Feature not found' });
    res.json({ message: 'Feature deleted' });
  } catch (error: any) {
    console.error('Delete feature error:', error);
    res.status(500).json({ error: 'Failed to delete feature' });
  }
};

// Admin CRUD for services
export const createAdminService = async (req: Request, res: Response) => {
  try {
    const service = await AccessibilityModel.createAdminService(req.body);
    res.status(201).json({ data: service });
  } catch (error: any) {
    console.error('Create admin service error:', error);
    res.status(500).json({ error: 'Failed to create service' });
  }
};

export const updateAdminService = async (req: Request, res: Response) => {
  try {
    const service = await AccessibilityModel.updateAdminService(req.params.id, req.body);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json({ data: service });
  } catch (error: any) {
    console.error('Update admin service error:', error);
    res.status(500).json({ error: 'Failed to update service' });
  }
};

export const deleteAdminService = async (req: Request, res: Response) => {
  try {
    const deleted = await AccessibilityModel.deleteAdminService(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Service not found' });
    res.json({ message: 'Service deleted' });
  } catch (error: any) {
    console.error('Delete admin service error:', error);
    res.status(500).json({ error: 'Failed to delete service' });
  }
};

// Admin CRUD for guides
export const createGuide = async (req: Request, res: Response) => {
  try {
    const guide = await AccessibilityModel.createGuide(req.body);
    res.status(201).json({ data: guide });
  } catch (error: any) {
    console.error('Create guide error:', error);
    res.status(500).json({ error: 'Failed to create guide' });
  }
};

export const updateGuide = async (req: Request, res: Response) => {
  try {
    const guide = await AccessibilityModel.updateGuide(req.params.id, req.body);
    if (!guide) return res.status(404).json({ error: 'Guide not found' });
    res.json({ data: guide });
  } catch (error: any) {
    console.error('Update guide error:', error);
    res.status(500).json({ error: 'Failed to update guide' });
  }
};

export const deleteGuide = async (req: Request, res: Response) => {
  try {
    const deleted = await AccessibilityModel.deleteGuide(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Guide not found' });
    res.json({ message: 'Guide deleted' });
  } catch (error: any) {
    console.error('Delete guide error:', error);
    res.status(500).json({ error: 'Failed to delete guide' });
  }
};

// Admin: Get all accessibility requests
export const getAllRequests = async (req: Request, res: Response) => {
  try {
    const requests = await AccessibilityModel.getAllRequests();
    res.json({ data: requests });
  } catch (error: any) {
    console.error('Get all accessibility requests error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
};

// Admin: Delete accessibility request
export const deleteRequest = async (req: Request, res: Response) => {
  try {
    const deleted = await AccessibilityModel.deleteRequest(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Request not found' });
    res.json({ message: 'Request deleted' });
  } catch (error: any) {
    console.error('Delete accessibility request error:', error);
    res.status(500).json({ error: 'Failed to delete request' });
  }
};
