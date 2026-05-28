import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export const getIncome = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { startDate, endDate, page = '1', limit = '50' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = { userId: req.user!.userId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    const [income, total] = await Promise.all([
      prisma.income.findMany({
        where,
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.income.count({ where }),
    ]);

    res.json({
      data: income,
      pagination: { page: parseInt(page as string), limit: parseInt(limit as string), total, pages: Math.ceil(total / parseInt(limit as string)) },
    });
  } catch (error) {
    next(error);
  }
};

export const createIncome = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { source, amount, type, date } = req.body;
    const income = await prisma.income.create({
      data: { userId: req.user!.userId, source, amount, type: type || 'RECURRING', date: new Date(date) },
    });
    await prisma.auditLog.create({
      data: { userId: req.user!.userId, action: 'CREATE', entity: 'income', entityId: income.id, details: { source, amount } },
    });
    res.status(201).json({ data: income });
  } catch (error) {
    next(error);
  }
};

export const updateIncome = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.income.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Income record not found', 404);

    const { source, amount, type, date } = req.body;
    const income = await prisma.income.update({
      where: { id },
      data: { source, amount, type, date: new Date(date) },
    });
    res.json({ data: income });
  } catch (error) {
    next(error);
  }
};

export const deleteIncome = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.income.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Income record not found', 404);

    await prisma.income.delete({ where: { id } });
    res.json({ message: 'Income record deleted' });
  } catch (error) {
    next(error);
  }
};
