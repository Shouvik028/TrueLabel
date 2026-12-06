/**
 * Category list for Home and the Search filter chips. Mirrors the two
 * categories in the mock catalogue (DESIGN.md §7); replaced by a repository
 * call when the Supabase source lands in Phase 3.
 */
export interface CategoryOption {
  id: string;
  slug: string;
  name: string;
}

export const CATEGORIES: readonly CategoryOption[] = [
  { id: 'cat-whey-protein', slug: 'whey-protein', name: 'Whey protein' },
  { id: 'cat-protein-bars', slug: 'protein-bars', name: 'Protein bars' },
];
