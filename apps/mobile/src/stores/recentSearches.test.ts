import { describe, expect, it } from 'vitest';

import { addRecentSearch, MAX_RECENT_SEARCHES } from './recentSearches';

describe('addRecentSearch', () => {
  it('puts the newest query first', () => {
    expect(addRecentSearch(['whey'], 'bar')).toEqual(['bar', 'whey']);
  });

  it('ignores empty and whitespace-only queries', () => {
    expect(addRecentSearch(['whey'], '   ')).toEqual(['whey']);
  });

  it('trims, collapses spaces and moves a case-insensitive duplicate to the front', () => {
    expect(addRecentSearch(['bar', 'Whey Isolate'], '  whey   isolate ')).toEqual(['whey isolate', 'bar']);
  });

  it('keeps at most MAX_RECENT_SEARCHES, dropping the oldest', () => {
    const existing = Array.from({ length: MAX_RECENT_SEARCHES }, (_, i) => `q${i}`);
    const result = addRecentSearch(existing, 'new');
    expect(result).toHaveLength(MAX_RECENT_SEARCHES);
    expect(result[0]).toBe('new');
    expect(result).not.toContain(`q${MAX_RECENT_SEARCHES - 1}`);
  });
});
