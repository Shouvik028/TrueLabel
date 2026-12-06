import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState } from '@/src/components';
import { useTheme } from '@/src/theme';

/** Placeholder until feat/profile-and-methodology builds the Methodology screen. */
export default function MethodologyScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.bg,
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
      }}>
      <View style={{ alignItems: 'flex-start' }}>
        <Button label="Back" variant="text" onPress={() => router.back()} accessibilityLabel="Go back" />
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <EmptyState
          icon="flask-outline"
          title="How we score is coming soon"
          message="This page will explain how we test, the three scores, their weights, test frequency and our independence policy."
        />
      </View>
    </View>
  );
}
