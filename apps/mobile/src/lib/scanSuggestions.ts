import type { ProductSummary } from '../data/types';
import { sortProducts } from '../data/mock/productQuery';

export const SUGGESTION_LIMIT = 3;

/**
 * Tested products to suggest on the Not-tested sheet: never Unsafe, never stale,
 * top by grade. A barcode carries no category, so this is catalogue-wide.
 */
export function pickSuggestions<T extends ProductSummary>(
  products: readonly T[],
  limit = SUGGESTION_LIMIT,
): T[] {
  const eligible = products.filter((p) => p.safety !== 'unsafe' && !p.isStale);
  return sortProducts(eligible, 'grade').slice(0, limit);
}
