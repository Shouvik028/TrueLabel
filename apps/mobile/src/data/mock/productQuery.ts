import type { ProductFilters, ProductSummary, SortKey } from '../types';

type Queryable = Pick<
  ProductSummary,
  | 'name'
  | 'brandName'
  | 'variant'
  | 'categoryId'
  | 'grade'
  | 'safety'
  | 'accuracyBand'
>;

/**
 * Every whitespace-separated word in the query must appear (case-insensitive)
 * in the product's name, brand or variant. An empty query matches everything.
 */
export function matchesQuery(product: Queryable, query: string): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = `${product.name} ${product.brandName} ${product.variant ?? ''}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

export function matchesFilters(product: Queryable, filters?: ProductFilters): boolean {
  if (!filters) return true;
  if (filters.categoryId && product.categoryId !== filters.categoryId) return false;
  if (filters.grade && product.grade !== filters.grade) return false;
  if (filters.safety && product.safety !== filters.safety) return false;
  if (filters.accuracyBand && product.accuracyBand !== filters.accuracyBand) return false;
  return true;
}

type Sortable = Pick<
  ProductSummary,
  'name' | 'safety' | 'gradeComposite' | 'labelAccuracy' | 'publishedAt'
>;

const byName = (a: Sortable, b: Sortable) => a.name.localeCompare(b.name);

/** Highest composite first; Unsafe products always last. */
function compareGrade(a: Sortable, b: Sortable): number {
  const unsafeDiff = Number(a.safety === 'unsafe') - Number(b.safety === 'unsafe');
  if (unsafeDiff !== 0) return unsafeDiff;
  return b.gradeComposite - a.gradeComposite || byName(a, b);
}

/** Highest accuracy first; products with no accuracy score (null) last. */
function compareAccuracy(a: Sortable, b: Sortable): number {
  if (a.labelAccuracy === null && b.labelAccuracy !== null) return 1;
  if (a.labelAccuracy !== null && b.labelAccuracy === null) return -1;
  return (b.labelAccuracy ?? 0) - (a.labelAccuracy ?? 0) || b.gradeComposite - a.gradeComposite || byName(a, b);
}

/** Newest publishedAt first. */
function compareRecent(a: Sortable, b: Sortable): number {
  return b.publishedAt.localeCompare(a.publishedAt) || byName(a, b);
}

/** Returns a new array; with no sort key the input order is kept. */
export function sortProducts<T extends Sortable>(products: readonly T[], sort?: SortKey): T[] {
  const copy = [...products];
  switch (sort) {
    case 'grade':
      return copy.sort(compareGrade);
    case 'accuracy':
      return copy.sort(compareAccuracy);
    case 'recentlyTested':
      return copy.sort(compareRecent);
    default:
      return copy;
  }
}
