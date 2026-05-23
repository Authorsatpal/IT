import { create } from 'zustand';
import { api } from '../services/api';

export interface Income {
  id: string;
  source: string;
  amount: number;
  type: 'RECURRING' | 'ONE_TIME';
  date: string;
}

interface IncomeState {
  incomeList: Income[];
  loading: boolean;
  fetchIncome: (filters?: any) => Promise<void>;
  addIncome: (income: Omit<Income, 'id'>) => Promise<void>;
  updateIncome: (id: string, income: Partial<Income>) => Promise<void>;
  deleteIncome: (id: string) => Promise<void>;
}

export const useIncomeStore = create<IncomeState>((set, get) => ({
  incomeList: [],
  loading: false,
  fetchIncome: async (filters = {}) => {
    set({ loading: true });
    try {
      const response = await api.get('/income', { params: filters });
      set({ incomeList: response.data.data.map((i: any) => ({ ...i, amount: Number(i.amount) })) });
    } catch (error) {
      console.error('Error fetching income:', error);
    } finally {
      set({ loading: false });
    }
  },
  addIncome: async (income) => {
    try {
      const response = await api.post('/income', income);
      const newInc = { ...response.data.data, amount: Number(response.data.data.amount) };
      set({ incomeList: [newInc, ...get().incomeList] });
    } catch (error) {
      console.error('Error adding income:', error);
      throw error;
    }
  },
  updateIncome: async (id, income) => {
    try {
      const response = await api.put(`/income/${id}`, income);
      const updated = { ...response.data.data, amount: Number(response.data.data.amount) };
      set({
        incomeList: get().incomeList.map((i) => (i.id === id ? updated : i)),
      });
    } catch (error) {
      console.error('Error updating income:', error);
      throw error;
    }
  },
  deleteIncome: async (id) => {
    try {
      await api.delete(`/income/${id}`);
      set({
        incomeList: get().incomeList.filter((i) => i.id !== id),
      });
    } catch (error) {
      console.error('Error deleting income:', error);
      throw error;
    }
  },
}));
