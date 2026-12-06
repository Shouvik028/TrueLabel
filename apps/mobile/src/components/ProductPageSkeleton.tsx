import { View } from 'react-native';

import { useTheme } from '@/src/theme';

import { Skeleton } from './Skeleton';

/** DESIGN.md §3: product page loading placeholder (header, verdict card, two sections). */
export function ProductPageSkeleton() {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityLabel="Loading product"
      accessibilityState={{ busy: true }}
      style={{ gap: theme.spacing.lg }}>
      <View style={{ flexDirection: 'row', gap: theme.spacing.lg, alignItems: 'center' }}>
        <Skeleton width={72} height={72} borderRadius={theme.radius.md} />
        <View style={{ flex: 1, gap: theme.spacing.sm }}>
          <Skeleton width="80%" height={24} />
          <Skeleton width="50%" height={16} />
        </View>
      </View>
      <Skeleton height={150} borderRadius={theme.radius.lg} />
      <Skeleton width="40%" height={22} />
      <Skeleton height={110} borderRadius={theme.radius.md} />
      <Skeleton width="40%" height={22} />
      <Skeleton height={160} borderRadius={theme.radius.md} />
    </View>
  );
}
