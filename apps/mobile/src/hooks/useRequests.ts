import { useCallback, useMemo } from 'react';

import { SEED_REQUESTS } from '@/src/data/requests/seedRequests';
import {
  buildQueue,
  findByBarcode,
  voteWeight,
  type CreateResult,
  type RequestItem,
} from '@/src/lib/requests';
import { useRequestsStore } from '@/src/stores';

import { usePremium } from './usePremium';

/**
 * Screens read and change requests only through these hooks. Phase 3 swaps
 * their internals for Supabase; the return shapes stay the same.
 */

/** The whole queue, sorted by weighted votes. */
export function useRequestQueue(): RequestItem[] {
  const created = useRequestsStore((state) => state.created);
  const votes = useRequestsStore((state) => state.votes);
  return useMemo(() => buildQueue(SEED_REQUESTS, created, votes), [created, votes]);
}

/** The queue entry for a barcode, if one exists (any GTIN form of the same code). */
export function useRequestForBarcode(barcode: string | null | undefined): RequestItem | null {
  const queue = useRequestQueue();
  return useMemo(() => (barcode ? findByBarcode(queue, barcode) : null), [queue, barcode]);
}

export interface RequestActions {
  /** Weight a vote cast now would carry. */
  currentWeight: number;
  toggleVote: (requestId: string) => void;
  create: (form: { productName: string; brandName: string; barcode: string }) => CreateResult;
}

export function useRequestActions(): RequestActions {
  const { isPremium } = usePremium();
  const weight = voteWeight(isPremium);
  const toggle = useRequestsStore((state) => state.toggleVote);
  const create = useRequestsStore((state) => state.create);
  return {
    currentWeight: weight,
    toggleVote: useCallback((id: string) => toggle(id, weight), [toggle, weight]),
    create: useCallback((form) => create(form, weight), [create, weight]),
  };
}
