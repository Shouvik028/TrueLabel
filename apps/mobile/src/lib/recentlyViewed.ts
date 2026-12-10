/** Most recent product ids kept for the "Recently viewed" row and offline use. */
export const MAX_RECENTLY_VIEWED = 20;

/** Newest first, no duplicates (a revisit moves the id to the front), capped at 20. */
export function addRecentlyViewed(ids: readonly string[], productId: string): string[] {
  const id = productId.trim();
  if (id === '') return [...ids];
  return [id, ...ids.filter((existing) => existing !== id)].slice(0, MAX_RECENTLY_VIEWED);
}

/** Stored data may be damaged: keep only unique non-empty strings, capped. */
export function sanitiseRecentlyViewed(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string' || item === '' || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
    if (out.length === MAX_RECENTLY_VIEWED) break;
  }
  return out;
}
