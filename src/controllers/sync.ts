import { Request, Response } from 'express';
import { SyncModel } from '../models/Sync';
import { closeSqlPool } from '../config/sqlserver';

export const syncController = {
  async getRoomStatuses(req: Request, res: Response) {
    try {
      const data = await SyncModel.getRoomStatuses();
      res.json({ success: true, data });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  async getGuestDetail(req: Request, res: Response) {
    try {
      const { tc } = req.params;
      const data = await SyncModel.getGuestDetail(tc);
      if (!data) return res.status(404).json({ success: false, error: 'Misafir bulunamadı' });
      res.json({ success: true, data });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  async getGuests(req: Request, res: Response) {
    try {
      const { search } = req.query;
      const data = await SyncModel.getGuests(search ? String(search) : undefined);
      res.json({ success: true, data, total: data.length });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  async syncRooms(req: Request, res: Response) {
    try {
      const result = await SyncModel.syncRoomsToPostgres();
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  async getSyncStatus(req: Request, res: Response) {
    try {
      const lastSync = await SyncModel.getLastSyncTime();
      const { count } = await SyncModel.syncRoomsToPostgres();
      res.json({ success: true, lastSync, roomCount: count });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  async testConnection(req: Request, res: Response) {
    const ok = await SyncModel.testConnection();
    res.json({ success: ok, connected: ok });
  },

  async reconnect(req: Request, res: Response) {
    try {
      await closeSqlPool();
      const ok = await SyncModel.testConnection();
      res.json({ success: ok, connected: ok, message: ok ? 'Yeniden bağlantı kuruldu' : 'Bağlantı başarısız' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },
};
