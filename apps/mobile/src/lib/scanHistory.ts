export const MAX_SCAN_HISTORY = 50;

export interface ScanHistoryItem {
  barcode: string;
  /** null when the scan matched no tested product. */
  productId: string | null;
  scannedAt: string;
}

/** Newest first; a repeat scan of the same barcode moves to the top. Capped. */
export function addScan(history: ScanHistoryItem[], item: ScanHistoryItem): ScanHistoryItem[] {
  const rest = history.filter((entry) => entry.barcode !== item.barcode);
  return [item, ...rest].slice(0, MAX_SCAN_HISTORY);
}
