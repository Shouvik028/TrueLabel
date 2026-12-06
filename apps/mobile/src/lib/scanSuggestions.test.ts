import { describe, expect, it } from 'vitest';

import { ALL_MOCK_PRODUCTS } from '../data/mock/MockProductRepository';

import { pickSuggestions } from './scanSuggestions';

describe('pickSuggestions', () => {
  it('returns three products by default', () => {
    expect(pickSuggestions(ALL_MOCK_PRODUCTS)).toHaveLength(3);
  });

  it('never suggests Unsafe or stale products', () => {
    const picks = pickSuggestions(ALL_MOCK_PRODUCTS, ALL_MOCK_PRODUCTS.length);
    expect(picks.length).toBeGreaterThan(0);
    for (const p of picks) {
      expect(p.safety).not.toBe('unsafe');
      expect(p.isStale).toBe(false);
    }
  });

  it('excludes the mock catalogue Unsafe and stale products', () => {
    const picked = new Set(pickSuggestions(ALL_MOCK_PRODUCTS, 100).map((p) => p.id));
    for (const p of ALL_MOCK_PRODUCTS) {
      if (p.safety === 'unsafe' || p.isStale) expect(picked.has(p.id)).toBe(false);
    }
  });

  it('orders by composite grade, best first', () => {
    const picks = pickSuggestions(ALL_MOCK_PRODUCTS);
    const scores = picks.map((p) => p.gradeComposite);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it('returns fewer when not enough are eligible', () => {
    expect(pickSuggestions(ALL_MOCK_PRODUCTS.filter((p) => p.safety === 'unsafe'))).toEqual([]);
  });
});
