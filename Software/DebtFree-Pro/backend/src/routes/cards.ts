import { Router } from 'express';
import * as ctrl from '../controllers/cards';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { cardSchema } from '../lib/schemas';

const router = Router();

router.use(authenticate);

router.get('/', ctrl.getCards);
router.post('/', validate(cardSchema), ctrl.createCard);
router.put('/:id', validate(cardSchema), ctrl.updateCard);
router.delete('/:id', ctrl.deleteCard);
router.get('/:id/cvv', ctrl.revealCVV);

export default router;
