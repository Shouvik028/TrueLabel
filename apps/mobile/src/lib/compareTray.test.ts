import { describe, expect, it } from 'vitest';

import { addToTray, MAX_COMPARE, removeFromTray, sanitiseTray } from './compareTray';

describe('addToTray', () => {
  it('adds in order up to the maximum', () => {
    let ids: string[] = [];
    for (const id of ['a', 'b', 'c']) {
      const result = addToTray(ids, id);
      expect(result.ok).toBe(true);
      ids = result.ids;
    }
    expect(ids).toEqual(['a', 'b', 'c']);
    expect(MAX_COMPARE).toBe(3);
  });

  it('refuses a 4th product and leaves the tray unchanged', () => {
    const result = addToTray(['a', 'b', 'c'], 'd');
    expect(result).toEqual({ ok: false, reason: 'full', ids: ['a', 'b', 'c'] });
  });

  it('refuses duplicates, even when the tray is full', () => {
    expect(addToTray(['a'], 'a')).toEqual({ ok: false, reason: 'duplicate', ids: ['a'] });
    expect(addToTray(['a', 'b', 'c'], 'b')).toMatchObject({ ok: false, reason: 'duplicate' });
  });

  it('does not mutate its input', () => {
    const ids = ['a'];
    addToTray(ids, 'b');
    expect(ids).toEqual(['a']);
  });
});

describe('removeFromTray', () => {
  it('removes one product and keeps the order', () => {
    expect(removeFromTray(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });

  it('ignores a product that is not in the tray', () => {
    expect(removeFromTray(['a'], 'z')).toEqual(['a']);
  });

  it('frees a slot after a full tray', () => {
    const ids = removeFromTray(['a', 'b', 'c'], 'a');
    expect(addToTray(ids, 'd')).toEqual({ ok: true, ids: ['b', 'c', 'd'] });
  });
});

describe('sanitiseTray', () => {
  it('keeps valid stored ids', () => {
    expect(sanitiseTray(['a', 'b'])).toEqual(['a', 'b']);
  });

  it('drops bad shapes, duplicates and extras', () => {
    expect(sanitiseTray(undefined)).toEqual([]);
    expect(sanitiseTray('a')).toEqual([]);
    expect(sanitiseTray({ 0: 'a' })).toEqual([]);
    expect(sanitiseTray(['a', 1, '', null, 'a', 'b', 'c', 'd'])).toEqual(['a', 'b', 'c']);
  });
});
