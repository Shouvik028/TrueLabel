import type { ReactNode } from 'react';

import { PremiumLock } from './PremiumLock';

export interface GatedSectionProps {
  /** True when `children` are value-free placeholders. */
  locked: boolean;
  onUnlock: () => void;
  children: ReactNode;
}

/**
 * Wraps placeholder rows in `PremiumLock` while locked. Callers must pass
 * placeholders (see `lib/premiumGate`), never real Premium rows, as children
 * while `locked` is true. PremiumLock hides its children from VoiceOver
 * (`accessibilityElementsHidden`, `no-hide-descendants`).
 */
export function GatedSection({ locked, onUnlock, children }: GatedSectionProps) {
  return locked ? <PremiumLock onUnlock={onUnlock}>{children}</PremiumLock> : <>{children}</>;
}
