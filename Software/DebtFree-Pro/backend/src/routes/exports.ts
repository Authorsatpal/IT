import { Router } from 'express';
import * as ctrl from '../controllers/exports';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/csv', ctrl.exportCSV);
router.get('/json', ctrl.exportJSON);

export default router;
