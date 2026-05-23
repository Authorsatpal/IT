import { Router } from 'express';
import * as ctrl from '../controllers/lenders';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { lenderSchema } from '../lib/schemas';

const router = Router();

router.use(authenticate);

router.get('/', ctrl.getLenders);
router.post('/', validate(lenderSchema), ctrl.createLender);
router.put('/:id', validate(lenderSchema), ctrl.updateLender);
router.delete('/:id', ctrl.deleteLender);
router.post('/:id/pay', ctrl.payEMI);
router.post('/:id/undo', ctrl.undoEMI);
router.post('/:id/foreclose', ctrl.forecloseLender);

export default router;
