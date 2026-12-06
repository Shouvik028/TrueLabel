export const MAX_RECENT_SEARCHES = 8;

/** Newest first, case-insensitive de-duplication, capped at MAX_RECENT_SEARCHES. */
export function addRecentSearch(searches: string[], query: string): string[] {
  const trimmed = query.trim().replace(/\s+/g, ' ');
  if (trimmed.length === 0) return searches;
  const rest = searches.filter((s) => s.toLowerCase() !== trimmed.toLowerCase());
  return [trimmed, ...rest].slice(0, MAX_RECENT_SEARCHES);
}
