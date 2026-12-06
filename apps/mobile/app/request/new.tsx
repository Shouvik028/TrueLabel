import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, NoticeBanner, RequestRow, TextField } from '@/src/components';
import { useRequestActions, useRequestQueue } from '@/src/hooks/useRequests';
import {
  MAX_BRAND_NAME,
  MAX_PRODUCT_NAME,
  findDuplicate,
  type RequestFormErrors,
  validateRequestInput,
} from '@/src/lib/requests';
import { useTheme } from '@/src/theme';

type Field = 'productName' | 'brandName' | 'barcode';

/** Create a test request (DESIGN.md §5 rows 6, 10). Barcode or search query prefilled; no photo until Phase 3. */
export default function NewRequestScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ barcode?: string; query?: string }>();
  const queue = useRequestQueue();
  const { create, toggleVote, currentWeight } = useRequestActions();

  const [productName, setProductName] = useState(params.query?.trim().slice(0, MAX_PRODUCT_NAME) ?? '');
  const [brandName, setBrandName] = useState('');
  const [barcode, setBarcode] = useState(params.barcode ?? '');
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    productName: false,
    brandName: false,
    barcode: false,
  });

  const values = { productName, brandName, barcode };
  const validation = validateRequestInput({ productName, brandName, barcode });
  const errors: RequestFormErrors = validation.errors;
  const touch = (field: Field) => setTouched((current) => ({ ...current, [field]: true }));
  const shown = (field: Field) => (touched[field] || values[field].length > 0 ? errors[field] : undefined);

  // Live queue entry: matched by a valid barcode as soon as one is typed, so the
  // vote count shown here updates when the user upvotes it.
  const trimmedBarcode = barcode.trim();
  const duplicate = useMemo(
    () => findDuplicate(queue, { productName: productName.trim(), brandName, barcode: trimmedBarcode }),
    [queue, productName, brandName, trimmedBarcode],
  );

  const canSubmit = validation.valid && duplicate === null;

  const submit = () => {
    const result = create({ productName, brandName, barcode });
    if (result.kind === 'created') router.replace('/requests');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: insets.bottom + theme.spacing.xxl,
          gap: theme.spacing.lg,
        }}>
        <View style={{ alignItems: 'flex-start' }}>
          <Button label="Cancel" variant="text" onPress={() => router.back()} accessibilityLabel="Cancel and go back" />
        </View>
        <Text accessibilityRole="header" style={{ color: theme.colors.text, fontSize: theme.type.display.fontSize, fontWeight: '700' }}>
          Request testing
        </Text>
        <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.body.fontSize }}>
          Tell us which product to test. Your request starts with your vote
          {currentWeight === 2 ? ' (counts double as Premium)' : ''}. Requests are saved on this device until sign-in arrives.
        </Text>

        <TextField
          label="Product name"
          required
          value={productName}
          onChangeText={setProductName}
          onBlur={() => touch('productName')}
          error={shown('productName')}
          hint={`${productName.trim().length}/${MAX_PRODUCT_NAME}`}
          returnKeyType="next"
        />
        <TextField
          label="Brand"
          value={brandName}
          onChangeText={setBrandName}
          onBlur={() => touch('brandName')}
          error={shown('brandName')}
          hint={`Up to ${MAX_BRAND_NAME} characters`}
          returnKeyType="next"
        />
        <TextField
          label="Barcode"
          value={barcode}
          onChangeText={setBarcode}
          onBlur={() => touch('barcode')}
          error={shown('barcode')}
          keyboardType="number-pad"
          hint="The number under the barcode: 8, 12 or 13 digits."
        />

        {duplicate ? (
          <View style={{ gap: theme.spacing.sm }}>
            <NoticeBanner
              tone="neutral"
              icon="information-circle-outline"
              title="Already requested"
              messages={['This product is already in the queue. Add your vote instead of creating a duplicate.']}
            />
            <RequestRow item={duplicate} onToggleVote={toggleVote} />
          </View>
        ) : null}

        <Button label="Submit request" onPress={submit} disabled={!canSubmit} />
        {!validation.valid ? (
          <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>
            Fix the highlighted fields to submit.
          </Text>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

