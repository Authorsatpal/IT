import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export const getLoans = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const loans = await prisma.p2PLoan.findMany({
      where: { userId: req.user!.userId },
      include: { repayments: { orderBy: { date: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ data: loans });
  } catch (error) { next(error); }
};

export const createLoan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, name, mobile, amount, date, returnDate, loanType, rate, rateType } = req.body;
    const loan = await prisma.p2PLoan.create({
      data: {
        userId: req.user!.userId,
        category: category || 'LENT',
        name, mobile, amount,
        date: new Date(date),
        returnDate: returnDate ? new Date(returnDate) : null,
        loanType: loanType || 'INTEREST_FREE',
        rate: rate || 0,
        rateType: rateType || 'MONTH',
      },
      include: { repayments: true },
    });
    res.status(201).json({ data: loan });
  } catch (error) { next(error); }
};

export const updateLoan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.p2PLoan.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Loan not found', 404);
    const { category, name, mobile, amount, date, returnDate, loanType, rate, rateType } = req.body;
    const loan = await prisma.p2PLoan.update({
      where: { id },
      data: { category, name, mobile, amount, date: new Date(date), returnDate: returnDate ? new Date(returnDate) : null, loanType, rate: rate || 0, rateType },
      include: { repayments: true },
    });
    res.json({ data: loan });
  } catch (error) { next(error); }
};

export const deleteLoan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.p2PLoan.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Loan not found', 404);
    await prisma.p2PLoan.delete({ where: { id } });
    res.json({ message: 'Loan record deleted' });
  } catch (error) { next(error); }
};

export const addRepayment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { amount, date } = req.body;
    const loan = await prisma.p2PLoan.findFirst({ where: { id, userId: req.user!.userId }, include: { repayments: true } });
    if (!loan) throw new AppError('Loan not found', 404);

    const repayment = await prisma.p2PRepayment.create({ data: { loanId: id, amount, date: new Date(date) } });

    // Log as income/expense depending on category
    if (loan.category === 'BORROWED') {
      await prisma.expense.create({
        data: { userId: req.user!.userId, title: `Debt Repayment: ${loan.name}`, amount, category: 'EMI', date: new Date(date), method: 'NET_BANKING', notes: 'P2P loan repayment' },
      });
    } else {
      await prisma.income.create({
        data: { userId: req.user!.userId, source: `Loan Recovery: ${loan.name}`, amount, date: new Date(date), type: 'ONE_TIME' },
      });
    }

    // Check if fully repaid
    const totalReceived = loan.repayments.reduce((s, r) => s + Number(r.amount), 0) + Number(amount);
    if (totalReceived >= Number(loan.amount)) {
      await prisma.p2PLoan.update({ where: { id }, data: { status: 'SETTLED' } });
    }

    res.status(201).json({ data: repayment, message: `Recorded ₹${amount} repayment` });
  } catch (error) { next(error); }
};

export const settleLoan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.p2PLoan.findFirst({ where: { id, userId: req.user!.userId } });
    if (!existing) throw new AppError('Loan not found', 404);
    await prisma.p2PLoan.update({ where: { id }, data: { status: 'SETTLED' } });
    res.json({ message: 'Loan marked as settled' });
  } catch (error) { next(error); }
};
