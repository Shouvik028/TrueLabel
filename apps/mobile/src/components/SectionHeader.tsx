import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/src/theme';

export interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <Text
        accessibilityRole="header"
        style={{ color: theme.colors.text, fontSize: theme.type.title.fontSize, fontWeight: '600', flexShrink: 1 }}>
        {title}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}: ${title}`}
          style={[styles.action, { minHeight: theme.minTouchTarget }]}>
          <Text style={{ color: theme.colors.accent, fontSize: theme.type.body.fontSize, fontWeight: '600' }}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  action: {
    justifyContent: 'center',
    paddingLeft: 12,
  },
});
