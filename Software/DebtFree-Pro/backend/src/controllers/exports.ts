import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

export const exportCSV = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { type = 'expenses' } = req.query;

    let rows: string[] = [];

    if (type === 'expenses') {
      const expenses = await prisma.expense.findMany({ where: { userId }, orderBy: { date: 'desc' } });
      rows = ['Date,Title,Category,Amount,Method,Notes'];
      expenses.forEach(e => {
        rows.push(`${e.date.toISOString().split('T')[0]},"${e.title}","${e.category}",${e.amount},"${e.method}","${e.notes || ''}"`);
      });
    } else if (type === 'income') {
      const income = await prisma.income.findMany({ where: { userId }, orderBy: { date: 'desc' } });
      rows = ['Date,Source,Type,Amount'];
      income.forEach(i => {
        rows.push(`${i.date.toISOString().split('T')[0]},"${i.source}","${i.type}",${i.amount}`);
      });
    } else if (type === 'lenders') {
      const lenders = await prisma.lender.findMany({ where: { userId } });
      rows = ['Name,Principal,Rate,EMI,Tenure,PaidCount,DueDate,StartDate,Notes'];
      lenders.forEach(l => {
        rows.push(`"${l.name}",${l.principal},${l.rate},${l.emi},${l.tenure},${l.paidCount},${l.dueDate},${l.startDate.toISOString().split('T')[0]},"${l.notes || ''}"`);
      });
    }

    const csv = rows.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="debtfree-${type}-${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) { next(error); }
};

export const exportJSON = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const [expenses, income, lenders, cards, savings, p2pLoans] = await Promise.all([
      prisma.expense.findMany({ where: { userId } }),
      prisma.income.findMany({ where: { userId } }),
      prisma.lender.findMany({ where: { userId } }),
      prisma.creditCard.findMany({ where: { userId }, select: { id: true, bank: true, number: true, cardLimit: true, expiry: true } }),
      prisma.saving.findMany({ where: { userId } }),
      prisma.p2PLoan.findMany({ where: { userId }, include: { repayments: true } }),
    ]);

    const data = { exportedAt: new Date().toISOString(), expenses, income, lenders, cards, savings, p2pLoans };
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="debtfree-backup-${Date.now()}.json"`);
    res.json(data);
  } catch (error) { next(error); }
};
