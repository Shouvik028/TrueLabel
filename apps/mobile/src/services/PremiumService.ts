/**
 * Premium subscription boundary (ARCHITECTURE.md §2, DECISIONS #6, #25).
 * Screens only use `usePremium`; Phase 5 swaps `MockPremiumService` for a
 * RevenueCat-backed implementation of this interface without screen changes.
 */

export type PremiumPlan = 'monthly' | 'annual';

export const PREMIUM_PLANS: readonly PremiumPlan[] = ['monthly', 'annual'];

export interface PremiumStatus {
  isPremium: boolean;
  /** The plan last purchased, or null when there is no purchase on record. */
  plan: PremiumPlan | null;
  /** False until the stored status has been read; `isPremium` is false until then. */
  ready: boolean;
}

export type PurchaseResult =
  | { ok: true; status: PremiumStatus }
  | { ok: false; error: 'cancelled' | 'failed' };

export type RestoreResult =
  | { outcome: 'restored'; status: PremiumStatus }
  | { outcome: 'none'; status: PremiumStatus };

export interface PremiumService {
  /** Resolves once the stored status has been read. */
  getStatus(): Promise<PremiumStatus>;
  /** Current status without waiting; `ready` tells whether it has been read yet. */
  getSnapshot(): PremiumStatus;
  purchase(plan: PremiumPlan): Promise<PurchaseResult>;
  restore(): Promise<RestoreResult>;
  /** Calls `listener` after every status change; returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Developer toggle. Only the mock service has it, and only acts in development builds. */
  setPremiumForDev?(value: boolean): Promise<void>;
}
