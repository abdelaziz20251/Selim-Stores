import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product } from "./productStore";

interface FavoriteState {
  items: Product[];
  toggleFavorite: (product: Product) => void;
  isFavorite: (id: number) => boolean;
  clearFavorites: () => void;
}

export const useFavoriteStore = create<FavoriteState>()(
  persist(
    (set, get) => ({
      items: [],

      toggleFavorite: (product) => {
        const current = get().items;
        const exists = current.some((p) => p.id === product.id);
        if (exists) {
          set({
            items: current.filter((p) => p.id !== product.id),
          });
        } else {
          set({
            items: [...current, product],
          });
        }
      },

      isFavorite: (id) => {
        return get().items.some((p) => p.id === id);
      },

      clearFavorites: () => {
        set({ items: [] });
      },
    }),
    {
      name: "favorite-products",
      storage: createJSONStorage(() => localStorage),
    }
  )
);


