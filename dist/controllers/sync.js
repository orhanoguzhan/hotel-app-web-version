"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncController = void 0;
const Sync_1 = require("../models/Sync");
const sqlserver_1 = require("../config/sqlserver");
exports.syncController = {
    async getRoomStatuses(req, res) {
        try {
            const data = await Sync_1.SyncModel.getRoomStatuses();
            res.json({ success: true, data });
        }
        catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    },
    async getGuestDetail(req, res) {
        try {
            const { tc } = req.params;
            const data = await Sync_1.SyncModel.getGuestDetail(tc);
            if (!data)
                return res.status(404).json({ success: false, error: 'Misafir bulunamadı' });
            res.json({ success: true, data });
        }
        catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    },
    async getGuests(req, res) {
        try {
            const { search } = req.query;
            const data = await Sync_1.SyncModel.getGuests(search ? String(search) : undefined);
            res.json({ success: true, data, total: data.length });
        }
        catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    },
    async syncRooms(req, res) {
        try {
            const result = await Sync_1.SyncModel.syncRoomsToPostgres();
            res.json({ success: true, ...result });
        }
        catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    },
    async getSyncStatus(req, res) {
        try {
            const lastSync = await Sync_1.SyncModel.getLastSyncTime();
            const { count } = await Sync_1.SyncModel.syncRoomsToPostgres();
            res.json({ success: true, lastSync, roomCount: count });
        }
        catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    },
    async testConnection(req, res) {
        const ok = await Sync_1.SyncModel.testConnection();
        res.json({ success: ok, connected: ok });
    },
    async reconnect(req, res) {
        try {
            await (0, sqlserver_1.closeSqlPool)();
            const ok = await Sync_1.SyncModel.testConnection();
            res.json({ success: ok, connected: ok, message: ok ? 'Yeniden bağlantı kuruldu' : 'Bağlantı başarısız' });
        }
        catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    },
};
//# sourceMappingURL=sync.js.map