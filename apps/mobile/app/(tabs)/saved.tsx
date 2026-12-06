import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Button,
  CardListSkeleton,
  EmptyState,
  ProductSummaryCard,
  SegmentedControl,
} from '@/src/components';
import type { ProductSummary } from '@/src/data';
import { useProductsByIds } from '@/src/hooks/useProducts';
import { useRequestForBarcode } from '@/src/hooks/useRequests';
import { useFavourites, useScanHistory } from '@/src/hooks/useSaved';
import { formatDate } from '@/src/lib/format';
import { formatVotes } from '@/src/lib/requests';
import type { ScanHistoryItem } from '@/src/lib/scanHistory';
import { useTheme } from '@/src/theme';

type SavedSegment = 'favourites' | 'history';

const SEGMENTS = [
  { value: 'favourites', label: 'Favourites' },
  { value: 'history', label: 'Scan history' },
] as const;

function openProduct(product: ProductSummary) {
  router.push({ pathname: '/product/[id]', params: { id: product.id } });
}

function Favourites() {
  const theme = useTheme();
  const { ids, remove } = useFavourites();
  const { products, isPending } = useProductsByIds(ids);

  if (ids.length === 0) {
    return (
      <EmptyState
        icon="bookmark-outline"
        title="No favourites yet"
        message="Tap the heart on a product page to keep it here."
        actionLabel="Browse products"
        onAction={() => router.navigate('/search')}
      />
    );
  }
  if (isPending && products.every((p) => p === undefined)) return <CardListSkeleton rows={Math.min(ids.length, 4)} />;

  return (
    <View style={{ gap: theme.spacing.sm }}>
      {ids.map((id, index) => {
        const product = products[index];
        if (product === undefined) return <CardListSkeleton key={id} rows={1} />;
        return (
          <View key={id} style={[styles.row, { gap: theme.spacing.sm }]}>
            <View style={styles.fill}>
              {product ? (
                <ProductSummaryCard product={product} onPress={openProduct} />
              ) : (
                <Text style={{ color: theme.colors.textMuted }}>This product is no longer listed.</Text>
              )}
            </View>
            <Pressable
              onPress={() => remove(id)}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${product?.name ?? 'product'} from favourites`}
              style={[styles.iconButton, { minWidth: theme.minTouchTarget, minHeight: theme.minTouchTarget }]}>
              <Ionicons name="heart-dislike-outline" size={22} color={theme.colors.textMuted} />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

function UnmatchedScan({ item }: { item: ScanHistoryItem }) {
  const theme = useTheme();
  const existing = useRequestForBarcode(item.barcode);

  return (
    <View
      style={[
        { backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, padding: theme.spacing.md, gap: theme.spacing.xs },
      ]}>
      <Text
        accessibilityLabel={`Barcode ${item.barcode}`}
        style={{ color: theme.colors.text, fontSize: theme.type.heading.fontSize, fontWeight: '600' }}>
        {item.barcode}
      </Text>
      <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.body.fontSize }}>
        Not tested yet{existing ? ` · Already requested (${formatVotes(existing.totalVotes)})` : ''}
      </Text>
      <View style={{ alignItems: 'flex-start' }}>
        {existing ? (
          <Button label="View requests" variant="text" onPress={() => router.push('/requests')} />
        ) : (
          <Button
            label="Request testing"
            variant="text"
            onPress={() => router.push({ pathname: '/request/new', params: { barcode: item.barcode } })}
            accessibilityLabel={`Request testing for barcode ${item.barcode}`}
          />
        )}
      </View>
    </View>
  );
}

function ScanHistory() {
  const theme = useTheme();
  const { items } = useScanHistory();
  const matchedIds = items.flatMap((item) => (item.productId ? [item.productId] : []));
  const { products } = useProductsByIds(matchedIds);

  if (items.length === 0) {
    return (
      <EmptyState
        icon="barcode-outline"
        title="No scans yet"
        message="Products you scan will appear here, tested or not."
        actionLabel="Scan a barcode"
        onAction={() => router.navigate('/scan')}
      />
    );
  }

  return (
    <View style={{ gap: theme.spacing.md }}>
      {items.map((item) => {
        const matchedIndex = item.productId ? matchedIds.indexOf(item.productId) : -1;
        const product = matchedIndex >= 0 ? products[matchedIndex] : null;
        return (
          <View key={item.barcode} style={{ gap: theme.spacing.xs }}>
            <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>
              Scanned {formatDate(item.scannedAt)}
            </Text>
            {product ? (
              <ProductSummaryCard product={product} onPress={openProduct} />
            ) : item.productId ? (
              <CardListSkeleton rows={1} />
            ) : (
              <UnmatchedScan item={item} />
            )}
          </View>
        );
      })}
    </View>
  );
}

export default function SavedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [segment, setSegment] = useState<SavedSegment>('favourites');
  const { items, clear } = useScanHistory();

  const confirmClear = () =>
    Alert.alert('Clear scan history?', 'This removes all scans from this device. Your favourites stay.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear history', style: 'destructive', onPress: clear },
    ]);

  return (
    <FlatList
      data={[segment]}
      keyExtractor={(item) => item}
      style={{ backgroundColor: theme.colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: theme.spacing.xxl,
        gap: theme.spacing.lg,
      }}
      ListHeaderComponent={
        <View style={{ gap: theme.spacing.md }}>
          <Text
            accessibilityRole="header"
            style={{ color: theme.colors.text, fontSize: theme.type.display.fontSize, fontWeight: '700' }}>
            Saved
          </Text>
          <SegmentedControl
            segments={SEGMENTS}
            value={segment}
            onChange={setSegment}
            accessibilityLabel="Saved sections"
          />
          {segment === 'history' && items.length > 0 ? (
            <View style={{ alignItems: 'flex-end' }}>
              <Button label="Clear history" variant="text" onPress={confirmClear} />
            </View>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (item === 'favourites' ? <Favourites /> : <ScanHistory />)}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  fill: { flex: 1 },
  iconButton: { alignItems: 'center', justifyContent: 'center' },
});
