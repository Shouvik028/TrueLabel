import { router } from 'expo-router';
import { useCallback } from 'react';

import { MAX_COMPARE, type TrayAddResult } from '@/src/lib/compareTray';
import { COMPARE_PATH } from '@/src/lib/paywallDestination';
import { useCompareStore } from '@/src/stores';

import { useOpenPaywall, usePremium } from './usePremium';

export interface CompareTray {
  ids: string[];
  count: number;
  max: number;
  isFull: boolean;
  has: (productId: string) => boolean;
  add: (productId: string) => TrayAddResult;
  remove: (productId: string) => void;
}

export function useCompareTray(): CompareTray {
  const ids = useCompareStore((state) => state.ids);
  const add = useCompareStore((state) => state.add);
  const remove = useCompareStore((state) => state.remove);
  const has = useCallback((productId: string) => ids.includes(productId), [ids]);
  return { ids, count: ids.length, max: MAX_COMPARE, isFull: ids.length >= MAX_COMPARE, has, add, remove };
}

/** Opens Compare for Premium users; everyone else gets the paywall, then Compare after a purchase. */
export function useOpenCompare(): () => void {
  const { isPremium } = usePremium();
  const openPaywall = useOpenPaywall();
  return useCallback(() => {
    if (isPremium) router.push(COMPARE_PATH);
    else openPaywall(COMPARE_PATH);
  }, [isPremium, openPaywall]);
}
