import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { SortKey } from '@/src/data';
import { useTheme } from '@/src/theme';

import { Chip } from './Chip';

export const SORT_OPTIONS: readonly { value: SortKey; label: string }[] = [
  { value: 'grade', label: 'Grade' },
  { value: 'accuracy', label: 'Accuracy' },
  { value: 'recentlyTested', label: 'Recently tested' },
];

export interface SortMenuProps {
  value: SortKey | undefined;
  onChange: (value: SortKey) => void;
}

export function SortMenu({ value, onChange }: SortMenuProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.xs }} accessibilityRole="radiogroup" accessibilityLabel="Sort by">
      <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>Sort by</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.row, { gap: theme.spacing.sm }]}>
        {SORT_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={option.value === value}
            accessibilityRole="radio"
            accessibilityLabel={`Sort by ${option.label}`}
            onPress={() => onChange(option.value)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
  },
});
