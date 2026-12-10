import { router } from 'expo-router';
import { useCallback, useSyncExternalStore } from 'react';

import { getPremiumService, type PremiumPlan, type PremiumStatus, type PurchaseResult, type RestoreResult } from '@/src/services';

export interface PremiumApi extends PremiumStatus {
  purchase: (plan: PremiumPlan) => Promise<PurchaseResult>;
  restore: () => Promise<RestoreResult>;
  /** Developer toggle; does nothing outside development builds. */
  setPremiumForDev: (value: boolean) => Promise<void>;
}

/**
 * The only way screens read or change Premium status (DECISIONS #25). Until
 * `ready` is true, `isPremium` is false; screens that redirect non-premium
 * users must wait for `ready`.
 */
export function usePremium(): PremiumApi {
  const service = getPremiumService();
  const status = useSyncExternalStore(service.subscribe, service.getSnapshot, service.getSnapshot);
  const purchase = useCallback((plan: PremiumPlan) => service.purchase(plan), [service]);
  const restore = useCallback(() => service.restore(), [service]);
  const setPremiumForDev = useCallback(
    async (value: boolean) => {
      await service.setPremiumForDev?.(value);
    },
    [service],
  );
  return { ...status, purchase, restore, setPremiumForDev };
}

/** Opens the paywall; does nothing when already Premium. `next` is where to go after a purchase (see `paywallDestination`). */
export function useOpenPaywall(): (next?: string) => void {
  const { isPremium } = usePremium();
  return useCallback(
    (next?: string) => {
      if (isPremium) return;
      router.push(next ? { pathname: '/paywall', params: { next } } : '/paywall');
    },
    [isPremium],
  );
}
