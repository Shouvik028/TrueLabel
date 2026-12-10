/** Compare tray rules (DESIGN.md §5 row 8): up to 3 products, no duplicates. Pure; no React Native imports. */

export const MAX_COMPARE = 3;

export type TrayAddResult =
  | { ok: true; ids: string[] }
  | { ok: false; reason: 'full' | 'duplicate'; ids: string[] };

export function addToTray(ids: readonly string[], productId: string): TrayAddResult {
  if (ids.includes(productId)) return { ok: false, reason: 'duplicate', ids: [...ids] };
  if (ids.length >= MAX_COMPARE) return { ok: false, reason: 'full', ids: [...ids] };
  return { ok: true, ids: [...ids, productId] };
}

export function removeFromTray(ids: readonly string[], productId: string): string[] {
  return ids.filter((id) => id !== productId);
}

/** Cleans a stored value: keeps unique non-empty strings, in order, at most `MAX_COMPARE`. */
export function sanitiseTray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item === 'string' && item.length > 0) seen.add(item);
  }
  return [...seen].slice(0, MAX_COMPARE);
}

export const TRAY_FULL_MESSAGE = `Compare holds up to ${MAX_COMPARE} products. Remove one to add another.`;
