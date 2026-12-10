import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCompareTray } from '@/src/hooks/useCompare';
import { TRAY_FULL_MESSAGE } from '@/src/lib/compareTray';
import { useTheme } from '@/src/theme';

export interface CompareControlProps {
  productId: string;
  productName: string;
}

/** "Add to compare" / "Remove from compare" on the product page, with a clear message when the tray is full. */
export function CompareControl({ productId, productName }: CompareControlProps) {
  const theme = useTheme();
  const tray = useCompareTray();
  const inTray = tray.has(productId);
  const [message, setMessage] = useState<string | null>(null);

  const onPress = () => {
    if (inTray) {
      tray.remove(productId);
      setMessage(null);
      return;
    }
    const result = tray.add(productId);
    if (!result.ok && result.reason === 'full') {
      setMessage(TRAY_FULL_MESSAGE);
      AccessibilityInfo.announceForAccessibility(TRAY_FULL_MESSAGE);
    } else {
      setMessage(null);
    }
  };

  const label = inTray
    ? `Remove ${productName} from compare`
    : `Add ${productName} to compare, ${tray.count} of ${tray.max} used`;

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: inTray }}
        style={[
          styles.button,
          {
            minHeight: theme.minTouchTarget,
            borderRadius: theme.radius.md,
            borderColor: inTray ? theme.colors.accent : theme.colors.border,
            backgroundColor: theme.colors.surface,
            paddingHorizontal: theme.spacing.lg,
            gap: theme.spacing.sm,
          },
        ]}>
        <Ionicons
          name={inTray ? 'checkmark-circle' : 'git-compare-outline'}
          size={20}
          color={inTray ? theme.colors.accent : theme.colors.text}
        />
        <Text style={[theme.type.body, { color: theme.colors.text, fontWeight: '600', flex: 1 }]}>
          {inTray ? `In compare (${tray.count}/${tray.max}) · Remove` : `Add to compare (${tray.count}/${tray.max})`}
        </Text>
      </Pressable>
      {message ? (
        <Text
          accessibilityRole="alert"
          style={[theme.type.caption, { color: theme.safetyColor('caution') }]}>
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
});
