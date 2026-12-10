import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from 'expo-router/react-navigation';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import 'react-native-reanimated';

import { createQueryClient } from '@/src/data/queryClient';
import {
  QUERY_CACHE_BUSTER,
  QUERY_CACHE_MAX_AGE_MS,
  queryPersister,
} from '@/src/data/queryPersistence';
import { ThemeProvider, useTheme } from '@/src/theme';

// Keep the splash up until app/index.tsx has seen the persisted onboarding state
// and hides it. Must run at module level, before the first render.
SplashScreen.preventAutoHideAsync().catch(() => {});

function Navigation() {
  const theme = useTheme();

  const navigationTheme = useMemo(() => {
    const base = theme.mode === 'dark' ? NavigationDarkTheme : NavigationDefaultTheme;
    return {
      ...base,
      dark: theme.mode === 'dark',
      colors: {
        ...base.colors,
        primary: theme.colors.accent,
        background: theme.colors.bg,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.premium,
      },
    };
  }, [theme]);

  // The Stack must render on the first render (never null) so a Redirect can't
  // fire before the navigator is mounted.
  return (
    <NavigationThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="requests" />
        <Stack.Screen name="request/new" />
        <Stack.Screen
          name="not-tested"
          options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}
        />
        <Stack.Screen name="methodology" />
        <Stack.Screen name="compare" />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
        {__DEV__ ? <Stack.Screen name="gallery" options={{ headerShown: true, title: 'Component gallery' }} /> : null}
      </Stack>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: queryPersister,
        maxAge: QUERY_CACHE_MAX_AGE_MS,
        buster: QUERY_CACHE_BUSTER,
      }}>
      <ThemeProvider>
        <Navigation />
      </ThemeProvider>
    </PersistQueryClientProvider>
  );
}
