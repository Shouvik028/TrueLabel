import { describe, expect, it } from 'vitest';

import type { MockFixture } from '@/src/data/types';

import fixture from '../data/mock/fixture.json';

import { buildCompareColumn, COMPARE_NUTRIENTS } from './compareRows';

const ALL_MOCK_PRODUCTS = (fixture as MockFixture).products;

describe('buildCompareColumn', () => {
  it('uses the lab-measured value and the additive count for every mock product', () => {
    for (const product of ALL_MOCK_PRODUCTS) {
      const column = buildCompareColumn(product);
      expect(column.additiveCount).toBe(product.additives.length);
      for (const code of COMPARE_NUTRIENTS) {
        const row = product.premium.labelVsLab.find((r) => r.code === code);
        expect(column.nutrients[code]).toBe(row ? row.lab : null);
      }
    }
  });

  it('gives null, not zero, for a nutrient with no lab value', () => {
    const base = ALL_MOCK_PRODUCTS[0]!;
    const stripped = {
      ...base,
      premium: { ...base.premium, labelVsLab: base.premium.labelVsLab.filter((r) => r.code !== 'fibre_g') },
    };
    expect(buildCompareColumn(stripped).nutrients.fibre_g).toBeNull();
  });
});
