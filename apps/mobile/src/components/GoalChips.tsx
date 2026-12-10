import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GOAL_OPTIONS, type GoalId } from '@/src/stores';
import { useTheme } from '@/src/theme';

export interface GoalChipsProps {
  selected: readonly GoalId[];
  onToggle: (id: GoalId) => void;
}

/** Dietary goal chips, shared by onboarding and Profile. Selected = fill + check mark + announced state. */
export function GoalChips({ selected, onToggle }: GoalChipsProps) {
  const theme = useTheme();

  return (
    <View style={[styles.chips, { gap: theme.spacing.sm }]}>
      {GOAL_OPTIONS.map((goal) => {
        const active = selected.includes(goal.id);
        return (
          <Pressable
            key={goal.id}
            onPress={() => onToggle(goal.id)}
            accessibilityRole="checkbox"
            accessibilityLabel={goal.label}
            accessibilityState={{ checked: active }}
            style={[
              styles.chip,
              {
                minHeight: theme.minTouchTarget,
                paddingHorizontal: theme.spacing.lg,
                borderRadius: theme.radius.pill,
                borderColor: active ? theme.colors.accent : theme.colors.border,
                backgroundColor: active ? theme.colors.accent : theme.colors.surface,
              },
            ]}>
            <Text
              style={[theme.type.body, { color: active ? theme.colors.accentOn : theme.colors.text }]}>
              {active ? '✓ ' : ''}
              {goal.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
