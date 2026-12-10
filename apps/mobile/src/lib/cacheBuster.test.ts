import { METHODOLOGY_VERSION } from '@truelabel/core';
import { describe, expect, it } from 'vitest';

import fixture from '../data/mock/fixture.json';
import { buildCacheBuster } from './cacheBuster';

describe('buildCacheBuster', () => {
  it('changes when the methodology version changes', () => {
    expect(buildCacheBuster('v1', 'abc')).not.toBe(buildCacheBuster('v2', 'abc'));
  });

  it('changes when the fixture hash changes', () => {
    expect(buildCacheBuster('v1', 'abc')).not.toBe(buildCacheBuster('v1', 'abd'));
  });

  it('is stable for the same inputs', () => {
    expect(buildCacheBuster('v1', 'abc')).toBe(buildCacheBuster('v1', 'abc'));
  });

  it('the committed fixture carries a generated content hash and the current methodology version', () => {
    expect(fixture.contentHash).toMatch(/^[0-9a-f]{16}$/);
    expect(fixture.methodologyVersion).toBe(METHODOLOGY_VERSION);
  });
});
