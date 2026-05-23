import { create } from 'zustand';
import { api } from '../services/api';

export interface Saving {
  id: string;
  name: string;
  amount: number;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'ONE_TIME';
  type: 'SAVING' | 'MUTUAL_FUND' | 'HEALTH' | 'TERM' | 'OTHER';
  total: number;
  paidCount: number;
}

interface SavingState {
  savings: Saving[];
  loading: boolean;
  fetchSavings: () => Promise<void>;
  addSaving: (saving: Omit<Saving, 'id' | 'paidCount'>) => Promise<void>;
  updateSaving: (id: string, saving: Partial<Saving>) => Promise<void>;
  deleteSaving: (id: string) => Promise<void>;
  payPremium: (id: string, date?: string) => Promise<void>;
}

export const useSavingStore = create<SavingState>((set, get) => ({
  savings: [],
  loading: false,
  fetchSavings: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/savings');
      set({
        savings: response.data.data.map((s: any) => ({
          ...s,
          amount: Number(s.amount),
          total: Number(s.total),
        })),
      });
    } catch (error) {
      console.error('Error fetching savings:', error);
    } finally {
      set({ loading: false });
    }
  },
  addSaving: async (saving) => {
    try {
      const response = await api.post('/savings', saving);
      const newSaving = {
        ...response.data.data,
        amount: Number(response.data.data.amount),
        total: Number(response.data.data.total),
      };
      set({ savings: [...get().savings, newSaving] });
    } catch (error) {
      console.error('Error adding saving:', error);
      throw error;
    }
  },
  updateSaving: async (id, saving) => {
    try {
      const response = await api.put(`/savings/${id}`, saving);
      const updated = {
        ...response.data.data,
        amount: Number(response.data.data.amount),
        total: Number(response.data.data.total),
      };
      set({
        savings: get().savings.map((s) => (s.id === id ? updated : s)),
      });
    } catch (error) {
      console.error('Error updating saving:', error);
      throw error;
    }
  },
  deleteSaving: async (id) => {
    try {
      await api.delete(`/savings/${id}`);
      set({
        savings: get().savings.filter((s) => s.id !== id),
      });
    } catch (error) {
      console.error('Error deleting saving:', error);
      throw error;
    }
  },
  payPremium: async (id, date) => {
    try {
      const response = await api.post(`/savings/${id}/pay`, { date });
      const updated = {
        ...response.data.data,
        amount: Number(response.data.data.amount),
        total: Number(response.data.data.total),
      };
      set({
        savings: get().savings.map((s) => (s.id === id ? updated : s)),
      });
    } catch (error) {
      console.error('Error paying premium:', error);
      throw error;
    }
  },
}));
