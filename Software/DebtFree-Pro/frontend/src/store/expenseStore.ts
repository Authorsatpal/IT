import { create } from 'zustand';
import { api } from '../services/api';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  method: 'CASH' | 'CARD' | 'UPI' | 'NET_BANKING' | 'OTHER';
  notes?: string;
}

interface ExpenseState {
  expenses: Expense[];
  loading: boolean;
  totalExpenses: number;
  categories: string[];
  fetchExpenses: (filters?: any) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  updateExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  loading: false,
  totalExpenses: 0,
  categories: ['Food', 'Grocery', 'Rent', 'Bills', 'Electricity', 'EMI', 'Medical', 'Education', 'Shopping', 'Fuel', 'Entertainment', 'Travel', 'Savings', 'Other'],
  fetchExpenses: async (filters = {}) => {
    set({ loading: true });
    try {
      const response = await api.get('/expenses', { params: filters });
      set({ 
        expenses: response.data.data.map((e: any) => ({ ...e, amount: Number(e.amount) })), 
        totalExpenses: response.data.pagination.total 
      });
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      set({ loading: false });
    }
  },
  addExpense: async (expense) => {
    try {
      const response = await api.post('/expenses', expense);
      const newExp = { ...response.data.data, amount: Number(response.data.data.amount) };
      set({ expenses: [newExp, ...get().expenses] });
    } catch (error) {
      console.error('Error adding expense:', error);
      throw error;
    }
  },
  updateExpense: async (id, expense) => {
    try {
      const response = await api.put(`/expenses/${id}`, expense);
      const updated = { ...response.data.data, amount: Number(response.data.data.amount) };
      set({
        expenses: get().expenses.map((e) => (e.id === id ? updated : e)),
      });
    } catch (error) {
      console.error('Error updating expense:', error);
      throw error;
    }
  },
  deleteExpense: async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      set({
        expenses: get().expenses.filter((e) => e.id !== id),
      });
    } catch (error) {
      console.error('Error deleting expense:', error);
      throw error;
    }
  },
}));
