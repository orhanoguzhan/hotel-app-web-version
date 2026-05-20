import { Router } from 'express';
import {
  getInvoices,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getInvoiceStats,
} from '../controllers/invoices';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, getInvoices);
router.post('/', authMiddleware, createInvoice);
router.put('/:id', authMiddleware, updateInvoice);
router.delete('/:id', authMiddleware, deleteInvoice);
router.get('/stats', authMiddleware, getInvoiceStats);

export default router;
