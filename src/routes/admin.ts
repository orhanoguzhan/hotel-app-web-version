import { Router } from 'express';
import { adminMiddleware } from '../middleware/admin';
import {
  getStats,
  getTables,
  getTableSchema,
  getTableData,
  createRecord,
  updateRecord,
  deleteRecord,
  executeQuery,
  getRecentActivities,
} from '../controllers/admin';

const router = Router();

// All routes require admin access
router.use(adminMiddleware);

// Dashboard stats
router.get('/stats', getStats);

// Recent activities
router.get('/activities', getRecentActivities);

// Database tables
router.get('/tables', getTables);
router.get('/tables/:table/schema', getTableSchema);
router.get('/tables/:table/data', getTableData);
router.post('/tables/:table', createRecord);
router.put('/tables/:table/:id', updateRecord);
router.delete('/tables/:table/:id', deleteRecord);

// Query executor
router.post('/query', executeQuery);

export default router;
