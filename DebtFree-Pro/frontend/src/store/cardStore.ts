import { create } from 'zustand';
import { api } from '../services/api';

export interface CreditCard {
  id: string;
  bank: string;
  number: string;
  cardLimit: number;
  expiry: string;
  cvv?: string;
}

interface CardState {
  cards: CreditCard[];
  loading: boolean;
  fetchCards: () => Promise<void>;
  addCard: (card: Omit<CreditCard, 'id'>) => Promise<void>;
  updateCard: (id: string, card: Partial<CreditCard>) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  revealCVV: (id: string, cvv: string) => Promise<boolean>;
}

export const useCardStore = create<CardState>((set, get) => ({
  cards: [],
  loading: false,
  fetchCards: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/cards');
      set({
        cards: response.data.data.map((c: any) => ({
          ...c,
          cardLimit: Number(c.cardLimit),
        })),
      });
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      set({ loading: false });
    }
  },
  addCard: async (card) => {
    try {
      const response = await api.post('/cards', card);
      const newCard = {
        ...response.data.data,
        cardLimit: Number(response.data.data.cardLimit),
      };
      set({ cards: [...get().cards, newCard] });
    } catch (error) {
      console.error('Error adding card:', error);
      throw error;
    }
  },
  updateCard: async (id, card) => {
    try {
      const response = await api.put(`/cards/${id}`, card);
      const updated = {
        ...response.data.data,
        cardLimit: Number(response.data.data.cardLimit),
      };
      set({
        cards: get().cards.map((c) => (c.id === id ? updated : c)),
      });
    } catch (error) {
      console.error('Error updating card:', error);
      throw error;
    }
  },
  deleteCard: async (id) => {
    try {
      await api.delete(`/cards/${id}`);
      set({
        cards: get().cards.filter((c) => c.id !== id),
      });
    } catch (error) {
      console.error('Error deleting card:', error);
      throw error;
    }
  },
  revealCVV: async (id, cvv) => {
    try {
      const response = await api.get(`/cards/${id}/cvv`, { params: { cvv } });
      return response.data.valid;
    } catch (error) {
      console.error('Error revealing CVV:', error);
      return false;
    }
  },
}));
