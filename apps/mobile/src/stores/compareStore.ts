import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { addToTray, removeFromTray, sanitiseTray, type TrayAddResult } from '@/src/lib/compareTray';

interface CompareState {
  /** Product ids in the order they were added; at most 3. */
  ids: string[];
  add: (productId: string) => TrayAddResult;
  remove: (productId: string) => void;
  clear: () => void;
}

/** Local compare tray (DESIGN.md §5 row 8). Rules live in `lib/compareTray`. */
export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      ids: [],
      add: (productId) => {
        const result = addToTray(get().ids, productId);
        if (result.ok) set({ ids: result.ids });
        return result;
      },
      remove: (productId) => set((state) => ({ ids: removeFromTray(state.ids, productId) })),
      clear: () => set({ ids: [] }),
    }),
    {
      name: 'truelabel.compare',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ ids: state.ids }),
      merge: (persisted, current) => ({
        ...current,
        ids: sanitiseTray((persisted as { ids?: unknown } | null | undefined)?.ids),
      }),
    },
  ),
);
