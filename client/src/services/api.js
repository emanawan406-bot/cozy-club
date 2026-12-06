import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});
export const errMsg = (e) => e.response?.data?.details?.[0]?.message || e.response?.data?.message || e.message || 'Something went wrong';
export default api;
