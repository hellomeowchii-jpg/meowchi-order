import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
  categoryId: string;
};

type CartStore = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "qty">) => void;
  removeItem: (id: string, variant: string) => void;
  updateQty: (id: string, variant: string, delta: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
};

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        set((state) => {
          const existing = state.items.find(
            (i) => i.id === item.id && i.variant === item.variant
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === item.id && i.variant === item.variant
                  ? { ...i, qty: i.qty + 1 }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...item, qty: 1 }] };
        });
      },

      removeItem: (id, variant) => {
        set((state) => ({
          items: state.items.filter((i) => !(i.id === id && i.variant === variant)),
        }));
      },

      updateQty: (id, variant, delta) => {
        set((state) => {
          const updated = state.items
            .map((i) =>
              i.id === id && i.variant === variant
                ? { ...i, qty: i.qty + delta }
                : i
            )
            .filter((i) => i.qty > 0);
          return { items: updated };
        });
      },

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((s, i) => s + i.qty, 0),

      totalPrice: () => get().items.reduce((s, i) => s + i.price * i.qty, 0),
    }),
    {
      name: "meowchi-cart",
    }
  )
);
