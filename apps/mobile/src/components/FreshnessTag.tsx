import { StyleSheet, Text } from 'react-native';

import { formatDate } from '@/src/lib/format';
import { useTheme } from '@/src/theme';

export interface FreshnessTagProps {
  /** ISO date string of the latest published test. */
  testedAt: string;
  isStale: boolean;
}

export function FreshnessTag({ testedAt, isStale }: FreshnessTagProps) {
  const theme = useTheme();
  const formattedDate = formatDate(testedAt);
  const label = isStale ? 'Stale — retest overdue' : `Tested ${formattedDate}`;
  const color = isStale ? theme.safetyColor('caution') : theme.colors.textMuted;

  return (
    <Text
      style={[styles.text, { color, fontSize: theme.type.caption.fontSize }]}
      accessibilityRole="text"
      accessibilityLabel={label}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontWeight: '500',
  },
});
