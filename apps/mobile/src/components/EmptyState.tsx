import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/src/theme';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Shown below the primary action as a quieter, outlined button. */
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { padding: theme.spacing.xl, gap: theme.spacing.sm }]}>
      <Icon name={icon} size={40} color={theme.colors.textMuted} />
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: theme.colors.text, fontSize: theme.type.heading.fontSize }]}>
        {title}
      </Text>
      <Text
        style={[
          styles.message,
          { color: theme.colors.textMuted, fontSize: theme.type.body.fontSize },
        ]}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={[
            styles.action,
            {
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.lg,
              borderRadius: theme.radius.md,
              backgroundColor: theme.colors.accent,
              marginTop: theme.spacing.sm,
            },
          ]}>
          <Text style={[styles.actionText, { color: theme.colors.accentOn }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
      {secondaryActionLabel && onSecondaryAction ? (
        <Pressable
          onPress={onSecondaryAction}
          accessibilityRole="button"
          accessibilityLabel={secondaryActionLabel}
          style={[
            styles.action,
            {
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.lg,
              borderRadius: theme.radius.md,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: theme.colors.accent,
            },
          ]}>
          <Text style={[styles.actionText, { color: theme.colors.accent }]}>{secondaryActionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: '600',
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontWeight: '600',
    fontSize: 15,
  },
});
