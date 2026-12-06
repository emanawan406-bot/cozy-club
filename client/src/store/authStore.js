import { create } from 'zustand';
import api from '../services/api';

export const useAuth = create((set) => ({
  user: null,
  checked: false,
  fetchMe: async () => {
    try { const { data } = await api.get('/admin/me'); set({ user: data.data, checked: true }); } catch { set({ user: null, checked: true }); }
  },
  login: async (body) => { const { data } = await api.post('/admin/login', body); set({ user: data.data, checked: true }); },
  logout: async () => { try { await api.post('/admin/logout'); } finally { set({ user: null }); } },
}));
