import { Request, Response } from 'express';
import { FitnessModel } from '../models/Fitness';

export const getEquipment = async (req: Request, res: Response) => {
  try {
    const equipment = await FitnessModel.getEquipmentCategories();
    const hours = await FitnessModel.getOperatingHours();
    
    res.json({
      data: equipment,
      hours: hours,
    });
  } catch (error: any) {
    console.error('Get equipment error:', error);
    res.status(500).json({ error: 'Failed to get equipment data' });
  }
};

export const getClasses = async (req: Request, res: Response) => {
  try {
    const classes = await FitnessModel.getClasses();
    res.json({ data: classes });
  } catch (error: any) {
    console.error('Get classes error:', error);
    res.status(500).json({ error: 'Failed to get classes' });
  }
};

export const getCapacity = async (req: Request, res: Response) => {
  try {
    const capacity = await FitnessModel.getCapacity();
    const settings = await FitnessModel.getOperatingHours();
    res.json({ 
      data: capacity, 
      maxCapacity: settings.max_capacity 
    });
  } catch (error: any) {
    console.error('Get capacity error:', error);
    res.status(500).json({ error: 'Failed to get capacity data' });
  }
};

export const reserveClass = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { classId, notes, room_code, guest_name } = req.body;
    
    if (!classId) {
      return res.status(400).json({ error: 'Class ID is required' });
    }
    
    const reservation = await FitnessModel.createReservation({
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
  } catch (error: any) {
    console.error('Reserve class error:', error);
    res.status(500).json({ error: 'Failed to create reservation' });
  }
};

export const getUserReservations = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const reservations = await FitnessModel.getUserReservations(userId);
    res.json({ data: reservations });
  } catch (error: any) {
    console.error('Get user reservations error:', error);
    res.status(500).json({ error: 'Failed to get reservations' });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const category = await FitnessModel.createCategory(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error: any) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const category = await FitnessModel.updateCategory(req.params.id, req.body);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json({ success: true, data: category });
  } catch (error: any) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const deleted = await FitnessModel.deleteCategory(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error: any) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

export const createClass = async (req: Request, res: Response) => {
  try {
    const fitnessClass = await FitnessModel.createClass(req.body);
    res.status(201).json({ success: true, data: fitnessClass });
  } catch (error: any) {
    console.error('Create class error:', error);
    res.status(500).json({ error: 'Failed to create class' });
  }
};

export const updateClass = async (req: Request, res: Response) => {
  try {
    const fitnessClass = await FitnessModel.updateClass(req.params.id, req.body);
    if (!fitnessClass) {
      return res.status(404).json({ error: 'Class not found' });
    }
    res.json({ success: true, data: fitnessClass });
  } catch (error: any) {
    console.error('Update class error:', error);
    res.status(500).json({ error: 'Failed to update class' });
  }
};

export const deleteClass = async (req: Request, res: Response) => {
  try {
    const deleted = await FitnessModel.deleteClass(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Class not found' });
    }
    res.json({ success: true, message: 'Class deleted successfully' });
  } catch (error: any) {
    console.error('Delete class error:', error);
    res.status(500).json({ error: 'Failed to delete class' });
  }
};

export const getAllReservations = async (req: Request, res: Response) => {
  try {
    const reservations = await FitnessModel.getAllReservations();
    res.json({ data: reservations });
  } catch (error: any) {
    console.error('Get all fitness reservations error:', error);
    res.status(500).json({ error: 'Failed to get reservations' });
  }
};

export const getFitnessAccounting = async (req: Request, res: Response) => {
  try {
    const { start_date, end_date } = req.query;
    const accounting = await FitnessModel.getAccounting(
      start_date as string | undefined,
      end_date as string | undefined
    );
    res.json({ data: accounting });
  } catch (error: any) {
    console.error('Get fitness accounting error:', error);
    res.status(500).json({ error: 'Failed to get accounting data' });
  }
};
