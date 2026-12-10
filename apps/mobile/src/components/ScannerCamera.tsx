import { CameraView, type BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useScanResolver } from '@/src/hooks/useScanResolver';
import { useAnnounce } from '@/src/lib/a11y';
import { updateInvalidStreak, type InvalidStreak } from '@/src/lib/barcode';
import { useTheme } from '@/src/theme';

import { Button } from './Button';
import { Icon } from './Icon';

const HINT_VISIBLE_MS = 2500;
// Fixed colours on purpose: the camera feed is not themed.
const OVERLAY = 'rgba(0,0,0,0.55)';
const ON_CAMERA = '#FFFFFF';
const CAMERA_BG = '#000000';

/**
 * Live camera. The parent mounts it only while the Scan tab is focused, so torch,
 * lock and invalid-streak state all reset when the tab loses or regains focus and
 * the camera is released in the background (DECISIONS #18, #23).
 */
export function ScannerCamera() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const resolve = useScanResolver();
  const [torch, setTorch] = useState(false);
  const [locked, setLocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const lockedRef = useRef(false);
  const streakRef = useRef<InvalidStreak | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const guideText = showHint ? 'Hold steady' : 'Line up the barcode inside the frame';
  // Only the hint is spoken: it appears without focus moving, and iOS ignores accessibilityLiveRegion.
  useAnnounce(showHint ? guideText : null);

  const clearHint = () => {
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = null;
    setShowHint(false);
  };

  const onBarcodeScanned = async ({ data }: BarcodeScanningResult) => {
    if (lockedRef.current) return;
    // Lock synchronously: the camera fires many events per second.
    lockedRef.current = true;
    const outcome = await resolve(data);

    if (outcome === 'invalid') {
      // Ignored: keep scanning, and only hint if invalid reads persist.
      lockedRef.current = false;
      const next = updateInvalidStreak(streakRef.current, Date.now());
      streakRef.current = next.streak;
      if (next.showHint) {
        setShowHint(true);
        if (hintTimer.current) clearTimeout(hintTimer.current);
        hintTimer.current = setTimeout(clearHint, HINT_VISIBLE_MS);
      }
      return;
    }

    streakRef.current = null;
    clearHint();
    setLocked(true);
    Haptics.notificationAsync(
      outcome === 'match'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning,
    ).catch(() => {});
  };

  const scanAgain = () => {
    lockedRef.current = false;
    setLocked(false);
  };

  return (
    <View style={styles.fill}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a'] }}
        onBarcodeScanned={locked ? undefined : onBarcodeScanned}
      />

      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top + theme.spacing.md,
            paddingBottom: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
          },
        ]}>
        <Text style={[theme.type.heading, styles.onCamera]} accessibilityRole="header">
          Scan a barcode
        </Text>
        <Pressable
          onPress={() => setTorch((on) => !on)}
          accessibilityRole="button"
          accessibilityLabel={torch ? 'Turn torch off' : 'Turn torch on'}
          accessibilityState={{ selected: torch }}
          style={[styles.torch, { width: theme.minTouchTarget, height: theme.minTouchTarget }]}>
          <Icon name={torch ? 'flash' : 'flash-off'} size={22} color={ON_CAMERA} />
        </Pressable>
      </View>

      <View style={styles.center} pointerEvents="none">
        <View
          style={[styles.frame, { borderRadius: theme.radius.lg }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <Text
          style={[theme.type.body, styles.onCamera, styles.guide, { marginTop: theme.spacing.lg }]}
          accessibilityLiveRegion="polite">
          {guideText}
        </Text>
      </View>

      {locked ? (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + theme.spacing.xl }]}>
          <Button label="Scan again" onPress={scanAgain} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: CAMERA_BG },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: OVERLAY,
  },
  torch: { alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  frame: {
    width: '78%',
    aspectRatio: 1.6,
    borderWidth: 3,
    borderColor: ON_CAMERA,
  },
  guide: { textAlign: 'center', paddingHorizontal: 24 },
  onCamera: { color: ON_CAMERA },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
});
