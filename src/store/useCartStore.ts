import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  image: string;
  category: string;
  quantity: number;
  variantId?: string;
  variantName?: string;
}

interface CartStore {
  items: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addItem: (item: CartItem) => void;
  removeItem: (id: string, variantId?: string) => void;
  updateQuantity: (id: string, quantity: number, variantId?: string) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  updatePrices: (prices: { id: string; variantId?: string; price: number }[]) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isCartOpen: false,
      setCartOpen: (open) => set({ isCartOpen: open }),
      addItem: (item) => {
        const items = get().items;
        const variantKey = item.variantId || "default";
        const existingItem = items.find(
          (i) => i.id === item.id && (i.variantId || "default") === variantKey
        );

        if (existingItem) {
          set({
            items: items.map((i) =>
              i.id === item.id && (i.variantId || "default") === variantKey
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          });
        } else {
          set({ items: [...items, { ...item, variantId: variantKey }] });
        }
      },
      removeItem: (id, variantId = "default") => {
        set({
          items: get().items.filter(
            (i) => !(i.id === id && (i.variantId || "default") === variantId)
          ),
        });
      },
      updateQuantity: (id, quantity, variantId = "default") => {
        if (quantity <= 0) {
          get().removeItem(id, variantId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.id === id && (i.variantId || "default") === variantId
              ? { ...i, quantity }
              : i
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      getTotalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),
      getTotalPrice: () =>
        get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),
      updatePrices: (prices) => {
        set({
          items: get().items.map((item) => {
            const updated = prices.find(
              (p) => p.id === item.id && (p.variantId || "default") === (item.variantId || "default")
            );
            if (updated && updated.price !== null) {
              return { ...item, price: updated.price };
            }
            return item;
          }),
        });
      },
    }),
    {
      name: "siddhika-cart-storage",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
