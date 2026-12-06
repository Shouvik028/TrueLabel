import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, NoticeBanner, ProductSummaryCard, SectionHeader } from '@/src/components';
import type { ProductSummary } from '@/src/data';
import { useReduceMotion } from '@/src/hooks/useReduceMotion';
import { useScanSuggestions } from '@/src/hooks/useProducts';
import { useRequestActions, useRequestForBarcode } from '@/src/hooks/useRequests';
import { formatVotes } from '@/src/lib/requests';
import { useTheme } from '@/src/theme';

const BACKDROP = 'rgba(0,0,0,0.5)';
const SLIDE_MS = 250;

/** DESIGN.md ยง5 row 6: shown over the scanner (or Profile) when a valid barcode has no tested product. */
export default function NotTestedSheet() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const { barcode } = useLocalSearchParams<{ barcode?: string }>();
  const suggestions = useScanSuggestions();
  const existing = useRequestForBarcode(barcode);
  const { toggleVote } = useRequestActions();

  const openProduct = (product: ProductSummary) =>
    router.replace({ pathname: '/product/[id]', params: { id: product.id } });

  return (
    <View style={styles.fill}>
      <Pressable
        style={[StyleSheet.absoluteFill, { backgroundColor: BACKDROP }]}
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Close and scan again"
      />
      <Animated.View
        entering={reduceMotion ? undefined : SlideInDown.duration(SLIDE_MS)}
        accessibilityViewIsModal
        style={[
          styles.sheet,
          {
            backgroundColor: theme.colors.surfaceRaised,
            borderTopLeftRadius: theme.radius.lg,
            borderTopRightRadius: theme.radius.lg,
            paddingBottom: insets.bottom + theme.spacing.lg,
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.md,
          },
        ]}>
        <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
        <ScrollView contentContainerStyle={{ gap: theme.spacing.md, paddingTop: theme.spacing.md }}>
          <Text style={[theme.type.title, { color: theme.colors.text }]} accessibilityRole="header">
            Not tested yet
          </Text>
          <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>
            We haven&apos;t tested this product yet. Barcode{' '}
            <Text style={{ color: theme.colors.text, fontWeight: '600' }} accessibilityLabel={`Barcode ${barcode ?? 'unknown'}`}>
              {barcode ?? 'unknown'}
            </Text>
            .
          </Text>

          {existing ? (
            <>
              <NoticeBanner
                tone="neutral"
                icon="megaphone-outline"
                title="Already requested"
                messages={[`${existing.productName} ท ${formatVotes(existing.totalVotes)}`]}
              />
              <Button
                label={existing.myVoteWeight === null ? 'Upvote this request' : 'Remove my vote'}
                onPress={() => toggleVote(existing.id)}
              />
              <Button label="See all requests" variant="text" onPress={() => router.replace('/requests')} />
            </>
          ) : (
            <Button
              label="Request testing"
              onPress={() => router.replace({ pathname: '/request/new', params: { barcode } })}
            />
          )}

          {suggestions.data && suggestions.data.length > 0 ? (
            <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.sm }}>
              <SectionHeader title={"Products we've tested"} />
              {suggestions.data.map((product) => (
                <ProductSummaryCard key={product.id} product={product} onPress={openProduct} />
              ))}
            </View>
          ) : null}

          <View style={{ alignItems: 'center' }}>
            <Button label="Scan again" variant="text" onPress={() => router.back()} />
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '85%' },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2 },
});
