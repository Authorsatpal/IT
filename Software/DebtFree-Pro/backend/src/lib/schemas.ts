import { z } from 'zod';

// Auth
export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

// Expense
export const expenseSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200),
    amount: z.number().positive('Amount must be positive'),
    category: z.string().min(1, 'Category is required'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    method: z.enum(['CASH', 'CARD', 'UPI', 'NET_BANKING', 'OTHER']).optional(),
    notes: z.string().max(500).optional(),
  }),
});

// Income
export const incomeSchema = z.object({
  body: z.object({
    source: z.string().min(1, 'Source is required').max(200),
    amount: z.number().positive('Amount must be positive'),
    type: z.enum(['RECURRING', 'ONE_TIME']).optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  }),
});

// Lender (EMI)
export const lenderSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Lender name is required').max(200),
    principal: z.number().positive('Principal must be positive'),
    rate: z.number().min(0).max(100, 'Rate must be between 0-100'),
    emi: z.number().positive('EMI must be positive'),
    tenure: z.number().int().positive('Tenure must be positive months'),
    dueDate: z.number().int().min(1).max(31).optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    notes: z.string().max(500).optional(),
  }),
});

// Credit Card
export const cardSchema = z.object({
  body: z.object({
    bank: z.string().min(1, 'Bank name is required').max(100),
    number: z.string().min(4, 'Card number required').max(19),
    cardLimit: z.number().positive('Limit must be positive'),
    expiry: z.string().regex(/^\d{2}\/\d{2}$/, 'Expiry must be MM/YY'),
    cvv: z.string().max(4).optional(),
  }),
});

// Saving
export const savingSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200),
    amount: z.number().positive('Amount must be positive'),
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'ONE_TIME']).optional(),
    type: z.enum(['SAVING', 'MUTUAL_FUND', 'HEALTH', 'TERM', 'OTHER']).optional(),
    total: z.number().min(0).optional(),
  }),
});

// P2P Loan
export const p2pLoanSchema = z.object({
  body: z.object({
    category: z.enum(['LENT', 'BORROWED']).optional(),
    name: z.string().min(1, 'Name is required').max(200),
    mobile: z.string().max(20).optional(),
    amount: z.number().positive('Amount must be positive'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    loanType: z.enum(['INTEREST_FREE', 'INTEREST_BASED']).optional(),
    rate: z.number().min(0).max(100).optional(),
    rateType: z.enum(['MONTH', 'YEAR']).optional(),
  }),
});

// P2P Repayment
export const repaymentSchema = z.object({
  body: z.object({
    amount: z.number().positive('Amount must be positive'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }),
});
