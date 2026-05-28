import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo user
  const passwordHash = await bcrypt.hash('Demo@1234', 12);
  const user = await prisma.user.upsert({
    where: { email: 'demo@debtfree.app' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@debtfree.app',
      passwordHash,
      role: 'USER',
    },
  });

  console.log(`✅ Created user: ${user.email}`);

  // Seed Income
  const today = new Date();
  const m = (offset: number) => new Date(today.getFullYear(), today.getMonth() - offset, 1);

  await prisma.income.createMany({
    data: [
      { userId: user.id, source: 'Monthly Salary', amount: 85000, type: 'RECURRING', date: m(0) },
      { userId: user.id, source: 'Monthly Salary', amount: 85000, type: 'RECURRING', date: m(1) },
      { userId: user.id, source: 'Monthly Salary', amount: 85000, type: 'RECURRING', date: m(2) },
      { userId: user.id, source: 'Freelance Project', amount: 15000, type: 'ONE_TIME', date: m(1) },
      { userId: user.id, source: 'Stock Dividend', amount: 3200, type: 'ONE_TIME', date: m(0) },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seeded income');

  // Seed Expenses
  await prisma.expense.createMany({
    data: [
      { userId: user.id, title: 'Grocery Shopping', amount: 4200, category: 'Grocery', date: new Date(today.getFullYear(), today.getMonth(), 3), method: 'UPI' },
      { userId: user.id, title: 'Monthly Rent', amount: 18000, category: 'Rent', date: new Date(today.getFullYear(), today.getMonth(), 1), method: 'NET_BANKING' },
      { userId: user.id, title: 'Electricity Bill', amount: 1850, category: 'Electricity', date: new Date(today.getFullYear(), today.getMonth(), 5), method: 'UPI' },
      { userId: user.id, title: 'Lunch & Dinner', amount: 2600, category: 'Food', date: new Date(today.getFullYear(), today.getMonth(), 8), method: 'CASH' },
      { userId: user.id, title: 'Petrol', amount: 1200, category: 'Fuel', date: new Date(today.getFullYear(), today.getMonth(), 10), method: 'CASH' },
      { userId: user.id, title: 'Netflix + Hotstar', amount: 649, category: 'Entertainment', date: new Date(today.getFullYear(), today.getMonth(), 2), method: 'CARD' },
      { userId: user.id, title: 'Doctor Visit', amount: 800, category: 'Medical', date: new Date(today.getFullYear(), today.getMonth(), 12), method: 'CASH' },
      { userId: user.id, title: 'Mobile Recharge', amount: 299, category: 'Bills', date: new Date(today.getFullYear(), today.getMonth(), 1), method: 'UPI' },
      { userId: user.id, title: 'Online Shopping', amount: 3400, category: 'Shopping', date: new Date(today.getFullYear(), today.getMonth(), 15), method: 'CARD' },
      { userId: user.id, title: 'EMI Payment: HDFC Home Loan', amount: 22000, category: 'EMI', date: new Date(today.getFullYear(), today.getMonth(), 5), method: 'NET_BANKING' },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seeded expenses');

  // Seed Lenders (EMI)
  const homeLoan = await prisma.lender.create({
    data: {
      userId: user.id,
      name: 'HDFC Home Loan',
      principal: 3500000,
      rate: 8.5,
      emi: 30000,
      tenure: 240,
      paidCount: 36,
      dueDate: 5,
      startDate: new Date(today.getFullYear() - 3, today.getMonth(), 1),
      notes: 'Primary home loan',
    },
  });

  await prisma.lender.create({
    data: {
      userId: user.id,
      name: 'SBI Car Loan',
      principal: 800000,
      rate: 9.2,
      emi: 16500,
      tenure: 60,
      paidCount: 18,
      dueDate: 10,
      startDate: new Date(today.getFullYear() - 1, today.getMonth() - 6, 1),
      notes: 'Maruti Swift loan',
    },
  });

  console.log(`✅ Seeded lenders`);

  // Seed Credit Cards
  await prisma.creditCard.createMany({
    data: [
      { userId: user.id, bank: 'HDFC', number: '1234', cardLimit: 150000, expiry: '12/27' },
      { userId: user.id, bank: 'ICICI', number: '5678', cardLimit: 100000, expiry: '08/26' },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seeded credit cards');

  // Seed Savings
  await prisma.saving.createMany({
    data: [
      { userId: user.id, name: 'LIC Endowment Policy', amount: 12000, frequency: 'YEARLY', type: 'SAVING', total: 60000, paidCount: 5 },
      { userId: user.id, name: 'Mirae Asset SIP', amount: 5000, frequency: 'MONTHLY', type: 'MUTUAL_FUND', total: 0, paidCount: 12 },
      { userId: user.id, name: 'Star Health Insurance', amount: 18000, frequency: 'YEARLY', type: 'HEALTH', total: 0, paidCount: 2 },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seeded savings');

  // Seed P2P Loans
  const p2pLoan = await prisma.p2PLoan.create({
    data: {
      userId: user.id,
      category: 'LENT',
      name: 'Rahul Sharma',
      mobile: '9876543210',
      amount: 25000,
      date: new Date(today.getFullYear(), today.getMonth() - 2, 15),
      returnDate: new Date(today.getFullYear(), today.getMonth() + 1, 15),
      loanType: 'INTEREST_FREE',
      rate: 0,
      rateType: 'MONTH',
      status: 'PENDING',
    },
  });

  await prisma.p2PRepayment.create({
    data: { loanId: p2pLoan.id, amount: 10000, date: new Date(today.getFullYear(), today.getMonth() - 1, 10) },
  });

  console.log('✅ Seeded P2P loans');
  console.log('\n🎉 Seed complete!');
  console.log('📧 Demo login: demo@debtfree.app');
  console.log('🔑 Demo password: Demo@1234');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
