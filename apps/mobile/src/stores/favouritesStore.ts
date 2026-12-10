import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface FavouritesState {
  /** Product ids, newest first. */
  ids: string[];
  toggle: (productId: string) => void;
  clear: () => void;
}

/**
 * Local favourites (guest-friendly, on-device only). feat/saved-and-requests
 * builds the Saved tab on top of this; Phase 3 syncs it to `favourites`.
 */
export const useFavouritesStore = create<FavouritesState>()(
  persist(
    (set) => ({
      ids: [],
      clear: () => set({ ids: [] }),
      toggle: (productId) =>
        set((state) => ({
          ids: state.ids.includes(productId)
            ? state.ids.filter((id) => id !== productId)
            : [productId, ...state.ids],
        })),
    }),
    {
      name: 'truelabel.favourites',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
);

export function useIsFavourite(productId: string): boolean {
  return useFavouritesStore((state) => state.ids.includes(productId));
}
