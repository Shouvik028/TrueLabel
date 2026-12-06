import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { addRecentSearch } from './recentSearches';

interface RecentSearchesState {
  searches: string[];
  /** Call on submit or when a result is tapped, never per keystroke. */
  add: (query: string) => void;
  remove: (query: string) => void;
  clear: () => void;
}

export const useRecentSearchesStore = create<RecentSearchesState>()(
  persist(
    (set) => ({
      searches: [],
      add: (query) => set((state) => ({ searches: addRecentSearch(state.searches, query) })),
      remove: (query) => set((state) => ({ searches: state.searches.filter((s) => s !== query) })),
      clear: () => set({ searches: [] }),
    }),
    {
      name: 'truelabel.recent-searches',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ searches: state.searches }),
    },
  ),
);
