import { QueryClient } from '@tanstack/react-query';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Mock data never changes while the app runs, so cached results stay fresh for
 * a day and screens don't refetch on focus or reconnect. Revisit when the
 * Supabase source lands in Phase 3 (published scores change every 1–2 months).
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: ONE_DAY_MS,
        gcTime: ONE_DAY_MS,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: 1,
      },
    },
  });
}
