import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface PremiumState {
  isPremium: boolean;
  setPremium: (value: boolean) => void;
}

/**
 * Mock Premium flag (DECISIONS #6, #22). feat/premium-and-compare replaces
 * this with `MockPremiumService`; until then Profile → Developer toggles it.
 */
export const usePremiumStore = create<PremiumState>()(
  persist(
    (set) => ({
      isPremium: false,
      setPremium: (isPremium) => set({ isPremium }),
    }),
    {
      name: 'truelabel.premium',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ isPremium: state.isPremium }),
    },
  ),
);
