import { Router } from 'express';
import * as ctrl from '../controllers/analytics';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/dashboard', ctrl.getDashboardStats);
router.get('/trends', ctrl.getMonthlyTrends);
router.get('/category-breakdown', ctrl.getCategoryBreakdown);

export default router;
