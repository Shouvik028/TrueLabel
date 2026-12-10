import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCompareTray, useOpenCompare } from '@/src/hooks/useCompare';
import { useTheme } from '@/src/theme';

/**
 * Bar at the bottom of the product page while the compare tray has products. It sits in the
 * page's column layout (not over it), so it can never cover content at any text size.
 */
export function CompareTrayBar() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tray = useCompareTray();
  const openCompare = useOpenCompare();

  if (tray.count === 0) return null;

  return (
    <View
      style={[
        styles.bar,
        {
          paddingBottom: insets.bottom + theme.spacing.sm,
          paddingTop: theme.spacing.sm,
          paddingHorizontal: theme.spacing.lg,
          backgroundColor: theme.colors.surfaceRaised,
          borderTopColor: theme.colors.border,
          gap: theme.spacing.md,
        },
      ]}>
      <Text style={[theme.type.body, { color: theme.colors.text, flexGrow: 1, flexShrink: 1 }]}>
        Compare: {tray.count} of {tray.max} products
      </Text>
      <Pressable
        onPress={openCompare}
        accessibilityRole="button"
        accessibilityLabel={`Open compare, ${tray.count} of ${tray.max} products`}
        style={[
          styles.button,
          {
            minHeight: theme.minTouchTarget,
            paddingHorizontal: theme.spacing.lg,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.accent,
          },
        ]}>
        <Text style={{ color: theme.colors.accentOn, fontWeight: '600', fontSize: 15 }}>Open compare</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
