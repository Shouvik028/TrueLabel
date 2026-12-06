import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/src/theme';

export interface InfoRowProps {
  label: string;
  value: string;
}

/** A label/value line used for lab and batch details. */
export function InfoRow({ label, value }: InfoRowProps) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.row, { gap: theme.spacing.lg, paddingVertical: theme.spacing.sm }]}>
      <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>{label}</Text>
      <Text style={[theme.type.body, styles.value, { color: theme.colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  value: {
    flex: 1,
    textAlign: 'right',
  },
});
