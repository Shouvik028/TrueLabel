import type { PremiumPlan } from '@/src/services';

/**
 * Paywall plan cards. Prices are PLACEHOLDERS: pricing is still open (PRD.md
 * §10, "Premium price and free trial") and must be replaced from RevenueCat
 * offerings in Phase 5.
 */
export interface PlanOffer {
  id: PremiumPlan;
  title: string;
  /** Placeholder price in rupees. */
  priceInr: number;
  period: string;
  note: string | null;
}

export const PLAN_OFFERS: readonly PlanOffer[] = [
  { id: 'annual', title: 'Annual', priceInr: 799, period: 'year', note: 'Best value' },
  { id: 'monthly', title: 'Monthly', priceInr: 99, period: 'month', note: null },
];

export const TRIAL_DAYS_PLACEHOLDER = 7;

export const PREMIUM_BENEFITS: readonly { icon: string; text: string }[] = [
  { icon: 'flask-outline', text: 'Full lab data: every label-vs-lab row and contaminant result' },
  { icon: 'time-outline', text: 'Score history across test cycles' },
  { icon: 'git-compare-outline', text: 'Compare up to 3 products side by side' },
  { icon: 'notifications-outline', text: 'Alerts when a saved product is retested' },
  { icon: 'arrow-up-circle-outline', text: 'Your votes on test requests count double' },
];
