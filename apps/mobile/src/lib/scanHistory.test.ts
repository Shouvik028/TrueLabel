import { describe, expect, it } from 'vitest';

import { addScan, MAX_SCAN_HISTORY, type ScanHistoryItem } from './scanHistory';

const item = (barcode: string, productId: string | null = null, at = '2026-12-06T10:00:00Z'): ScanHistoryItem => ({
  barcode,
  productId,
  scannedAt: at,
});

describe('addScan', () => {
  it('puts the newest scan first', () => {
    const result = addScan([item('1')], item('2'));
    expect(result.map((s) => s.barcode)).toEqual(['2', '1']);
  });

  it('moves a repeat scan to the top with its new details', () => {
    const result = addScan([item('2'), item('1')], item('1', 'p1', '2026-12-07T10:00:00Z'));
    expect(result).toEqual([item('1', 'p1', '2026-12-07T10:00:00Z'), item('2')]);
  });

  it('keeps no-match scans (productId null)', () => {
    expect(addScan([], item('9'))[0]?.productId).toBeNull();
  });

  it('caps the history', () => {
    let history: ScanHistoryItem[] = [];
    for (let i = 0; i < MAX_SCAN_HISTORY + 5; i++) history = addScan(history, item(String(i)));
    expect(history).toHaveLength(MAX_SCAN_HISTORY);
    expect(history[0]?.barcode).toBe(String(MAX_SCAN_HISTORY + 4));
  });
});
