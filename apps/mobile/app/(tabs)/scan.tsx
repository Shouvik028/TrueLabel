import { useIsFocused } from 'expo-router';
import { useCameraPermissions } from 'expo-camera';
import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CameraPermissionPrompt, ScannerCamera } from '@/src/components';
import { useTheme } from '@/src/theme';

export default function ScanScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const [permission, requestPermission, getPermission] = useCameraPermissions();

  // Pick up a change made in Settings when the user comes back to the app.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') getPermission().catch(() => {});
    });
    return () => subscription.remove();
  }, [getPermission]);

  if (!permission) {
    return <View style={{ flex: 1, backgroundColor: theme.colors.bg }} />;
  }

  if (!permission.granted) {
    const blocked = permission.status === 'denied' && !permission.canAskAgain;
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          backgroundColor: theme.colors.bg,
          paddingTop: insets.top,
        }}>
        <CameraPermissionPrompt blocked={blocked} onRequest={() => void requestPermission()} />
      </View>
    );
  }

  // Mounted only while focused: releases the camera and resets torch and lock.
  return isFocused ? <ScannerCamera /> : <View style={{ flex: 1, backgroundColor: theme.colors.bg }} />;
}
