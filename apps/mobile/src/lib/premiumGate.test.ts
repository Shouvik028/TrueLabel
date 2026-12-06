import { describe, expect, it } from 'vitest';

import type { LabelVsLabRow, MockFixture, ProductDetail } from '../data/types';
import fixture from '../data/mock/fixture.json';
import {
  betterRated,
  gateAlternatives,
  gateContaminants,
  gateLabelVsLab,
  gateScoreHistory,
  isLockedRow,
} from './premiumGate';

const PRODUCTS = (fixture as MockFixture).products;

function row(code: LabelVsLabRow['code'], label = 10, lab = 12.34): LabelVsLabRow {
  return { code, label, lab, deviationPct: 23.4, direction: 'over', harmful: true, subScore: 40 };
}

const ALL_CODES: LabelVsLabRow['code'][] = [
  'fibre_g',
  'sodium_mg',
  'carbohydrate_g',
  'sugar_g',
  'protein_g',
  'energy_kcal',
  'sat_fat_g',
  'total_fat_g',
];

describe('gateLabelVsLab', () => {
  it('shows energy, protein and sugar free, in that order, whatever order the data arrives in', () => {
    const { free } = gateLabelVsLab(ALL_CODES.map((c) => row(c)), false);
    expect(free.map((r) => r.code)).toEqual(['energy_kcal', 'protein_g', 'sugar_g']);
  });

  it('fills free rows with the next-highest-weight nutrients when some are missing', () => {
    const rows = ALL_CODES.filter((c) => c !== 'protein_g' && c !== 'energy_kcal').map((c) => row(c));
    const { free } = gateLabelVsLab(rows, false);
    expect(free.map((r) => r.code)).toEqual(['sugar_g', 'sodium_mg', 'total_fat_g']);
  });

  it('needs no lock when there are 3 or fewer rows', () => {
    const rows = [row('energy_kcal'), row('protein_g'), row('sugar_g')];
    expect(gateLabelVsLab(rows, false).rest).toEqual([]);
    expect(gateLabelVsLab(rows.slice(0, 2), false).rest).toEqual([]);
  });

  it('returns real rows for the rest only when Premium', () => {
    const rows = ALL_CODES.map((c) => row(c));
    const premium = gateLabelVsLab(rows, true).rest;
    expect(premium).toHaveLength(5);
    expect(premium.every((r) => !isLockedRow(r))).toBe(true);
  });

  it('never carries a label or lab value for locked rows', () => {
    const rest = gateLabelVsLab(ALL_CODES.map((c) => row(c, 777.5, 888.25)), false).rest;
    expect(rest).toHaveLength(5);
    for (const r of rest) {
      expect(isLockedRow(r)).toBe(true);
      expect(Object.keys(r).sort()).toEqual(['code', 'key', 'locked']);
    }
    const serialised = JSON.stringify(rest);
    expect(serialised).not.toContain('777.5');
    expect(serialised).not.toContain('888.25');
  });
});

describe('gateContaminants and gateScoreHistory', () => {
  it('hides every contaminant value, limit and ratio when not Premium', () => {
    for (const product of PRODUCTS) {
      const gated = gateContaminants(product.premium.contaminants, false);
      expect(gated).toHaveLength(product.premium.contaminants.length);
      for (const r of gated) {
        expect(isLockedRow(r)).toBe(true);
        expect(Object.keys(r).sort()).toEqual(['code', 'key', 'locked']);
      }
    }
  });

  it('returns real contaminants when Premium', () => {
    const product = PRODUCTS[0]!;
    expect(gateContaminants(product.premium.contaminants, true)).toEqual(product.premium.contaminants);
  });

  it('withholds score history unless Premium', () => {
    const history = PRODUCTS.find((p) => p.premium.scoreHistory.length > 1)!.premium.scoreHistory;
    expect(gateScoreHistory(history, false)).toBeNull();
    expect(gateScoreHistory(history, true)).toBe(history);
  });
});

describe('locked output for every mock product contains no Premium values', () => {
  it.each(PRODUCTS.map((p) => [p.name, p] as const))('%s', (_name, product: ProductDetail) => {
    const labelVsLab = gateLabelVsLab(product.premium.labelVsLab, false);
    const lockedOnly = JSON.stringify({
      rest: labelVsLab.rest,
      contaminants: gateContaminants(product.premium.contaminants, false),
      history: gateScoreHistory(product.premium.scoreHistory, false),
    });
    for (const r of product.premium.labelVsLab.slice(3)) {
      // Locked rows are outside the free three; their numbers must not appear.
      const free = labelVsLab.free.map((f) => f.code);
      if (!free.includes(r.code)) expect(lockedOnly).not.toContain(`"lab":${r.lab}`);
    }
    for (const c of product.premium.contaminants) {
      expect(lockedOnly).not.toContain('"ratio"');
      expect(lockedOnly).not.toContain(`"value":${c.value}`);
    }
  });
});

describe('betterRated and gateAlternatives', () => {
  const byGrade = [...PRODUCTS].sort((a, b) => b.gradeComposite - a.gradeComposite);
  const safe = byGrade.filter((p) => p.safety !== 'unsafe');

  it('lists only higher-composite, non-Unsafe products, best first', () => {
    const current = safe[safe.length - 1]!;
    const better = betterRated(current, PRODUCTS);
    expect(better.length).toBeGreaterThan(1);
    expect(better.every((p) => p.gradeComposite > current.gradeComposite && p.safety !== 'unsafe')).toBe(true);
    expect(better.map((p) => p.gradeComposite)).toEqual([...better.map((p) => p.gradeComposite)].sort((a, b) => b - a));
  });

  it('offers any non-Unsafe product when the current one is Unsafe', () => {
    const unsafe = PRODUCTS.find((p) => p.safety === 'unsafe')!;
    const better = betterRated(unsafe, PRODUCTS);
    expect(better.length).toBe(PRODUCTS.filter((p) => p.safety !== 'unsafe').length);
  });

  it('returns nothing for the top product', () => {
    expect(betterRated(safe[0]!, PRODUCTS)).toEqual([]);
  });

  it('gives 1 free alternative and exposes only a count for the rest unless Premium', () => {
    const better = betterRated(safe[safe.length - 1]!, PRODUCTS);
    const locked = gateAlternatives(better, false);
    expect(locked.free).toHaveLength(1);
    expect(locked.rest).toEqual([]);
    expect(locked.lockedCount).toBe(better.length - 1);
    const open = gateAlternatives(better, true);
    expect(open.free).toHaveLength(1);
    expect(open.rest).toHaveLength(better.length - 1);
    expect(open.lockedCount).toBe(0);
  });
});
