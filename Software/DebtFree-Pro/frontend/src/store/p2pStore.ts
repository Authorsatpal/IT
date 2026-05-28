import { create } from 'zustand';
import { api } from '../services/api';

export interface Repayment {
  id: string;
  amount: number;
  date: string;
}

export interface P2PLoan {
  id: string;
  category: 'LENT' | 'BORROWED';
  name: string;
  mobile?: string;
  amount: number;
  date: string;
  returnDate?: string;
  loanType: 'INTEREST_FREE' | 'INTEREST_BASED';
  rate: number;
  rateType: 'MONTH' | 'YEAR';
  status: 'PENDING' | 'SETTLED';
  repayments: Repayment[];
}

interface P2PState {
  loans: P2PLoan[];
  loading: boolean;
  fetchLoans: () => Promise<void>;
  addLoan: (loan: Omit<P2PLoan, 'id' | 'status' | 'repayments'>) => Promise<void>;
  updateLoan: (id: string, loan: Partial<P2PLoan>) => Promise<void>;
  deleteLoan: (id: string) => Promise<void>;
  addRepayment: (id: string, amount: number, date: string) => Promise<void>;
  settleLoan: (id: string) => Promise<void>;
}

export const useP2PStore = create<P2PState>((set, get) => ({
  loans: [],
  loading: false,
  fetchLoans: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/p2p');
      set({
        loans: response.data.data.map((l: any) => ({
          ...l,
          amount: Number(l.amount),
          rate: Number(l.rate),
          repayments: l.repayments.map((r: any) => ({
            ...r,
            amount: Number(r.amount),
          })),
        })),
      });
    } catch (error) {
      console.error('Error fetching P2P loans:', error);
    } finally {
      set({ loading: false });
    }
  },
  addLoan: async (loan) => {
    try {
      const response = await api.post('/p2p', loan);
      const newLoan = {
        ...response.data.data,
        amount: Number(response.data.data.amount),
        rate: Number(response.data.data.rate),
        repayments: [],
      };
      set({ loans: [newLoan, ...get().loans] });
    } catch (error) {
      console.error('Error adding loan:', error);
      throw error;
    }
  },
  updateLoan: async (id, loan) => {
    try {
      const response = await api.put(`/p2p/${id}`, loan);
      const updated = {
        ...response.data.data,
        amount: Number(response.data.data.amount),
        rate: Number(response.data.data.rate),
        repayments: response.data.data.repayments.map((r: any) => ({
          ...r,
          amount: Number(r.amount),
        })),
      };
      set({
        loans: get().loans.map((l) => (l.id === id ? updated : l)),
      });
    } catch (error) {
      console.error('Error updating loan:', error);
      throw error;
    }
  },
  deleteLoan: async (id) => {
    try {
      await api.delete(`/p2p/${id}`);
      set({
        loans: get().loans.filter((l) => l.id !== id),
      });
    } catch (error) {
      console.error('Error deleting loan:', error);
      throw error;
    }
  },
  addRepayment: async (id, amount, date) => {
    try {
      await api.post(`/p2p/${id}/repayment`, { amount, date });
      // Refetch loans to get updated payments and settled status
      await get().fetchLoans();
    } catch (error) {
      console.error('Error adding repayment:', error);
      throw error;
    }
  },
  settleLoan: async (id) => {
    try {
      await api.post(`/p2p/${id}/settle`);
      set({
        loans: get().loans.map((l) =>
          l.id === id ? { ...l, status: 'SETTLED' } : l
        ),
      });
    } catch (error) {
      console.error('Error settling loan:', error);
      throw error;
    }
  },
}));
