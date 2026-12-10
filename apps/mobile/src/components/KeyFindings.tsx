import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/src/theme';

export interface KeyFindingsProps {
  findings: string[];
}

/** DESIGN.md §3: 2–4 plain-language bullets generated from the breakdown. */
export function KeyFindings({ findings }: KeyFindingsProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radius.md,
        padding: theme.spacing.lg,
        gap: theme.spacing.sm,
      }}>
      {findings.map((finding) => (
        <View key={finding} style={[styles.row, { gap: theme.spacing.sm }]}>
          <Text
            style={[theme.type.body, { color: theme.colors.textMuted }]}
            accessibilityElementsHidden
            importantForAccessibility="no">
            •
          </Text>
          <Text style={[theme.type.body, styles.text, { color: theme.colors.text }]}>{finding}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  text: {
    flex: 1,
  },
});
