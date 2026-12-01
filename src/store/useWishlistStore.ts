import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistItemEntry {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  image: string;
  category: string;
}

interface WishlistStore {
  items: WishlistItemEntry[];
  toggleItem: (item: WishlistItemEntry) => boolean;
  removeItem: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (item) => {
        const exists = get().items.some((i) => i.id === item.id);
        if (exists) {
          set({ items: get().items.filter((i) => i.id !== item.id) });
          return false;
        } else {
          set({ items: [item, ...get().items] });
          return true;
        }
      },
      removeItem: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) });
      },
      isInWishlist: (id) => get().items.some((i) => i.id === id),
      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "siddhika-wishlist-storage",
    }
  )
);
