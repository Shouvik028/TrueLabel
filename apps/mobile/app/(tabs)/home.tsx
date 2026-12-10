import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CardListSkeleton,
  EmptyState,
  HomeSkeleton,
  OfflineBanner,
  ProductSummaryCard,
  RequestRow,
  SearchBar,
  SectionHeader,
  Icon,
} from '@/src/components';
import { CATEGORIES, type ProductSummary } from '@/src/data';
import { useProductsByCategory, useProductsByIds, useRecentlyTested } from '@/src/hooks/useProducts';
import { useRequestQueue } from '@/src/hooks/useRequests';
import { useRecentlyViewedStore } from '@/src/stores';
import { useTheme } from '@/src/theme';

const RECENT_LIMIT = 8;
const TOP_LIMIT = 3;
const MOST_REQUESTED_LIMIT = 3;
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
  const viewedIds = useRecentlyViewedStore((state) => state.ids);
  const viewed = useProductsByIds(viewedIds);
  const viewedProducts = viewed.products.filter((p): p is ProductSummary => p != null);
  const mostRequested = useRequestQueue().slice(0, MOST_REQUESTED_LIMIT);
  const isInitialLoad = recent.isPending && whey.isPending && bars.isPending;

  // Android: Home is the root. Back here leaves the app, whatever is underneath in the stack
  // (for example the onboarding screens). Only active while Home is the focused screen.
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        BackHandler.exitApp();
        return true;
      });
      return () => subscription.remove();
    }, []),
  );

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
          <Icon name="barcode-outline" size={22} color={theme.colors.accentOn} />
          <Text style={{ color: theme.colors.accentOn, fontSize: theme.type.body.fontSize, fontWeight: '600' }}>
            Scan a barcode
          </Text>
        </Pressable>
      </View>

      <OfflineBanner />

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

          {viewedProducts.length > 0 ? (
            <View style={{ gap: theme.spacing.sm }}>
              <SectionHeader title="Recently viewed" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -theme.spacing.lg }}
                contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
                {viewedProducts.map((product) => (
                  <View key={product.id} style={{ width: CAROUSEL_CARD_WIDTH }}>
                    <ProductSummaryCard product={product} onPress={openProduct} />
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {CATEGORIES.map((category) => (
            <TopInCategory key={category.id} categoryId={category.id} name={category.name} />
          ))}

          <View style={{ gap: theme.spacing.sm }}>
            <SectionHeader title="Most requested" actionLabel="See all" onAction={() => router.push('/requests')} />
            {mostRequested.map((item) => (
              <RequestRow key={item.id} item={item} onPress={() => router.push('/requests')} />
            ))}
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
});
