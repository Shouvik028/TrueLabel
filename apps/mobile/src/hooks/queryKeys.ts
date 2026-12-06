import type { ProductFilters, SortKey } from '@/src/data';

export const queryKeys = {
  search: (query: string, filters: ProductFilters, sort: SortKey | undefined) =>
    ['products', 'search', query.trim().toLowerCase(), filters, sort ?? null] as const,
  category: (categoryId: string, sort: SortKey | undefined) =>
    ['products', 'category', categoryId, sort ?? null] as const,
  detail: (id: string) => ['products', 'detail', id] as const,
  alternatives: (id: string) => ['products', 'alternatives', id] as const,
};
