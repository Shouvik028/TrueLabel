import { router } from 'expo-router';
import { useCallback } from 'react';

import { getProductRepository } from '@/src/data';
import { resolveScan } from '@/src/lib/barcode';
import { useScanHistoryStore } from '@/src/stores';

export type ScanOutcome = 'match' | 'no-match' | 'invalid';

/**
 * Shared by the camera and the Developer simulator. Valid reads are recorded in
 * scan history and navigated (match → product, no match → Not tested sheet);
 * invalid reads change nothing and let the caller decide what to show.
 */
export function useScanResolver() {
  const record = useScanHistoryStore((state) => state.record);

  return useCallback(
    async (raw: string): Promise<ScanOutcome> => {
      const result = await resolveScan(raw, (barcode) => getProductRepository().getByBarcode(barcode));
      if (result.kind === 'match') {
        record(result.barcode, result.product.id);
        router.push({ pathname: '/product/[id]', params: { id: result.product.id } });
      } else if (result.kind === 'no-match') {
        record(result.barcode, null);
        router.push({ pathname: '/not-tested', params: { barcode: result.barcode } });
      }
      return result.kind;
    },
    [record],
  );
}
