import { describe, expect, it } from 'vitest';

import { parsePaywallDestination } from './paywallDestination';

describe('parsePaywallDestination', () => {
  it('accepts compare and product pages', () => {
    expect(parsePaywallDestination('/compare')).toBe('/compare');
    expect(parsePaywallDestination('/product/abc-123')).toBe('/product/abc-123');
  });

  it('takes the first value of a repeated param', () => {
    expect(parsePaywallDestination(['/compare', '/x'])).toBe('/compare');
  });

  it('rejects anything else', () => {
    expect(parsePaywallDestination(undefined)).toBeNull();
    expect(parsePaywallDestination('')).toBeNull();
    expect(parsePaywallDestination('//evil.example')).toBeNull();
    expect(parsePaywallDestination('https://example.com')).toBeNull();
    expect(parsePaywallDestination('/paywall')).toBeNull();
    expect(parsePaywallDestination('/product/a/b')).toBeNull();
    expect(parsePaywallDestination(42)).toBeNull();
  });
});
