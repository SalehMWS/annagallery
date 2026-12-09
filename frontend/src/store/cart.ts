"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  variantId: number;
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  size: string;
  colorName: string;
  colorHex: string;
  qty: number;
  maxStock: number;
};

type CartState = {
  items: CartItem[];
  open: boolean;
  add: (item: CartItem) => void;
  setQty: (variantId: number, qty: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
  /** apply live stock/price from the server quote */
  sync: (lines: { variant_id: number; available: number; unit_price: number }[]) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      add: (item) =>
        set((s) => {
          const existing = s.items.find((i) => i.variantId === item.variantId);
          const items = existing
            ? s.items.map((i) =>
                i.variantId === item.variantId ? { ...i, ...item, qty: Math.min(i.qty + item.qty, item.maxStock) } : i,
              )
            : [...s.items, { ...item, qty: Math.min(item.qty, item.maxStock) }];
          return { items, open: true };
        }),
      setQty: (variantId, qty) =>
        set((s) => ({
          items: s.items.map((i) => (i.variantId === variantId ? { ...i, qty: Math.max(1, Math.min(qty, i.maxStock || 1)) } : i)),
        })),
      remove: (variantId) => set((s) => ({ items: s.items.filter((i) => i.variantId !== variantId) })),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ open }),
      sync: (lines) =>
        set((s) => ({
          items: s.items.map((i) => {
            const l = lines.find((x) => x.variant_id === i.variantId);
            if (!l) return i;
            return { ...i, maxStock: l.available, price: l.unit_price || i.price, qty: l.available ? Math.min(i.qty, l.available) : i.qty };
          }),
        })),
    }),
    { name: "anna-cart", partialize: (s) => ({ items: s.items }) },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((n, i) => n + i.qty * i.price, 0);
