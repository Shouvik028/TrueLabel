import AsyncStorage from '@react-native-async-storage/async-storage';

import { MockPremiumService } from './MockPremiumService';
import type { PremiumService } from './PremiumService';

export * from './PremiumService';

let premiumService: PremiumService | undefined;

/** The single place the Premium implementation is chosen. Phase 5 returns a RevenueCat service here. */
export function getPremiumService(): PremiumService {
  premiumService ??= new MockPremiumService({ storage: AsyncStorage });
  return premiumService;
}
