import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { addScan, type ScanHistoryItem } from '@/src/lib/scanHistory';

interface ScanHistoryState {
  /** Newest first. Matches and no-match scans; invalid reads are never recorded. */
  items: ScanHistoryItem[];
  record: (barcode: string, productId: string | null) => void;
  clear: () => void;
}

/**
 * Local scan history (guest-friendly, on-device only). feat/saved-and-requests
 * builds the Saved → History tab on this; Phase 3 syncs it to `scan_history`.
 */
export const useScanHistoryStore = create<ScanHistoryState>()(
  persist(
    (set) => ({
      items: [],
      record: (barcode, productId) =>
        set((state) => ({
          items: addScan(state.items, { barcode, productId, scannedAt: new Date().toISOString() }),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'truelabel.scan-history',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
