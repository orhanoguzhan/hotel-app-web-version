import { Request, Response } from 'express';
import QRCode from 'qrcode';

export const generateQR = async (req: Request, res: Response) => {
  try {
    const { data, size } = req.query;
    if (!data) {
      return res.status(400).json({ error: 'data parameter is required' });
    }
    const qrSize = Math.min(Math.max(parseInt(String(size || '200'), 10) || 200, 100), 600);
    const qrDataUrl = await QRCode.toDataURL(String(data), {
      width: qrSize,
      margin: 1,
      color: { dark: '#000', light: '#fff' },
    });
    res.json({ dataUrl: qrDataUrl });
  } catch (error: any) {
    console.error('QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
};
