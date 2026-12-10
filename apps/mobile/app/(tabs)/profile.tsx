import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, GoalChips, InfoRow, SimulateScan } from '@/src/components';
import { useLocalDataSteps } from '@/src/hooks/useClearLocalData';
import { usePremium } from '@/src/hooks/usePremium';
import { clearLocalData, describeRemoval } from '@/src/lib/clearLocalData';
import { METHODOLOGY_CONFIG } from '@/src/lib/methodologyContent';
import { useOnboardingStore, type GoalId } from '@/src/stores';
import { useTheme } from '@/src/theme';

const APP_VERSION = Constants.expoConfig?.version ?? 'unknown';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={[theme.type.heading, { color: theme.colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function ProfileScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const goals = useOnboardingStore((state) => state.goals);
  const setGoals = useOnboardingStore((state) => state.setGoals);
  const resetOnboarding = useOnboardingStore((state) => state.reset);
  const { isPremium, setPremiumForDev } = usePremium();
  const steps = useLocalDataSteps();
  const [clearing, setClearing] = useState(false);

  const rowStyle = [
    styles.row,
    {
      minHeight: theme.minTouchTarget,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surface,
      gap: theme.spacing.md,
    },
  ];
  const cardStyle = {
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  };

  const toggleGoal = (id: GoalId) =>
    setGoals(goals.includes(id) ? goals.filter((goal) => goal !== id) : [...goals, id]);

  const confirmClear = () => {
    Alert.alert(
      'Clear all local data?',
      describeRemoval(steps),
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear all data',
          style: 'destructive',
          onPress: () => {
            setClearing(true);
            void clearLocalData(steps)
              .then((result) => {
                if (result.ok) {
                  // Onboarding was reset, so start again from the beginning.
                  router.replace('/onboarding');
                } else {
                  Alert.alert('Some data could not be cleared', `Try again. Not cleared: ${result.failed.join(', ')}.`);
                }
              })
              .finally(() => setClearing(false));
          },
        },
      ],
      { cancelable: true },
    );
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: theme.spacing.xxl,
        gap: theme.spacing.xl,
      }}>
      <Text style={[theme.type.title, { color: theme.colors.text }]} accessibilityRole="header">
        Profile
      </Text>

      <Section title="Account">
        <View style={cardStyle}>
          <View style={[styles.row, { gap: theme.spacing.md }]}>
            <Ionicons name="person-circle-outline" size={36} color={theme.colors.textMuted} />
            <View style={styles.rowLabel}>
              <Text style={[theme.type.body, { color: theme.colors.text, fontWeight: '600' }]}>Not signed in</Text>
              <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
                Sign in comes soon. You can use TrueLabel without an account.
              </Text>
            </View>
          </View>
          <Button label="Sign in comes soon" onPress={() => {}} disabled accessibilityLabel="Sign in, coming soon" />
        </View>
      </Section>

      <Section title="Dietary goals">
        <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
          Optional. Saved on this device.
        </Text>
        <GoalChips selected={goals} onToggle={toggleGoal} />
      </Section>

      <Section title="Notifications">
        <View style={cardStyle} accessible accessibilityLabel="No notifications yet">
          <Text style={[theme.type.body, { color: theme.colors.text, fontWeight: '600' }]}>No notifications yet</Text>
          <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
            Updates about products you save will appear here.
          </Text>
        </View>
      </Section>

      <Section title="Privacy">
        <View style={cardStyle}>
          <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
            Export my data and Delete my account arrive with sign-in. Until then everything is stored only on this device.
          </Text>
          <Button
            label="Export my data (comes with sign-in)"
            onPress={() => {}}
            disabled
            accessibilityLabel="Export my data, available with sign-in"
          />
          <Button
            label="Delete my account (comes with sign-in)"
            onPress={() => {}}
            disabled
            accessibilityLabel="Delete my account, available with sign-in"
          />
        </View>
        <Button
          label={clearing ? 'Clearing…' : 'Clear all local data'}
          variant="destructive"
          onPress={confirmClear}
          disabled={clearing}
          accessibilityLabel="Clear all local data"
        />
      </Section>

      <Section title="About">
        <View
          style={{
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.surface,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.xs,
          }}>
          <InfoRow label="App version" value={APP_VERSION} />
          <InfoRow label="Methodology version" value={METHODOLOGY_CONFIG.version} />
        </View>
        <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
          TrueLabel is independent. Brands cannot pay for a test, a score or a placement. Every result is measured by a lab and
          tied to the batch and date tested.
        </Text>
        <Pressable
          onPress={() => router.push('/methodology')}
          accessibilityRole="button"
          accessibilityLabel="How we score"
          style={rowStyle}>
          <Ionicons name="flask-outline" size={20} color={theme.colors.text} />
          <Text style={[theme.type.body, styles.rowLabel, { color: theme.colors.text }]}>How we score</Text>
          <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
        </Pressable>
      </Section>

      {__DEV__ ? (
        <Section title="Developer">
          <View style={rowStyle} accessible={false}>
            <Ionicons name="star-outline" size={20} color={theme.colors.text} />
            <Text style={[theme.type.body, styles.rowLabel, { color: theme.colors.text }]}>Premium (mock)</Text>
            <Switch
              value={isPremium}
              onValueChange={(value) => {
                void setPremiumForDev(value);
              }}
              accessibilityRole="switch"
              accessibilityLabel="Premium (mock)"
              trackColor={{ true: theme.colors.premium }}
            />
          </View>
          <Text style={[theme.type.heading, { color: theme.colors.text, marginTop: theme.spacing.sm }]} accessibilityRole="header">
            Simulate scan
          </Text>
          <SimulateScan />
          <Pressable
            onPress={() => router.push('/gallery')}
            accessibilityRole="button"
            accessibilityLabel="Open the component gallery"
            style={rowStyle}>
            <Ionicons name="grid-outline" size={20} color={theme.colors.text} />
            <Text style={[theme.type.body, styles.rowLabel, { color: theme.colors.text }]}>Component gallery</Text>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
          </Pressable>
          <Pressable
            onPress={() => {
              resetOnboarding();
              router.replace('/onboarding');
            }}
            accessibilityRole="button"
            accessibilityLabel="Reset onboarding"
            style={rowStyle}>
            <Ionicons name="refresh-outline" size={20} color={theme.colors.text} />
            <Text style={[theme.type.body, styles.rowLabel, { color: theme.colors.text }]}>Reset onboarding</Text>
          </Pressable>
        </Section>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowLabel: {
    flex: 1,
  },
});
