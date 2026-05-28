import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

// GET /api/expenses
export const getExpenses = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, method, startDate, endDate, search, page = '1', limit = '50' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = { userId: req.user!.userId };
    if (category) where.category = category;
    if (method) where.method = method;
    if (search) where.title = { contains: search as string, mode: 'insensitive' };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.expense.count({ where }),
    ]);

    res.json({
      data: expenses,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/expenses
export const createExpense = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, amount, category, date, method, notes } = req.body;

    const expense = await prisma.expense.create({
      data: {
        userId: req.user!.userId,
        title,
        amount,
        category,
        date: new Date(date),
        method: method || 'CASH',
        notes,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        action: 'CREATE',
        entity: 'expense',
        entityId: expense.id,
        details: { title, amount, category },
      },
    });

    res.status(201).json({ data: expense });
  } catch (error) {
    next(error);
  }
};

// PUT /api/expenses/:id
export const updateExpense = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.expense.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Expense not found', 404);

    const { title, amount, category, date, method, notes } = req.body;
    const expense = await prisma.expense.update({
      where: { id },
      data: { title, amount, category, date: new Date(date), method, notes },
    });

    res.json({ data: expense });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/expenses/:id
export const deleteExpense = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.expense.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Expense not found', 404);

    await prisma.expense.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        action: 'DELETE',
        entity: 'expense',
        entityId: id,
      },
    });

    res.json({ message: 'Expense deleted' });
  } catch (error) {
    next(error);
  }
};
