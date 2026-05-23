import { Router } from 'express';
import * as ctrl from '../controllers/income';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { incomeSchema } from '../lib/schemas';

const router = Router();

router.use(authenticate);

router.get('/', ctrl.getIncome);
router.post('/', validate(incomeSchema), ctrl.createIncome);
router.put('/:id', validate(incomeSchema), ctrl.updateIncome);
router.delete('/:id', ctrl.deleteIncome);

export default router;
