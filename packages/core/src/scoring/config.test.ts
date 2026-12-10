import { describe, expect, it } from 'vitest';

import { DEFAULT_TEST_FREQUENCY_MONTHS, TEST_FREQUENCY_MONTHS } from './config';

describe('test frequency config', () => {
  it('allows 1, 2 or 3 months, matching Product.testFrequencyMonths', () => {
    expect([...TEST_FREQUENCY_MONTHS]).toEqual([1, 2, 3]);
  });

  it('defaults to 2 months, one of the allowed values', () => {
    expect(DEFAULT_TEST_FREQUENCY_MONTHS).toBe(2);
    expect((TEST_FREQUENCY_MONTHS as readonly number[]).includes(DEFAULT_TEST_FREQUENCY_MONTHS)).toBe(true);
  });
});
