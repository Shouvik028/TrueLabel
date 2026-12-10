import { describe, expect, it } from 'vitest';

import { MAX_RECENTLY_VIEWED, addRecentlyViewed, sanitiseRecentlyViewed } from './recentlyViewed';

describe('addRecentlyViewed', () => {
  it('puts the newest id first', () => {
    expect(addRecentlyViewed(['a', 'b'], 'c')).toEqual(['c', 'a', 'b']);
  });

  it('de-duplicates: a revisit moves the id to the front without repeating it', () => {
    expect(addRecentlyViewed(['a', 'b', 'c'], 'c')).toEqual(['c', 'a', 'b']);
  });

  it('caps the list at 20, dropping the oldest', () => {
    let ids: string[] = [];
    for (let i = 1; i <= 25; i += 1) ids = addRecentlyViewed(ids, `p${i}`);
    expect(MAX_RECENTLY_VIEWED).toBe(20);
    expect(ids).toHaveLength(20);
    expect(ids[0]).toBe('p25');
    expect(ids[19]).toBe('p6');
    expect(ids).not.toContain('p5');
  });

  it('keeps the cap when revisiting an id in a full list', () => {
    const full = Array.from({ length: 20 }, (_, i) => `p${i}`);
    const next = addRecentlyViewed(full, 'p19');
    expect(next).toHaveLength(20);
    expect(next[0]).toBe('p19');
  });

  it('ignores an empty id and does not mutate the input', () => {
    const input = ['a'];
    expect(addRecentlyViewed(input, '  ')).toEqual(['a']);
    addRecentlyViewed(input, 'b');
    expect(input).toEqual(['a']);
  });
});

describe('sanitiseRecentlyViewed', () => {
  it('returns an empty list for non-arrays', () => {
    expect(sanitiseRecentlyViewed(undefined)).toEqual([]);
    expect(sanitiseRecentlyViewed('x')).toEqual([]);
  });

  it('drops non-strings, empties and duplicates, and caps at 20', () => {
    expect(sanitiseRecentlyViewed(['a', 1, '', 'a', null, 'b'])).toEqual(['a', 'b']);
    const many = Array.from({ length: 30 }, (_, i) => `p${i}`);
    expect(sanitiseRecentlyViewed(many)).toHaveLength(20);
  });
});
