import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WishlistItem = {
  id: string;
  slug: string;
  name: string;
  price_fcfa: number;
  image: string;
};

type WishlistState = {
  items: WishlistItem[];
  toggle: (item: WishlistItem) => void;
  isInWishlist: (id: string) => boolean;
  remove: (id: string) => void;
};

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => set((s) => {
        const exists = s.items.find((i) => i.id === item.id);
        return {
          items: exists
            ? s.items.filter((i) => i.id !== item.id)
            : [...s.items, item],
        };
      }),
      isInWishlist: (id) => get().items.some((i) => i.id === id),
      remove: (id) => set((s) => ({
        items: s.items.filter((i) => i.id !== id),
      })),
    }),
    { name: "dd-wishlist" }
  )
);