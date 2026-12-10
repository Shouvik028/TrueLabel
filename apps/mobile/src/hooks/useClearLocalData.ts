import { useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { queryPersister } from '@/src/data/queryPersistence';
import type { LocalDataResetStep } from '@/src/lib/clearLocalData';
import {
  useCompareStore,
  useFavouritesStore,
  useOnboardingStore,
  useRecentSearchesStore,
  useRecentlyViewedStore,
  useRequestsStore,
  useScanHistoryStore,
} from '@/src/stores';

/**
 * What "Clear all local data" resets. The Premium (mock) setting is not in this
 * list on purpose: it is a purchase state, not personal data (see DECISIONS #26).
 * Phase 3 must add a sign-out here and leave server data to "Delete my account".
 */
export function useLocalDataSteps(): LocalDataResetStep[] {
  const queryClient = useQueryClient();

  return useMemo(
    () => [
      { label: 'Saved products (favourites)', reset: () => useFavouritesStore.getState().clear() },
      { label: 'Scan history', reset: () => useScanHistoryStore.getState().clear() },
      { label: 'Test requests and votes made on this device', reset: () => useRequestsStore.getState().clear() },
      { label: 'Compare tray', reset: () => useCompareStore.getState().clear() },
      { label: 'Recent searches', reset: () => useRecentSearchesStore.getState().clear() },
      { label: 'Recently viewed products', reset: () => useRecentlyViewedStore.getState().clear() },
      { label: 'Dietary goals and onboarding progress', reset: () => useOnboardingStore.getState().reset() },
      {
        label: 'Offline copy of product data',
        reset: async () => {
          queryClient.clear();
          await queryPersister.removeClient();
        },
      },
    ],
    [queryClient],
  );
}
