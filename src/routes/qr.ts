import { Router } from 'express';
import { generateQR } from '../controllers/qr';

const router = Router();

router.get('/generate', generateQR);

export default router;
