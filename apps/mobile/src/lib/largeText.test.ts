import { describe, expect, it } from 'vitest';

import { isLargeText, LARGE_TEXT_SCALE } from './largeText';

describe('isLargeText', () => {
  it('is false at the default and the first few Dynamic Type sizes', () => {
    expect(isLargeText(1)).toBe(false);
    expect(isLargeText(1.3)).toBe(false);
    expect(isLargeText(LARGE_TEXT_SCALE - 0.01)).toBe(false);
  });

  it('is true from the threshold up to the largest accessibility size', () => {
    expect(isLargeText(LARGE_TEXT_SCALE)).toBe(true);
    expect(isLargeText(2.35)).toBe(true);
    expect(isLargeText(3.1)).toBe(true);
  });
});
