/** Bump when the shape of persisted query data changes. */
const CACHE_FORMAT = 1;

/**
 * Key that invalidates the persisted query cache. It changes when the cache
 * format, the methodology version or the fixture content changes; the content
 * hash is written by the fixture generator, never edited by hand.
 */
export function buildCacheBuster(methodologyVersion: string, fixtureHash: string): string {
  return `${CACHE_FORMAT}:${methodologyVersion}:${fixtureHash}`;
}
