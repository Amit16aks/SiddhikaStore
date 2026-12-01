import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecentlyViewedStore {
  productIds: string[];
  addProduct: (id: string) => void;
  clearHistory: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedStore>()(
  persist(
    (set, get) => ({
      productIds: [],
      addProduct: (id) => {
        const current = get().productIds.filter((pid) => pid !== id);
        set({ productIds: [id, ...current].slice(0, 8) });
      },
      clearHistory: () => set({ productIds: [] }),
    }),
    {
      name: "siddhika-recently-viewed",
    }
  )
);
