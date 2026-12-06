import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/src/theme';

import { Chip } from './Chip';

export interface FilterOption<T extends string> {
  value: T;
  label: string;
}

export interface FilterChipsProps<T extends string> {
  /** Group name, e.g. "Grade". Used as a heading and in spoken labels. */
  label: string;
  options: readonly FilterOption<T>[];
  selected: T | undefined;
  /** Tapping the selected chip again clears it (passes undefined). */
  onChange: (value: T | undefined) => void;
}

export function FilterChips<T extends string>({ label, options, selected, onChange }: FilterChipsProps<T>) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.row, { gap: theme.spacing.sm }]}>
        {options.map((option) => {
          const isSelected = option.value === selected;
          return (
            <Chip
              key={option.value}
              label={option.label}
              selected={isSelected}
              accessibilityLabel={`${label}: ${option.label}`}
              onPress={() => onChange(isSelected ? undefined : option.value)}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
  },
});
