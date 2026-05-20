import { Request, Response } from 'express';
import { SettingsModel } from '../models/Settings';

export const getAllSettings = async (_req: Request, res: Response) => {
  try {
    const settings = await SettingsModel.getAll();
    const categories = await SettingsModel.getCategories();
    res.json({ data: settings, categories });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const getSetting = async (req: Request, res: Response) => {
  try {
    const setting = await SettingsModel.getByKey(req.params.key);
    if (!setting) return res.status(404).json({ error: 'Ayar bulunamadı' });
    res.json(setting);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const updateSetting = async (req: Request, res: Response) => {
  try {
    const { value } = req.body;
    const setting = await SettingsModel.update(req.params.key, value);
    if (!setting) return res.status(404).json({ error: 'Ayar bulunamadı' });
    res.json(setting);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const bulkUpdateSettings = async (req: Request, res: Response) => {
  try {
    const { entries } = req.body;
    if (!Array.isArray(entries) || !entries.length) {
      return res.status(400).json({ error: 'entries dizisi gerekli' });
    }
    await SettingsModel.bulkUpdate(entries);
    const settings = await SettingsModel.getAll();
    const categories = await SettingsModel.getCategories();
    res.json({ data: settings, categories });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
