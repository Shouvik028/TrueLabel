import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';

import {
  getProductRepository,
  type ProductDetail,
  type ProductFilters,
  type ProductSummary,
  type SortKey,
} from '@/src/data';
import { pickSuggestions } from '@/src/lib/scanSuggestions';

import { queryKeys } from './queryKeys';

const NO_FILTERS: ProductFilters = {};

/** Search over name, brand and variant, with filters and sort. */
export function useSearch(query: string, filters: ProductFilters = NO_FILTERS, sort?: SortKey) {
  return useQuery({
    queryKey: queryKeys.search(query, filters, sort),
    queryFn: () => getProductRepository().search(query, filters, sort),
    placeholderData: keepPreviousData,
  });
}

export function useProductsByCategory(categoryId: string, sort?: SortKey) {
  return useQuery({
    queryKey: queryKeys.category(categoryId, sort),
    queryFn: () => getProductRepository().listByCategory(categoryId, sort),
  });
}

/** Newest published scores across all categories. */
export function useRecentlyTested(limit: number) {
  return useQuery({
    queryKey: queryKeys.search('', NO_FILTERS, 'recentlyTested'),
    queryFn: () => getProductRepository().search('', NO_FILTERS, 'recentlyTested'),
    select: (products) => products.slice(0, limit),
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: queryKeys.detail(id),
    queryFn: () => getProductRepository().getById(id),
  });
}

/** Same-category products, best first; the screen filters to "better-rated" and applies the Premium gate. */
export function useAlternatives(productId: string, limit = 20) {
  return useQuery({
    queryKey: queryKeys.alternatives(productId),
    queryFn: () => getProductRepository().getAlternatives(productId, limit),
  });
}

/** Top tested products (never Unsafe or stale) for the Not-tested sheet. */
export function useScanSuggestions() {
  return useQuery({
    queryKey: queryKeys.search('', NO_FILTERS, 'grade'),
    queryFn: () => getProductRepository().search('', NO_FILTERS, 'grade'),
    select: (products) => pickSuggestions(products),
  });
}

export interface ProductLookup {
  /** One entry per requested id, in order: the product, null if it no longer exists, undefined while loading. */
  products: (ProductSummary | null | undefined)[];
  isPending: boolean;
}

/** Fetches several products by id (Saved favourites and history). Shares the cache with `useProduct`. */
export function useProductsByIds(ids: readonly string[]): ProductLookup {
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: queryKeys.detail(id),
      queryFn: () => getProductRepository().getById(id),
    })),
  });
  return {
    products: results.map((result) => result.data),
    isPending: results.some((result) => result.isPending),
  };
}

/**
 * Full details (including Premium rows) for several products, for Compare.
 * Pass an empty list unless the user is Premium so Premium values are never fetched for locked users.
 */
export function useProductDetails(ids: readonly string[]): (ProductDetail | null | undefined)[] {
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: queryKeys.detail(id),
      queryFn: () => getProductRepository().getById(id),
    })),
  });
  return results.map((result) => result.data);
}
