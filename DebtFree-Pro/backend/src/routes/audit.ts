import { Router } from 'express';
import * as ctrl from '../controllers/audit';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', ctrl.getAuditLogs);

export default router;
