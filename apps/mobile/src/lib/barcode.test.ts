import { describe, expect, it } from 'vitest';

import {
  gtinCheckDigit,
  normalizeBarcode,
  resolveScan,
  updateInvalidStreak,
  type InvalidStreak,
} from './barcode';

describe('gtinCheckDigit', () => {
  it('computes known check digits', () => {
    expect(gtinCheckDigit('890100000001')).toBe(9); // EAN-13 8901000000019
    expect(gtinCheckDigit('01234567890')).toBe(5); // UPC-A 012345678905
    expect(gtinCheckDigit('9638507')).toBe(4); // EAN-8 96385074
  });
});

describe('normalizeBarcode', () => {
  it('keeps a valid EAN-13', () => {
    expect(normalizeBarcode('8901000000019')).toBe('8901000000019');
  });

  it('converts UPC-A to EAN-13 with a leading 0', () => {
    expect(normalizeBarcode('012345678905')).toBe('0012345678905');
  });

  it('keeps a 13-digit code with a leading 0 as the same canonical value', () => {
    expect(normalizeBarcode('0012345678905')).toBe('0012345678905');
  });

  it('keeps a valid EAN-8', () => {
    expect(normalizeBarcode('96385074')).toBe('96385074');
  });

  it('ignores surrounding and inner whitespace', () => {
    expect(normalizeBarcode(' 8901000000019\n')).toBe('8901000000019');
    expect(normalizeBarcode('8901 0000 0001 9')).toBe('8901000000019');
  });

  it('rejects a bad check digit', () => {
    expect(normalizeBarcode('8901000000010')).toBeNull();
    expect(normalizeBarcode('012345678906')).toBeNull();
    expect(normalizeBarcode('96385075')).toBeNull();
  });

  it('rejects wrong lengths and non-digits', () => {
    expect(normalizeBarcode('')).toBeNull();
    expect(normalizeBarcode('123')).toBeNull();
    expect(normalizeBarcode('89010000000190')).toBeNull();
    expect(normalizeBarcode('890100000001')).toBeNull(); // 12 digits, check digit fails
    expect(normalizeBarcode('89010000A0019')).toBeNull();
  });
});

describe('resolveScan', () => {
  const catalogue = new Map([['8901000000019', { id: 'p1' }]]);
  const lookup = async (barcode: string) => catalogue.get(barcode) ?? null;

  it('matches a known barcode', async () => {
    expect(await resolveScan('8901000000019', lookup)).toEqual({
      kind: 'match',
      barcode: '8901000000019',
      product: { id: 'p1' },
    });
  });

  it('looks up UPC-A reads by their EAN-13 form', async () => {
    const upc = new Map([['0012345678905', { id: 'p2' }]]);
    const result = await resolveScan('012345678905', async (b) => upc.get(b) ?? null);
    expect(result).toEqual({ kind: 'match', barcode: '0012345678905', product: { id: 'p2' } });
  });

  it('returns no-match with the canonical barcode for a valid unknown code', async () => {
    expect(await resolveScan('8901000000996', lookup)).toEqual({
      kind: 'no-match',
      barcode: '8901000000996',
    });
  });

  it('returns invalid without calling the lookup', async () => {
    let calls = 0;
    const result = await resolveScan('8901000000010', async () => {
      calls += 1;
      return null;
    });
    expect(result).toEqual({ kind: 'invalid' });
    expect(calls).toBe(0);
  });
});

describe('updateInvalidStreak', () => {
  it('starts a streak without a hint', () => {
    expect(updateInvalidStreak(null, 1000)).toEqual({
      streak: { startedAt: 1000, lastAt: 1000 },
      showHint: false,
    });
  });

  it('shows the hint after 3 seconds of continuous invalid reads', () => {
    let streak: InvalidStreak | null = null;
    let showHint = false;
    for (let t = 0; t <= 3000; t += 500) {
      ({ streak, showHint } = updateInvalidStreak(streak, t));
    }
    expect(showHint).toBe(true);
  });

  it('does not show the hint before 3 seconds', () => {
    let streak: InvalidStreak | null = null;
    let showHint = false;
    for (let t = 0; t < 3000; t += 500) {
      ({ streak, showHint } = updateInvalidStreak(streak, t));
    }
    expect(showHint).toBe(false);
  });

  it('restarts the streak after a gap', () => {
    const first = updateInvalidStreak(null, 0).streak;
    const result = updateInvalidStreak(first, 10_000);
    expect(result.streak.startedAt).toBe(10_000);
    expect(result.showHint).toBe(false);
  });
});
