"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bulkUpdateSettings = exports.updateSetting = exports.getSetting = exports.getAllSettings = void 0;
const Settings_1 = require("../models/Settings");
const getAllSettings = async (_req, res) => {
    try {
        const settings = await Settings_1.SettingsModel.getAll();
        const categories = await Settings_1.SettingsModel.getCategories();
        res.json({ data: settings, categories });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getAllSettings = getAllSettings;
const getSetting = async (req, res) => {
    try {
        const setting = await Settings_1.SettingsModel.getByKey(req.params.key);
        if (!setting)
            return res.status(404).json({ error: 'Ayar bulunamadı' });
        res.json(setting);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getSetting = getSetting;
const updateSetting = async (req, res) => {
    try {
        const { value } = req.body;
        const setting = await Settings_1.SettingsModel.update(req.params.key, value);
        if (!setting)
            return res.status(404).json({ error: 'Ayar bulunamadı' });
        res.json(setting);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.updateSetting = updateSetting;
const bulkUpdateSettings = async (req, res) => {
    try {
        const { entries } = req.body;
        if (!Array.isArray(entries) || !entries.length) {
            return res.status(400).json({ error: 'entries dizisi gerekli' });
        }
        await Settings_1.SettingsModel.bulkUpdate(entries);
        const settings = await Settings_1.SettingsModel.getAll();
        const categories = await Settings_1.SettingsModel.getCategories();
        res.json({ data: settings, categories });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.bulkUpdateSettings = bulkUpdateSettings;
//# sourceMappingURL=settings.js.map