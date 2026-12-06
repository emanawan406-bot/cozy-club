import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCart = create(
  persist(
    (set) => ({
      items: [],
      open: false,
      add: (item) =>
        set((s) => {
          const key = `${item.productId}:${item.variantId}`;
          const ex = s.items.find((i) => i.key === key);
          if (ex) return { open: true, items: s.items.map((i) => (i.key === key ? { ...i, ...item, key, quantity: Math.min(i.quantity + item.quantity, item.maxStock) } : i)) };
          return { open: true, items: [...s.items, { ...item, key }] };
        }),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      setQty: (key, q) => set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, Math.min(q, i.maxStock)) } : i)) })),
      patch: (key, p) => set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, ...p } : i)) })),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: 'cozy-club-cart', partialize: (s) => ({ items: s.items }) }
  )
);
export const cartCount = (s) => s.items.reduce((a, i) => a + i.quantity, 0);
export const cartSubtotal = (s) => s.items.reduce((a, i) => a + i.quantity * i.unitPrice, 0);
