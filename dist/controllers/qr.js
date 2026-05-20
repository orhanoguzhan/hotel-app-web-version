"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateQR = void 0;
const qrcode_1 = __importDefault(require("qrcode"));
const generateQR = async (req, res) => {
    try {
        const { data, size } = req.query;
        if (!data) {
            return res.status(400).json({ error: 'data parameter is required' });
        }
        const qrSize = Math.min(Math.max(parseInt(String(size || '200'), 10) || 200, 100), 600);
        const qrDataUrl = await qrcode_1.default.toDataURL(String(data), {
            width: qrSize,
            margin: 1,
            color: { dark: '#000', light: '#fff' },
        });
        res.json({ dataUrl: qrDataUrl });
    }
    catch (error) {
        console.error('QR generation error:', error);
        res.status(500).json({ error: 'Failed to generate QR code' });
    }
};
exports.generateQR = generateQR;
//# sourceMappingURL=qr.js.map