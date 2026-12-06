import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/src/theme';

export interface Segment<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  segments: readonly Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
}

/** Two or three mutually exclusive views. Selected is shown by fill and bold text, and announced as selected. */
export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.row,
        { backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, padding: theme.spacing.xs },
      ]}>
      {segments.map((segment) => {
        const selected = segment.value === value;
        return (
          <Pressable
            key={segment.value}
            onPress={() => onChange(segment.value)}
            accessibilityRole="tab"
            accessibilityLabel={segment.label}
            accessibilityState={{ selected }}
            style={[
              styles.segment,
              {
                minHeight: theme.minTouchTarget - theme.spacing.sm,
                borderRadius: theme.radius.sm,
                backgroundColor: selected ? theme.colors.accent : 'transparent',
              },
            ]}>
            <Text
              style={{
                color: selected ? theme.colors.accentOn : theme.colors.text,
                fontSize: theme.type.body.fontSize,
                fontWeight: selected ? '700' : '400',
              }}>
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
