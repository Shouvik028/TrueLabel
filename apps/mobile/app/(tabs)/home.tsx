import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CardListSkeleton,
  EmptyState,
  HomeSkeleton,
  ProductSummaryCard,
  SearchBar,
  SectionHeader,
} from '@/src/components';
import { CATEGORIES, type ProductSummary } from '@/src/data';
import { useProductsByCategory, useRecentlyTested } from '@/src/hooks/useProducts';
import { useTheme } from '@/src/theme';

const RECENT_LIMIT = 8;
const TOP_LIMIT = 3;
const CAROUSEL_CARD_WIDTH = 320;

function openProduct(product: ProductSummary) {
  router.push({ pathname: '/product/[id]', params: { id: product.id } });
}

function TopInCategory({ categoryId, name }: { categoryId: string; name: string }) {
  const theme = useTheme();
  const { data, isPending, isError, refetch } = useProductsByCategory(categoryId, 'grade');

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <SectionHeader
        title={`Top in ${name}`}
        actionLabel="See all"
        onAction={() => router.navigate({ pathname: '/search', params: { category: categoryId, t: String(Date.now()) } })}
      />
      {isPending ? <CardListSkeleton /> : null}
      {isError ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Couldn't load products"
          message="Check your connection and try again."
          actionLabel="Try again"
          onAction={() => void refetch()}
        />
      ) : null}
      {data?.slice(0, TOP_LIMIT).map((product) => (
        <ProductSummaryCard key={product.id} product={product} onPress={openProduct} />
      ))}
    </View>
  );
}

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const recent = useRecentlyTested(RECENT_LIMIT);
  // Subscribing here too means the first load shows one skeleton for the whole screen.
  const whey = useProductsByCategory(CATEGORIES[0]!.id, 'grade');
  const bars = useProductsByCategory(CATEGORIES[1]!.id, 'grade');
  const isInitialLoad = recent.isPending && whey.isPending && bars.isPending;

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: theme.spacing.xxl,
        gap: theme.spacing.xl,
      }}>
      <View style={{ gap: theme.spacing.md }}>
        <Text
          accessibilityRole="header"
          style={{ color: theme.colors.text, fontSize: theme.type.display.fontSize, fontWeight: '700' }}>
          TrueLabel
        </Text>
        <SearchBar onPress={() => router.navigate('/search')} />
        <Pressable
          onPress={() => router.navigate('/scan')}
          accessibilityRole="button"
          accessibilityLabel="Scan a barcode"
          accessibilityHint="Opens the Scan tab"
          style={[
            styles.scanShortcut,
            {
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.md,
              gap: theme.spacing.sm,
              borderRadius: theme.radius.md,
              backgroundColor: theme.colors.accent,
            },
          ]}>
          <Ionicons name="barcode-outline" size={22} color={theme.colors.accentOn} />
          <Text style={{ color: theme.colors.accentOn, fontSize: theme.type.body.fontSize, fontWeight: '600' }}>
            Scan a barcode
          </Text>
        </Pressable>
      </View>

      {isInitialLoad ? (
        <HomeSkeleton />
      ) : (
        <>
          <View style={{ gap: theme.spacing.sm }}>
            <SectionHeader title="Recently tested" />
            {recent.isPending ? <CardListSkeleton rows={2} /> : null}
            {recent.isError ? (
              <EmptyState
                icon="alert-circle-outline"
                title="Couldn't load products"
                message="Check your connection and try again."
                actionLabel="Try again"
                onAction={() => void recent.refetch()}
              />
            ) : null}
            {recent.data ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                // Bleed to the screen edges while keeping the first card aligned with the gutter.
                style={{ marginHorizontal: -theme.spacing.lg }}
                contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
                {recent.data.map((product) => (
                  <View key={product.id} style={{ width: CAROUSEL_CARD_WIDTH }}>
                    <ProductSummaryCard product={product} onPress={openProduct} />
                  </View>
                ))}
              </ScrollView>
            ) : null}
          </View>

          {CATEGORIES.map((category) => (
            <TopInCategory key={category.id} categoryId={category.id} name={category.name} />
          ))}

          <View style={{ gap: theme.spacing.sm }}>
            <SectionHeader title="Most requested" />
            <Pressable
              onPress={() => router.push('/requests')}
              accessibilityRole="button"
              accessibilityLabel="Most requested products. Test requests are coming soon."
              style={[
                styles.teaser,
                {
                  minHeight: theme.minTouchTarget,
                  padding: theme.spacing.lg,
                  gap: theme.spacing.md,
                  borderRadius: theme.radius.md,
                  backgroundColor: theme.colors.surface,
                },
              ]}>
              <Ionicons name="megaphone-outline" size={24} color={theme.colors.textMuted} />
              <Text style={{ flex: 1, color: theme.colors.textMuted, fontSize: theme.type.body.fontSize }}>
                Soon you can request products to be lab tested and vote on what we test next.
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scanShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teaser: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
