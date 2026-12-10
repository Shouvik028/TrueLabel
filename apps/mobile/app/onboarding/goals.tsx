import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, GoalChips } from '@/src/components';
import { useOnboardingStore, type GoalId } from '@/src/stores';
import { useTheme } from '@/src/theme';

export default function GoalsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const completeOnboarding = useOnboardingStore((state) => state.completeOnboarding);
  const [selected, setSelected] = useState<GoalId[]>([]);

  const toggle = (id: GoalId) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((goal) => goal !== id) : [...current, id],
    );

  const finish = (goals: GoalId[]) => {
    completeOnboarding(goals);
    // replace, not push: the back gesture must not return to the onboarding slides.
    router.replace('/(tabs)/home');
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.bg,
          paddingTop: insets.top + theme.spacing.xl,
          paddingBottom: insets.bottom + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
          gap: theme.spacing.lg,
        },
      ]}>
      {/* Scrolls on its own so the buttons below stay reachable at the largest text sizes. */}
      <ScrollView contentContainerStyle={{ gap: theme.spacing.lg }} style={styles.spacer}>
        <Text style={[theme.type.title, { color: theme.colors.text }]} accessibilityRole="header">
          What matters to you?
        </Text>
        <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>
          Optional. Pick any goals that apply. You can change them later in Profile.
        </Text>

        <GoalChips selected={selected} onToggle={toggle} />
      </ScrollView>

      <Button label="Done" onPress={() => finish(selected)} />
      <Button label="Skip" variant="text" onPress={() => finish([])} accessibilityLabel="Skip goals" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  spacer: { flex: 1 },
});
