import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { METHODOLOGY_VERSION } from '@truelabel/core';

import { buildCacheBuster } from '@/src/lib/cacheBuster';

import fixture from './mock/fixture.json';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Persisted React Query cache so product pages, favourites and recently viewed
 * products load without a network. `maxAge` equals the query `gcTime`
 * (queryClient.ts); the buster drops the cache whenever the methodology
 * version or the generated fixture content changes.
 */
export const queryPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'truelabel.query-cache',
  throttleTime: 1000,
});

export const QUERY_CACHE_MAX_AGE_MS = ONE_DAY_MS;

export const QUERY_CACHE_BUSTER = buildCacheBuster(METHODOLOGY_VERSION, fixture.contentHash);
