import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Text, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, ScanButton, type IconName } from '@/src/components';
import { TYPE_SCALE, useTheme } from '@/src/theme';

type IconColor = ComponentProps<typeof Icon>['color'];

// The tab bar has a fixed height (it also holds the raised Scan button), so its labels scale
// with Dynamic Type only up to this multiplier, like the system tab bar. VoiceOver is unaffected.
const TAB_LABEL_MAX_SCALE = 1.3;

function tabIcon(active: IconName, inactive: IconName) {
  return function TabIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    // The tab bar passes a plain colour string; the icon's prop type is narrower than ColorValue.
    return <Icon name={focused ? active : inactive} size={size} color={color as IconColor} />;
  };
}

function tabLabel({ color, children }: { color: ColorValue; children: string }) {
  return (
    <Text maxFontSizeMultiplier={TAB_LABEL_MAX_SCALE} numberOfLines={1} style={{ color, fontSize: TYPE_SCALE.micro.fontSize }}>
      {children}
    </Text>
  );
}

const TAB_CONTENT_HEIGHT = 56;

export default function TabsLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.bg,
          borderTopColor: theme.colors.border,
          // Keep content clear of the home indicator.
          height: TAB_CONTENT_HEIGHT + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: theme.spacing.xs,
        },
      }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home',
          tabBarLabel: tabLabel,
          tabBarIcon: tabIcon('home', 'home-outline'),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarAccessibilityLabel: 'Search',
          tabBarLabel: tabLabel,
          tabBarIcon: tabIcon('search', 'search-outline'),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan',
          tabBarLabel: () => null,
          tabBarAccessibilityLabel: 'Scan a barcode',
          tabBarButton: (props) => <ScanButton {...props} />,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarAccessibilityLabel: 'Saved',
          tabBarLabel: tabLabel,
          tabBarIcon: tabIcon('bookmark', 'bookmark-outline'),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarAccessibilityLabel: 'Profile',
          tabBarLabel: tabLabel,
          tabBarIcon: tabIcon('person', 'person-outline'),
        }}
      />
    </Tabs>
  );
}
