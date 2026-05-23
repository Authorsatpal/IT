import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export const getLenders = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lenders = await prisma.lender.findMany({
      where: { userId: req.user!.userId },
      orderBy: { emi: 'desc' },
    });
    res.json({ data: lenders });
  } catch (error) {
    next(error);
  }
};

export const createLender = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, principal, rate, emi, tenure, dueDate, startDate, notes } = req.body;
    const lender = await prisma.lender.create({
      data: {
        userId: req.user!.userId,
        name, principal, rate, emi, tenure,
        dueDate: dueDate || 5,
        startDate: new Date(startDate),
        notes,
      },
    });
    await prisma.auditLog.create({
      data: { userId: req.user!.userId, action: 'CREATE', entity: 'lender', entityId: lender.id, details: { name, principal, emi } },
    });
    res.status(201).json({ data: lender });
  } catch (error) {
    next(error);
  }
};

export const updateLender = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.lender.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Lender not found', 404);

    const { name, principal, rate, emi, tenure, dueDate, startDate, notes } = req.body;
    const lender = await prisma.lender.update({
      where: { id },
      data: { name, principal, rate, emi, tenure, dueDate, startDate: new Date(startDate), notes },
    });
    res.json({ data: lender });
  } catch (error) {
    next(error);
  }
};

export const deleteLender = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.lender.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Lender not found', 404);

    await prisma.lender.delete({ where: { id } });
    res.json({ message: 'Lender deleted' });
  } catch (error) {
    next(error);
  }
};

export const payEMI = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { date } = req.body;

    const lender = await prisma.lender.findFirst({ where: { id, userId: req.user!.userId } });
    if (!lender) throw new AppError('Lender not found', 404);
    if (lender.paidCount >= lender.tenure) throw new AppError('All EMIs already paid', 400);

    const paymentDate = date ? new Date(date) : new Date();

    // Update paid count and log expense atomically
    const [updatedLender] = await prisma.$transaction([
      prisma.lender.update({ where: { id }, data: { paidCount: { increment: 1 } } }),
      prisma.expense.create({
        data: {
          userId: req.user!.userId,
          title: `EMI Payment: ${lender.name}`,
          amount: lender.emi,
          category: 'EMI',
          date: paymentDate,
          method: 'NET_BANKING',
          notes: `EMI payment ${lender.paidCount + 1}/${lender.tenure}`,
        },
      }),
    ]);

    res.json({ data: updatedLender, message: 'EMI payment recorded' });
  } catch (error) {
    next(error);
  }
};

export const undoEMI = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const lender = await prisma.lender.findFirst({ where: { id, userId: req.user!.userId } });
    if (!lender) throw new AppError('Lender not found', 404);
    if (lender.paidCount <= 0) throw new AppError('No payments to undo', 400);

    const updatedLender = await prisma.lender.update({
      where: { id },
      data: { paidCount: { decrement: 1 } },
    });

    res.json({ data: updatedLender, message: 'Last EMI payment undone' });
  } catch (error) {
    next(error);
  }
};

export const forecloseLender = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const lender = await prisma.lender.findFirst({ where: { id, userId: req.user!.userId } });
    if (!lender) throw new AppError('Lender not found', 404);

    const remainingEMIs = lender.tenure - lender.paidCount;
    const forecloseAmount = Number(lender.emi) * remainingEMIs;

    await prisma.$transaction([
      prisma.lender.update({ where: { id }, data: { paidCount: lender.tenure } }),
      prisma.expense.create({
        data: {
          userId: req.user!.userId,
          title: `Foreclosure: ${lender.name}`,
          amount: forecloseAmount,
          category: 'EMI',
          date: new Date(),
          method: 'NET_BANKING',
          notes: 'Loan foreclosure payment',
        },
      }),
    ]);

    res.json({ message: 'Loan foreclosed successfully', forecloseAmount });
  } catch (error) {
    next(error);
  }
};
