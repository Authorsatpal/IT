import { Router } from 'express';
import * as ctrl from '../controllers/p2p';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { p2pLoanSchema, repaymentSchema } from '../lib/schemas';

const router = Router();

router.use(authenticate);

router.get('/', ctrl.getLoans);
router.post('/', validate(p2pLoanSchema), ctrl.createLoan);
router.put('/:id', validate(p2pLoanSchema), ctrl.updateLoan);
router.delete('/:id', ctrl.deleteLoan);
router.post('/:id/repayment', validate(repaymentSchema), ctrl.addRepayment);
router.post('/:id/settle', ctrl.settleLoan);

export default router;
