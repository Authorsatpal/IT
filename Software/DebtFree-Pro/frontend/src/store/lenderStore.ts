import { create } from 'zustand';
import { api } from '../services/api';

export interface Lender {
  id: string;
  name: string;
  principal: number;
  rate: number;
  emi: number;
  tenure: number;
  paidCount: number;
  dueDate: number;
  startDate: string;
  notes?: string;
}

interface LenderState {
  lenders: Lender[];
  loading: boolean;
  fetchLenders: () => Promise<void>;
  addLender: (lender: Omit<Lender, 'id' | 'paidCount'>) => Promise<void>;
  updateLender: (id: string, lender: Partial<Lender>) => Promise<void>;
  deleteLender: (id: string) => Promise<void>;
  payEMI: (id: string, date?: string) => Promise<void>;
  undoEMI: (id: string) => Promise<void>;
  forecloseLender: (id: string) => Promise<void>;
}

export const useLenderStore = create<LenderState>((set, get) => ({
  lenders: [],
  loading: false,
  fetchLenders: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/lenders');
      set({
        lenders: response.data.data.map((l: any) => ({
          ...l,
          principal: Number(l.principal),
          rate: Number(l.rate),
          emi: Number(l.emi),
        })),
      });
    } catch (error) {
      console.error('Error fetching lenders:', error);
    } finally {
      set({ loading: false });
    }
  },
  addLender: async (lender) => {
    try {
      const response = await api.post('/lenders', lender);
      const newLender = {
        ...response.data.data,
        principal: Number(response.data.data.principal),
        rate: Number(response.data.data.rate),
        emi: Number(response.data.data.emi),
      };
      set({ lenders: [...get().lenders, newLender] });
    } catch (error) {
      console.error('Error adding lender:', error);
      throw error;
    }
  },
  updateLender: async (id, lender) => {
    try {
      const response = await api.put(`/lenders/${id}`, lender);
      const updated = {
        ...response.data.data,
        principal: Number(response.data.data.principal),
        rate: Number(response.data.data.rate),
        emi: Number(response.data.data.emi),
      };
      set({
        lenders: get().lenders.map((l) => (l.id === id ? updated : l)),
      });
    } catch (error) {
      console.error('Error updating lender:', error);
      throw error;
    }
  },
  deleteLender: async (id) => {
    try {
      await api.delete(`/lenders/${id}`);
      set({
        lenders: get().lenders.filter((l) => l.id !== id),
      });
    } catch (error) {
      console.error('Error deleting lender:', error);
      throw error;
    }
  },
  payEMI: async (id, date) => {
    try {
      const response = await api.post(`/lenders/${id}/pay`, { date });
      const updated = {
        ...response.data.data,
        principal: Number(response.data.data.principal),
        rate: Number(response.data.data.rate),
        emi: Number(response.data.data.emi),
      };
      set({
        lenders: get().lenders.map((l) => (l.id === id ? updated : l)),
      });
    } catch (error) {
      console.error('Error paying EMI:', error);
      throw error;
    }
  },
  undoEMI: async (id) => {
    try {
      const response = await api.post(`/lenders/${id}/undo`);
      const updated = {
        ...response.data.data,
        principal: Number(response.data.data.principal),
        rate: Number(response.data.data.rate),
        emi: Number(response.data.data.emi),
      };
      set({
        lenders: get().lenders.map((l) => (l.id === id ? updated : l)),
      });
    } catch (error) {
      console.error('Error undoing EMI:', error);
      throw error;
    }
  },
  forecloseLender: async (id) => {
    try {
      await api.post(`/lenders/${id}/foreclose`);
      set({
        lenders: get().lenders.map((l) =>
          l.id === id ? { ...l, paidCount: l.tenure } : l
        ),
      });
    } catch (error) {
      console.error('Error foreclosing lender:', error);
      throw error;
    }
  },
}));
