import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export const getSavings = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const savings = await prisma.saving.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ data: savings });
  } catch (error) { next(error); }
};

export const createSaving = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, amount, frequency, type, total } = req.body;
    const saving = await prisma.saving.create({
      data: { userId: req.user!.userId, name, amount, frequency: frequency || 'MONTHLY', type: type || 'SAVING', total: total || 0 },
    });
    res.status(201).json({ data: saving });
  } catch (error) { next(error); }
};

export const updateSaving = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.saving.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Saving record not found', 404);
    const { name, amount, frequency, type, total } = req.body;
    const saving = await prisma.saving.update({ where: { id }, data: { name, amount, frequency, type, total: total ?? existing.total } });
    res.json({ data: saving });
  } catch (error) { next(error); }
};

export const deleteSaving = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.saving.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Saving record not found', 404);
    await prisma.saving.delete({ where: { id } });
    res.json({ message: 'Saving record deleted' });
  } catch (error) { next(error); }
};

export const paySavingPremium = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { date } = req.body;
    const saving = await prisma.saving.findFirst({ where: { id, userId: req.user!.userId } });
    if (!saving) throw new AppError('Saving record not found', 404);
    const paymentDate = date ? new Date(date) : new Date();
    await prisma.$transaction([
      prisma.saving.update({ where: { id }, data: { paidCount: { increment: 1 } } }),
      prisma.expense.create({
        data: {
          userId: req.user!.userId,
          title: `Investment: ${saving.name}`,
          amount: saving.amount,
          category: 'Savings',
          date: paymentDate,
          method: 'NET_BANKING',
          notes: 'Investment premium payment',
        },
      }),
    ]);
    const updated = await prisma.saving.findUnique({ where: { id } });
    res.json({ data: updated, message: 'Premium recorded' });
  } catch (error) { next(error); }
};
