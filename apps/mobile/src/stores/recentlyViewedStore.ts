import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { addRecentlyViewed, sanitiseRecentlyViewed } from '@/src/lib/recentlyViewed';

interface RecentlyViewedState {
  /** Product ids, newest first, at most 20. */
  ids: string[];
  record: (productId: string) => void;
  clear: () => void;
}

/**
 * Products whose page was opened on this device. Feeds Home's "Recently viewed"
 * row; the product data itself comes from the persisted query cache, so the row
 * also works offline. Phase 3 can keep this local (it is not account data).
 */
export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      ids: [],
      record: (productId) => set((state) => ({ ids: addRecentlyViewed(state.ids, productId) })),
      clear: () => set({ ids: [] }),
    }),
    {
      name: 'truelabel.recently-viewed',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ ids: state.ids }),
      merge: (persisted, current) => ({
        ...current,
        ids: sanitiseRecentlyViewed((persisted as { ids?: unknown } | null | undefined)?.ids),
      }),
    },
  ),
);
