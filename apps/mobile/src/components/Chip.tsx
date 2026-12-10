import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/src/theme';

export interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Spoken label; defaults to the visible label. */
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'radio';
}

/** Selected state is shown by fill, a check mark and bold text, and announced via accessibilityState. */
export function Chip({
  label,
  selected,
  onPress,
  accessibilityLabel,
  accessibilityRole = 'button',
}: ChipProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={accessibilityRole === 'radio' ? { selected, checked: selected } : { selected }}
      style={[
        styles.base,
        {
          minHeight: theme.minTouchTarget,
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.pill,
          backgroundColor: selected ? theme.colors.accent : theme.colors.surface,
          borderColor: selected ? theme.colors.accent : theme.colors.border,
        },
      ]}>
      <Text
        style={{
          color: selected ? theme.colors.accentOn : theme.colors.text,
          fontSize: theme.type.caption.fontSize,
          fontWeight: selected ? '700' : '400',
        }}>
        {selected ? `✓ ${label}` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
});
