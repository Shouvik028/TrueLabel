import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useScanResolver } from '@/src/hooks/useScanResolver';
import { DEV_BARCODES } from '@/src/lib/devBarcodes';
import { useTheme } from '@/src/theme';

import { Button } from './Button';

const INVALID_MESSAGE = 'Invalid barcode';

/** Profile → Developer: runs the same match / no-match flow as the camera, without packaging. */
export function SimulateScan() {
  const theme = useTheme();
  const resolve = useScanResolver();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async (raw: string) => {
    const outcome = await resolve(raw);
    setError(outcome === 'invalid' ? INVALID_MESSAGE : null);
  };

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>
        Simulate a scan with the same flow as the camera.
      </Text>
      <View style={[styles.inputRow, { gap: theme.spacing.sm }]}>
        <TextInput
          value={value}
          onChangeText={(text) => {
            setValue(text);
            setError(null);
          }}
          onSubmitEditing={() => void submit(value)}
          keyboardType="number-pad"
          returnKeyType="go"
          placeholder="Barcode (EAN-13, EAN-8 or UPC-A)"
          placeholderTextColor={theme.colors.textMuted}
          accessibilityLabel="Barcode to simulate"
          style={[
            theme.type.body,
            styles.input,
            {
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.md,
              borderRadius: theme.radius.md,
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              borderColor: error ? theme.safetyColor('unsafe') : theme.colors.border,
            },
          ]}
        />
        <Button label="Scan" onPress={() => void submit(value)} accessibilityLabel="Simulate scan" />
      </View>
      {error ? (
        <Text
          style={[theme.type.caption, { color: theme.safetyColor('unsafe') }]}
          accessibilityRole="alert">
          {error}
        </Text>
      ) : null}

      {DEV_BARCODES.map((item) => (
        <Pressable
          key={item.barcode}
          onPress={() => {
            setValue(item.barcode);
            void submit(item.barcode);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Simulate scan ${item.barcode}, ${item.label}`}
          style={[
            styles.sample,
            {
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.lg,
              borderRadius: theme.radius.md,
              backgroundColor: theme.colors.surface,
              gap: theme.spacing.md,
            },
          ]}>
          <Ionicons name="barcode-outline" size={20} color={theme.colors.text} />
          <View style={styles.sampleText}>
            <Text style={[theme.type.body, { color: theme.colors.text }]}>{item.barcode}</Text>
            <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>{item.label}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, borderWidth: StyleSheet.hairlineWidth },
  sample: { flexDirection: 'row', alignItems: 'center' },
  sampleText: { flex: 1 },
});
