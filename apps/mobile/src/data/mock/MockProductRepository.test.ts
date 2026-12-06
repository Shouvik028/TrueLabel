import { describe, expect, it } from 'vitest';

import { MockProductRepository } from './MockProductRepository';
import { matchesFilters, matchesQuery, sortProducts } from './productQuery';

const repo = new MockProductRepository();
const ids = (products: { id: string }[]) => products.map((p) => p.id);

describe('search: query matching', () => {
  it('returns every product for an empty or whitespace query', async () => {
    expect(await repo.search('')).toHaveLength(20);
    expect(await repo.search('   ')).toHaveLength(20);
  });

  it('matches the product name, case-insensitively', async () => {
    const result = await repo.search('PEANUT');
    expect(ids(result).sort()).toEqual(['prod-b01', 'prod-b08']);
  });

  it('matches the brand', async () => {
    const result = await repo.search('northline');
    expect(ids(result).sort()).toEqual(['prod-b03', 'prod-b08', 'prod-w03', 'prod-w08']);
  });

  it('matches the variant', async () => {
    const result = await repo.search('908 g');
    expect(ids(result).sort()).toEqual(['prod-w03', 'prod-w10']);
  });

  it('requires every word to match, across fields and in any order', async () => {
    const result = await repo.search('vanilla sample');
    expect(ids(result)).toEqual(['prod-w02']);
  });

  it('returns an empty list when nothing matches', async () => {
    expect(await repo.search('zzzz-no-such-product')).toEqual([]);
  });

  it('returns summaries without detail-only fields', async () => {
    const [first] = await repo.search('isolate');
    expect(first).not.toHaveProperty('premium');
    expect(first).not.toHaveProperty('labelVersion');
    expect(first).not.toHaveProperty('barcodes');
  });
});

describe('search: filters', () => {
  it('filters by category', async () => {
    const result = await repo.search('', { categoryId: 'cat-protein-bars' });
    expect(result).toHaveLength(10);
    expect(result.every((p) => p.categoryId === 'cat-protein-bars')).toBe(true);
  });

  it('filters by grade', async () => {
    const result = await repo.search('', { grade: 'A' });
    expect(ids(result).sort()).toEqual(['prod-b05', 'prod-w01', 'prod-w07']);
  });

  it('filters by safety', async () => {
    expect(ids(await repo.search('', { safety: 'unsafe' }))).toEqual(['prod-w06']);
    expect(ids(await repo.search('', { safety: 'caution' })).sort()).toEqual(['prod-b02', 'prod-b04']);
  });

  it('filters by accuracy band, including insufficient data', async () => {
    expect(ids(await repo.search('', { accuracyBand: 'inaccurate' })).sort()).toEqual([
      'prod-b01',
      'prod-w04',
    ]);
    expect(ids(await repo.search('', { accuracyBand: 'insufficient_data' }))).toEqual(['prod-w09']);
  });

  it('combines filters and the query with AND', async () => {
    const result = await repo.search('chocolate', { categoryId: 'cat-whey-protein', grade: 'B' });
    expect(ids(result)).toEqual(['prod-w08']);
  });

  it('returns nothing when the filters contradict each other', async () => {
    expect(await repo.search('', { grade: 'A', safety: 'unsafe' })).toEqual([]);
  });

  it('matchesFilters accepts everything when no filters are given', () => {
    const product = { name: 'x', brandName: 'y', variant: null, categoryId: 'c', grade: 'A', safety: 'safe', accuracyBand: 'accurate' } as const;
    expect(matchesFilters(product)).toBe(true);
    expect(matchesFilters(product, {})).toBe(true);
    expect(matchesQuery(product, 'x y')).toBe(true);
  });
});

describe('sort: grade', () => {
  it('orders by composite score, highest first, so same-letter products are ordered', async () => {
    const result = await repo.search('', { grade: 'A' }, 'grade');
    expect(ids(result)).toEqual(['prod-b05', 'prod-w01', 'prod-w07']);
  });

  it('puts Unsafe products last even when their composite beats safe products', async () => {
    const result = await repo.search('', { categoryId: 'cat-whey-protein' }, 'grade');
    const unsafe = result.find((p) => p.safety === 'unsafe');
    expect(unsafe?.id).toBe('prod-w06');
    expect(result[result.length - 1]?.id).toBe('prod-w06');
  });

  it('keeps Unsafe last across the whole catalogue', async () => {
    const result = await repo.search('', undefined, 'grade');
    expect(result[result.length - 1]?.safety).toBe('unsafe');
    expect(result.filter((p) => p.safety !== 'unsafe').every((_, i, safe) => i === 0 || safe[i - 1]!.gradeComposite >= safe[i]!.gradeComposite)).toBe(true);
  });

  it('breaks composite ties by name', () => {
    const base = { safety: 'safe', labelAccuracy: 50, publishedAt: '2026-01-01T00:00:00Z' } as const;
    const sorted = sortProducts(
      [
        { ...base, name: 'Beta', gradeComposite: 70 },
        { ...base, name: 'Alpha', gradeComposite: 70 },
      ],
      'grade',
    );
    expect(sorted.map((p) => p.name)).toEqual(['Alpha', 'Beta']);
  });

  it('listByCategory uses the same ordering', async () => {
    const result = await repo.listByCategory('cat-whey-protein', 'grade');
    expect(result[0]?.id).toBe('prod-w01');
    expect(result[result.length - 1]?.id).toBe('prod-w06');
  });
});

describe('sort: accuracy', () => {
  it('orders highest first and puts null (insufficient data) last', async () => {
    const result = await repo.search('', undefined, 'accuracy');
    expect(result[result.length - 1]?.id).toBe('prod-w09');
    expect(result[result.length - 1]?.labelAccuracy).toBeNull();
    const scored = result.slice(0, -1).map((p) => p.labelAccuracy as number);
    expect(scored).toEqual([...scored].sort((a, b) => b - a));
  });

  it('keeps null last regardless of input order', () => {
    const base = { name: 'n', safety: 'safe', gradeComposite: 50, publishedAt: '2026-01-01T00:00:00Z' } as const;
    const sorted = sortProducts(
      [
        { ...base, name: 'A', labelAccuracy: null },
        { ...base, name: 'B', labelAccuracy: 0 },
        { ...base, name: 'C', labelAccuracy: 80 },
      ],
      'accuracy',
    );
    expect(sorted.map((p) => p.name)).toEqual(['C', 'B', 'A']);
  });
});

describe('sort: recently tested', () => {
  it('orders by newest publishedAt first', async () => {
    const result = await repo.search('', undefined, 'recentlyTested');
    expect(result[0]?.id).toBe('prod-w06');
    const dates = result.map((p) => p.publishedAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe('sort: general', () => {
  it('does not mutate its input and keeps order when no key is given', () => {
    const input = [
      { name: 'B', safety: 'safe', gradeComposite: 10, labelAccuracy: 1, publishedAt: 'b' },
      { name: 'A', safety: 'safe', gradeComposite: 90, labelAccuracy: 2, publishedAt: 'a' },
    ] as const;
    const snapshot = input.map((p) => p.name);
    expect(sortProducts(input, 'grade').map((p) => p.name)).toEqual(['A', 'B']);
    expect(input.map((p) => p.name)).toEqual(snapshot);
    expect(sortProducts(input).map((p) => p.name)).toEqual(['B', 'A']);
  });
});
