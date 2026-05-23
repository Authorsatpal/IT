import { Router } from 'express';
import * as ctrl from '../controllers/expenses';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { expenseSchema } from '../lib/schemas';

const router = Router();

router.use(authenticate);

router.get('/', ctrl.getExpenses);
router.post('/', validate(expenseSchema), ctrl.createExpense);
router.put('/:id', validate(expenseSchema), ctrl.updateExpense);
router.delete('/:id', ctrl.deleteExpense);

export default router;
