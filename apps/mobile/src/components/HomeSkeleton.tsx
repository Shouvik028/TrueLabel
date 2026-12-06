import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/src/theme';

import { Skeleton } from './Skeleton';

const ROW_HEIGHT = 72;

/** Placeholder card rows shown while a list loads. */
export function CardListSkeleton({ rows = 3 }: { rows?: number }) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityLabel="Loading products"
      accessibilityState={{ busy: true }}
      style={{ gap: theme.spacing.sm }}>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height={ROW_HEIGHT} borderRadius={theme.radius.md} />
      ))}
    </View>
  );
}

/** Home screen loading state: carousel row plus two list sections. */
export function HomeSkeleton() {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.xl }}>
      <View style={{ gap: theme.spacing.md }}>
        <Skeleton width={160} height={22} />
        <View style={[styles.carousel, { gap: theme.spacing.md }]}>
          <Skeleton width={300} height={ROW_HEIGHT} borderRadius={theme.radius.md} />
          <Skeleton width={300} height={ROW_HEIGHT} borderRadius={theme.radius.md} />
        </View>
      </View>
      {[0, 1].map((section) => (
        <View key={section} style={{ gap: theme.spacing.md }}>
          <Skeleton width={200} height={22} />
          <CardListSkeleton />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  carousel: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
});
