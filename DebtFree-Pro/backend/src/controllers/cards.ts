import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export const getCards = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cards = await prisma.creditCard.findMany({
      where: { userId: req.user!.userId },
      select: { id: true, bank: true, number: true, cardLimit: true, expiry: true, createdAt: true },
    });
    res.json({ data: cards });
  } catch (error) {
    next(error);
  }
};

export const createCard = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { bank, number, cardLimit, expiry, cvv } = req.body;

    // Store only last 4 digits
    const maskedNumber = number.replace(/\s/g, '').slice(-4);
    const cvvHash = cvv ? await bcrypt.hash(cvv, 10) : null;

    const card = await prisma.creditCard.create({
      data: {
        userId: req.user!.userId,
        bank,
        number: maskedNumber,
        cardLimit,
        expiry,
        cvvHash,
      },
      select: { id: true, bank: true, number: true, cardLimit: true, expiry: true, createdAt: true },
    });

    res.status(201).json({ data: card });
  } catch (error) {
    next(error);
  }
};

export const updateCard = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.creditCard.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Card not found', 404);

    const { bank, number, cardLimit, expiry, cvv } = req.body;
    const maskedNumber = number.replace(/\s/g, '').slice(-4);
    const cvvHash = cvv ? await bcrypt.hash(cvv, 10) : existing.cvvHash;

    const card = await prisma.creditCard.update({
      where: { id },
      data: { bank, number: maskedNumber, cardLimit, expiry, cvvHash },
      select: { id: true, bank: true, number: true, cardLimit: true, expiry: true, createdAt: true },
    });

    res.json({ data: card });
  } catch (error) {
    next(error);
  }
};

export const deleteCard = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.creditCard.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Card not found', 404);

    await prisma.creditCard.delete({ where: { id } });
    res.json({ message: 'Card removed' });
  } catch (error) {
    next(error);
  }
};

// GET /api/cards/:id/cvv — temporary CVV reveal (hashed, so we can only verify)
export const revealCVV = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { cvv } = req.query;

    const card = await prisma.creditCard.findFirst({ where: { id, userId: req.user!.userId } });
    if (!card) throw new AppError('Card not found', 404);

    if (!card.cvvHash) {
      res.json({ valid: false, message: 'No CVV stored' });
      return;
    }

    const isMatch = cvv ? await bcrypt.compare(cvv as string, card.cvvHash) : false;
    res.json({ valid: isMatch });
  } catch (error) {
    next(error);
  }
};
