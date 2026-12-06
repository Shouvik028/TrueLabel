import { useScanHistoryStore, useFavouritesStore } from '@/src/stores';
import type { ScanHistoryItem } from '@/src/lib/scanHistory';

/**
 * The Saved tab reads favourites and scan history only through these hooks.
 * Phase 3 swaps their internals for Supabase (`favourites`, `scan_history`).
 */

export function useFavourites(): { ids: string[]; remove: (productId: string) => void } {
  const ids = useFavouritesStore((state) => state.ids);
  const toggle = useFavouritesStore((state) => state.toggle);
  // Saved only ever removes; the store's toggle on a present id is a removal.
  return { ids, remove: toggle };
}

export function useScanHistory(): { items: ScanHistoryItem[]; clear: () => void } {
  const items = useScanHistoryStore((state) => state.items);
  const clear = useScanHistoryStore((state) => state.clear);
  return { items, clear };
}
