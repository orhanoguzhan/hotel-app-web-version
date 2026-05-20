import { Request, Response } from 'express';
import { TaxiModel } from '../models/Taxi';

export const getCompanies = async (req: Request, res: Response) => {
  try {
    const data = await TaxiModel.getAllCompanies();
    res.json({ data });
  } catch (error: any) {
    console.error('Get taxi companies error:', error);
    res.status(500).json({ error: 'Failed to get taxi companies' });
  }
};

export const getCompany = async (req: Request, res: Response) => {
  try {
    const company = await TaxiModel.getCompanyById(req.params.id);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    res.json(company);
  } catch (error: any) {
    console.error('Get taxi company error:', error);
    res.status(500).json({ error: 'Failed to get taxi company' });
  }
};

export const createCompany = async (req: Request, res: Response) => {
  try {
    const company = await TaxiModel.createCompany(req.body);
    res.status(201).json({ data: company });
  } catch (error: any) {
    console.error('Create taxi company error:', error);
    res.status(500).json({ error: 'Failed to create taxi company' });
  }
};

export const updateCompany = async (req: Request, res: Response) => {
  try {
    const company = await TaxiModel.updateCompany(req.params.id, req.body);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    res.json({ data: company });
  } catch (error: any) {
    console.error('Update taxi company error:', error);
    res.status(500).json({ error: 'Failed to update taxi company' });
  }
};

export const deleteCompany = async (req: Request, res: Response) => {
  try {
    const deleted = await TaxiModel.deleteCompany(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Company not found' });
    res.json({ message: 'Company deleted' });
  } catch (error: any) {
    console.error('Delete taxi company error:', error);
    res.status(500).json({ error: 'Failed to delete taxi company' });
  }
};

export const getRequests = async (req: Request, res: Response) => {
  try {
    const data = await TaxiModel.getAllRequests();
    res.json({ data });
  } catch (error: any) {
    console.error('Get taxi requests error:', error);
    res.status(500).json({ error: 'Failed to get taxi requests' });
  }
};

export const createRequest = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId || null;
    const request = await TaxiModel.createRequest({ ...req.body, user_id: userId });
    res.status(201).json({ data: request });
  } catch (error: any) {
    console.error('Create taxi request error:', error);
    res.status(500).json({ error: 'Failed to create taxi request' });
  }
};

export const updateRequestStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const request = await TaxiModel.updateRequestStatus(req.params.id, status);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    res.json({ data: request });
  } catch (error: any) {
    console.error('Update taxi request error:', error);
    res.status(500).json({ error: 'Failed to update taxi request' });
  }
};

export const assignCompany = async (req: Request, res: Response) => {
  try {
    const request = await TaxiModel.assignCompany(req.params.id, req.body.company_id);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    res.json({ data: request });
  } catch (error: any) {
    console.error('Assign taxi company error:', error);
    res.status(500).json({ error: 'Failed to assign taxi company' });
  }
};

export const deleteRequest = async (req: Request, res: Response) => {
  try {
    const deleted = await TaxiModel.deleteRequest(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Request not found' });
    res.json({ message: 'Request deleted' });
  } catch (error: any) {
    console.error('Delete taxi request error:', error);
    res.status(500).json({ error: 'Failed to delete taxi request' });
  }
};

export const getRequestsByRoom = async (req: Request, res: Response) => {
  try {
    const data = await TaxiModel.getRequestsByRoom(req.params.roomCode);
    res.json({ data });
  } catch (error: any) {
    console.error('Get requests by room error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
};
