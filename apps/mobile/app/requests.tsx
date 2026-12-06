import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState } from '@/src/components';
import { useTheme } from '@/src/theme';

/** Placeholder until feat/saved-and-requests builds the request queue. */
export default function RequestsScreen() {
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
          icon="megaphone-outline"
          title="Test requests are coming soon"
          message="You'll be able to request products to be lab tested and vote on what we test next."
        />
      </View>
    </View>
  );
}
