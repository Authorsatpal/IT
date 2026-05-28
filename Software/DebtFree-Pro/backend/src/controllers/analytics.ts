import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [monthlyIncome, monthlyExpenses, lenders, savings, p2pLoans] = await Promise.all([
      prisma.income.aggregate({ where: { userId, date: { gte: monthStart, lte: monthEnd } }, _sum: { amount: true } }),
      prisma.expense.aggregate({ where: { userId, date: { gte: monthStart, lte: monthEnd } }, _sum: { amount: true } }),
      prisma.lender.findMany({ where: { userId } }),
      prisma.saving.findMany({ where: { userId } }),
      prisma.p2PLoan.findMany({ where: { userId, status: 'PENDING' }, include: { repayments: true } }),
    ]);

    const totalIncome = Number(monthlyIncome._sum.amount || 0);
    const totalExpenses = Number(monthlyExpenses._sum.amount || 0);

    let totalPrincipal = 0, totalRemaining = 0, totalInterestLeft = 0;
    lenders.forEach(l => {
      const totalPayable = Number(l.emi) * l.tenure;
      const paidAmount = Number(l.emi) * l.paidCount;
      const remaining = totalPayable - paidAmount;
      const principalRemaining = Number(l.principal) - (Number(l.principal) / l.tenure * l.paidCount);
      totalPrincipal += Number(l.principal);
      totalRemaining += remaining;
      totalInterestLeft += Math.max(0, remaining - principalRemaining);
    });

    const p2pBorrowed = p2pLoans
      .filter(l => l.category === 'BORROWED')
      .reduce((sum, l) => {
        const received = l.repayments.reduce((s, r) => s + Number(r.amount), 0);
        return sum + (Number(l.amount) - received);
      }, 0);

    totalPrincipal += p2pBorrowed;
    totalRemaining += p2pBorrowed;

    const totalInvested = savings
      .filter(s => s.type === 'SAVING' || s.type === 'MUTUAL_FUND')
      .reduce((sum, s) => sum + Number(s.total) + (s.paidCount * Number(s.amount)), 0);

    const recentExpenses = await prisma.expense.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 5,
    });

    const upcomingEMIs = await prisma.lender.findMany({
      where: { userId },
      orderBy: { dueDate: 'asc' },
    });

    res.json({
      data: {
        monthlyIncome: totalIncome,
        monthlyExpenses: totalExpenses,
        netBalance: totalIncome - totalExpenses,
        totalInvested,
        totalPrincipal,
        totalRemaining,
        totalInterestLeft,
        recentExpenses,
        upcomingEMIs,
      },
    });
  } catch (error) { next(error); }
};

export const getMonthlyTrends = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const months: { label: string; income: number; expenses: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

      const [inc, exp] = await Promise.all([
        prisma.income.aggregate({ where: { userId, date: { gte: start, lte: end } }, _sum: { amount: true } }),
        prisma.expense.aggregate({ where: { userId, date: { gte: start, lte: end } }, _sum: { amount: true } }),
      ]);

      months.push({
        label: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
        income: Number(inc._sum.amount || 0),
        expenses: Number(exp._sum.amount || 0),
      });
    }

    res.json({ data: months });
  } catch (error) { next(error); }
};

export const getCategoryBreakdown = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { month, year } = req.query;

    const where: any = { userId };
    if (month !== undefined && year !== undefined) {
      const start = new Date(Number(year), Number(month), 1);
      const end = new Date(Number(year), Number(month) + 1, 0, 23, 59, 59);
      where.date = { gte: start, lte: end };
    }

    const expenses = await prisma.expense.findMany({ where, select: { category: true, amount: true } });
    const breakdown: Record<string, number> = {};
    expenses.forEach(e => {
      breakdown[e.category] = (breakdown[e.category] || 0) + Number(e.amount);
    });

    const sorted = Object.entries(breakdown)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    res.json({ data: sorted });
  } catch (error) { next(error); }
};
