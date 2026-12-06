import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, Skeleton } from '@/src/components';
import { useProduct } from '@/src/hooks/useProducts';
import { useTheme } from '@/src/theme';

/** Placeholder until feat/product-page builds the real product page. */
export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data, isPending } = useProduct(id);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.bg,
          paddingTop: insets.top + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
          gap: theme.spacing.lg,
        },
      ]}>
      <View style={styles.back}>
        <Button label="Back" variant="text" onPress={() => router.back()} accessibilityLabel="Go back" />
      </View>
      {isPending ? <Skeleton width={240} height={28} /> : null}
      {!isPending && !data ? (
        <EmptyState icon="help-circle-outline" title="Product not found" message="This product isn't in the catalogue." />
      ) : null}
      {data ? (
        <View style={{ gap: theme.spacing.xs }}>
          <Text
            accessibilityRole="header"
            style={{ color: theme.colors.text, fontSize: theme.type.title.fontSize, fontWeight: '600' }}>
            {data.name}
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.body.fontSize }}>
            {data.brandName}
            {data.variant ? ` · ${data.variant}` : ''}
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>
            The full product page is coming soon.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  back: {
    alignItems: 'flex-start',
  },
});
