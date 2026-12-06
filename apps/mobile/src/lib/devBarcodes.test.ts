import { describe, expect, it } from 'vitest';

import { MockProductRepository } from '../data/mock/MockProductRepository';

import { resolveScan } from './barcode';
import { DEV_BARCODES } from './devBarcodes';

const repo = new MockProductRepository();

describe('DEV_BARCODES', () => {
  it.each(DEV_BARCODES)('$barcode resolves as $expect', async ({ barcode, expect: kind }) => {
    const result = await resolveScan(barcode, (b) => repo.getByBarcode(b));
    expect(result.kind).toBe(kind);
  });

  it('covers every outcome', () => {
    expect(new Set(DEV_BARCODES.map((b) => b.expect))).toEqual(
      new Set(['match', 'no-match', 'invalid']),
    );
  });
});
