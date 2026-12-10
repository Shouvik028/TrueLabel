import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/src/theme';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'text' | 'destructive';
  accessibilityLabel?: string;
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', accessibilityLabel, disabled = false }: ButtonProps) {
  const theme = useTheme();
  const primary = variant === 'primary';
  const destructive = variant === 'destructive';
  // Destructive: outlined in the contrast-tested Unsafe colour, never colour alone (the label says what it deletes).
  const dangerColor = theme.safetyColor('unsafe');

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        styles.base,
        {
          minHeight: theme.minTouchTarget,
          paddingHorizontal: theme.spacing.lg,
          borderRadius: theme.radius.md,
          backgroundColor: primary ? theme.colors.accent : 'transparent',
          borderWidth: destructive ? 1.5 : 0,
          borderColor: dangerColor,
          opacity: disabled ? 0.4 : 1,
        },
      ]}>
      <Text
        style={[
          styles.label,
          { color: primary ? theme.colors.accentOn : destructive ? dangerColor : theme.colors.accent },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
});
