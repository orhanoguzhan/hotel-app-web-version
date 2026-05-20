import { Request, Response } from 'express';
import { SpaModel } from '../models/Spa';

export const getPackages = async (req: Request, res: Response) => {
  try {
    const all = req.query.all === 'true';
    const packages = await SpaModel.getPackages(all);
    res.json({ data: packages });
  } catch (error: any) {
    console.error('Get spa packages error:', error);
    res.status(500).json({ error: 'Failed to get spa packages' });
  }
};

export const getTherapists = async (req: Request, res: Response) => {
  try {
    const therapists = await SpaModel.getTherapists();
    res.json({ data: therapists });
  } catch (error: any) {
    console.error('Get spa therapists error:', error);
    res.status(500).json({ error: 'Failed to get therapists' });
  }
};

export const createReservation = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { packageId, therapistId, time, notes, room_code, guest_name } = req.body;
    
    if (!packageId || !time) {
      return res.status(400).json({ error: 'Package ID and time are required' });
    }
    
    const pkg = await SpaModel.getPackageById(packageId);
    if (!pkg) {
      return res.status(404).json({ error: 'Package not found' });
    }
    
    const reservation = await SpaModel.createReservation({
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
  } catch (error: any) {
    console.error('Create spa reservation error:', error);
    res.status(500).json({ error: 'Failed to create reservation' });
  }
};

export const getUserReservations = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const reservations = await SpaModel.getUserReservations(userId);
    res.json({ data: reservations });
  } catch (error: any) {
    console.error('Get spa reservations error:', error);
    res.status(500).json({ error: 'Failed to get reservations' });
  }
};

export const cancelReservation = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;
    
    const cancelled = await SpaModel.cancelReservation(id, userId);
    if (!cancelled) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    
    res.json({
      success: true,
      message: 'Reservation cancelled successfully',
    });
  } catch (error: any) {
    console.error('Cancel spa reservation error:', error);
    res.status(500).json({ error: 'Failed to cancel reservation' });
  }
};

export const getAvailability = async (req: Request, res: Response) => {
  try {
    const { date, package_id, therapist_id } = req.query;
    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }
    const availability = await SpaModel.getAvailability(
      date as string,
      package_id as string | undefined,
      therapist_id as string | undefined
    );
    res.json({ data: availability });
  } catch (error: any) {
    console.error('Get spa availability error:', error);
    res.status(500).json({ error: 'Failed to get availability' });
  }
};

export const getSettings = async (_req: Request, res: Response) => {
  try {
    const settings = await SpaModel.getSettings();
    res.json({ data: settings });
  } catch (error: any) {
    console.error('Get spa settings error:', error);
    res.status(500).json({ error: 'Failed to get settings' });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    const { open_days, open_time, close_time } = req.body;
    const settings = await SpaModel.updateSettings({ open_days, open_time, close_time });
    res.json({ success: true, message: 'Settings updated', data: settings });
  } catch (error: any) {
    console.error('Update spa settings error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};

export const createPackage = async (req: Request, res: Response) => {
  try {
    const { name, duration, price, description, icon, display_order, pricing_type, is_active } = req.body;
    if (!name || !duration) {
      return res.status(400).json({ error: 'Name and duration are required' });
    }
    const isFree = pricing_type === 'free';
    const pkg = await SpaModel.createPackage({
      name, duration, price: isFree ? 0 : (price ?? 0), description: description || '', icon: icon || '',
      display_order: display_order ?? 0, pricing_type: pricing_type || 'paid', is_active: is_active ?? true,
    });
    res.json({ success: true, message: 'Package created successfully', data: pkg });
  } catch (error: any) {
    console.error('Create spa package error:', error);
    res.status(500).json({ error: 'Failed to create package' });
  }
};

export const updatePackage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, duration, price, description, icon, display_order, pricing_type, is_active } = req.body;
    const isFree = pricing_type === 'free';
    const pkg = await SpaModel.updatePackage(id, {
      name, duration, price: isFree ? 0 : price, description, icon, display_order, pricing_type, is_active
    });
    if (!pkg) {
      return res.status(404).json({ error: 'Package not found' });
    }
    res.json({ success: true, message: 'Package updated successfully', data: pkg });
  } catch (error: any) {
    console.error('Update spa package error:', error);
    res.status(500).json({ error: 'Failed to update package' });
  }
};

export const deletePackage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await SpaModel.deletePackage(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Package not found' });
    }
    res.json({ success: true, message: 'Package deleted successfully' });
  } catch (error: any) {
    console.error('Delete spa package error:', error);
    res.status(500).json({ error: 'Failed to delete package' });
  }
};

export const createTherapist = async (req: Request, res: Response) => {
  try {
    const { name, specialty, experience, is_active } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const therapist = await SpaModel.createTherapist({
      name, specialty: specialty || '', experience: experience || '', is_active: is_active ?? true,
    });
    res.json({ success: true, message: 'Therapist created successfully', data: therapist });
  } catch (error: any) {
    console.error('Create spa therapist error:', error);
    res.status(500).json({ error: 'Failed to create therapist' });
  }
};

export const updateTherapist = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, specialty, experience, is_active } = req.body;
    const therapist = await SpaModel.updateTherapist(id, { name, specialty, experience, is_active });
    if (!therapist) {
      return res.status(404).json({ error: 'Therapist not found' });
    }
    res.json({ success: true, message: 'Therapist updated successfully', data: therapist });
  } catch (error: any) {
    console.error('Update spa therapist error:', error);
    res.status(500).json({ error: 'Failed to update therapist' });
  }
};

export const deleteTherapist = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await SpaModel.deleteTherapist(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Therapist not found' });
    }
    res.json({ success: true, message: 'Therapist deleted successfully' });
  } catch (error: any) {
    console.error('Delete spa therapist error:', error);
    res.status(500).json({ error: 'Failed to delete therapist' });
  }
};

export const getAllReservations = async (req: Request, res: Response) => {
  try {
    const reservations = await SpaModel.getAllReservations();
    res.json({ data: reservations });
  } catch (error: any) {
    console.error('Get all spa reservations error:', error);
    res.status(500).json({ error: 'Failed to get reservations' });
  }
};

export const updateReservationStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }
    const reservation = await SpaModel.updateReservationStatus(id, status);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json({ success: true, message: 'Reservation status updated', data: reservation });
  } catch (error: any) {
    console.error('Update reservation status error:', error);
    res.status(500).json({ error: 'Failed to update reservation status' });
  }
};

export const deleteReservation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await SpaModel.deleteReservation(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json({ success: true, message: 'Reservation deleted successfully' });
  } catch (error: any) {
    console.error('Delete spa reservation error:', error);
    res.status(500).json({ error: 'Failed to delete reservation' });
  }
};

export const getSpaAccounting = async (req: Request, res: Response) => {
  try {
    const { start_date, end_date } = req.query;
    const accounting = await SpaModel.getAccounting(
      start_date as string | undefined,
      end_date as string | undefined
    );
    res.json({ data: accounting });
  } catch (error: any) {
    console.error('Get spa accounting error:', error);
    res.status(500).json({ error: 'Failed to get accounting data' });
  }
};
