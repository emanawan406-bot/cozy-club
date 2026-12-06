import { create } from 'zustand';
import api from '../services/api';

export const useSettings = create((set, get) => ({
  s: { brandName: 'Cozy Club', currency: 'PKR' },
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    try { const { data } = await api.get('/settings/public'); set({ s: data.data, loaded: true }); } catch { /* keep defaults */ }
  },
}));
