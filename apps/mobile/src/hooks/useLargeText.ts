import { useWindowDimensions } from 'react-native';

import { isLargeText } from '@/src/lib/largeText';

/** The current Dynamic Type multiplier and whether it is large enough to stack side-by-side layouts. */
export function useLargeText(): { fontScale: number; large: boolean } {
  const { fontScale } = useWindowDimensions();
  return { fontScale, large: isLargeText(fontScale) };
}
