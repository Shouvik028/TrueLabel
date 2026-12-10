import { describe, expect, it } from 'vitest';

import { isOffline } from './connectivity';

describe('isOffline', () => {
  it('is false while the state is unknown', () => {
    expect(isOffline({ isConnected: null, isInternetReachable: null })).toBe(false);
  });

  it('is false when connected and reachable, or connected with reachability still unknown', () => {
    expect(isOffline({ isConnected: true, isInternetReachable: true })).toBe(false);
    expect(isOffline({ isConnected: true, isInternetReachable: null })).toBe(false);
  });

  it('is true with no connection', () => {
    expect(isOffline({ isConnected: false, isInternetReachable: false })).toBe(true);
    expect(isOffline({ isConnected: false, isInternetReachable: null })).toBe(true);
  });

  it('is true when connected to a network with no internet', () => {
    expect(isOffline({ isConnected: true, isInternetReachable: false })).toBe(true);
  });
});
