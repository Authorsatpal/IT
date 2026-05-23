import { Router } from 'express';
import * as ctrl from '../controllers/savings';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { savingSchema } from '../lib/schemas';

const router = Router();

router.use(authenticate);

router.get('/', ctrl.getSavings);
router.post('/', validate(savingSchema), ctrl.createSaving);
router.put('/:id', validate(savingSchema), ctrl.updateSaving);
router.delete('/:id', ctrl.deleteSaving);
router.post('/:id/pay', ctrl.paySavingPremium);

export default router;
