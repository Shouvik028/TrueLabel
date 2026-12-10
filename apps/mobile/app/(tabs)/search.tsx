import type { AccuracyBand, Grade, SafetyStatus } from '@truelabel/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Button,
  CardListSkeleton,
  EmptyState,
  FilterChips,
  ProductSummaryCard,
  SearchBar,
  SortMenu,
  type FilterOption,
  Icon,
} from '@/src/components';
import { CATEGORIES, type ProductFilters, type ProductSummary, type SortKey } from '@/src/data';
import { useDebouncedValue } from '@/src/hooks/useDebouncedValue';
import { useAnnounce } from '@/src/lib/a11y';
import { useSearch } from '@/src/hooks/useProducts';
import { useRecentSearchesStore } from '@/src/stores';
import { useTheme } from '@/src/theme';

const DEBOUNCE_MS = 250;

const CATEGORY_OPTIONS: readonly FilterOption<string>[] = CATEGORIES.map((c) => ({ value: c.id, label: c.name }));

const GRADE_OPTIONS: readonly FilterOption<Grade>[] = (['A', 'B', 'C', 'D', 'E', 'F'] as const).map((g) => ({
  value: g,
  label: `Grade ${g}`,
}));

const SAFETY_OPTIONS: readonly FilterOption<SafetyStatus>[] = [
  { value: 'safe', label: 'Safe' },
  { value: 'caution', label: 'Caution' },
  { value: 'unsafe', label: 'Unsafe' },
];

const ACCURACY_OPTIONS: readonly FilterOption<AccuracyBand>[] = [
  { value: 'accurate', label: 'Accurate' },
  { value: 'minor_gaps', label: 'Minor gaps' },
  { value: 'misleading', label: 'Misleading' },
  { value: 'inaccurate', label: 'Inaccurate' },
  { value: 'insufficient_data', label: 'Not enough data' },
];

function countActiveFilters(filters: ProductFilters): number {
  return [filters.categoryId, filters.grade, filters.safety, filters.accuracyBand].filter(Boolean).length;
}

export default function SearchScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { category, t } = useLocalSearchParams<{ category?: string; t?: string }>();

  const [text, setText] = useState('');
  const [filters, setFilters] = useState<ProductFilters>({});
  const [sort, setSort] = useState<SortKey | undefined>('grade');
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const recentSearches = useRecentSearchesStore((state) => state.searches);
  const addRecent = useRecentSearchesStore((state) => state.add);
  const clearRecent = useRecentSearchesStore((state) => state.clear);

  // Home's "See all" passes a category (and a timestamp so repeat taps re-apply it).
  // The tab may mount with the params already set, or receive them later (it stays mounted).
  // Adjusting state while rendering (instead of in an effect) avoids a wasted render.
  const paramKey = category ? `${category}:${t ?? ''}` : undefined;
  const [appliedParamKey, setAppliedParamKey] = useState<string | undefined>(undefined);
  if (paramKey !== appliedParamKey) {
    setAppliedParamKey(paramKey);
    if (category && CATEGORIES.some((c) => c.id === category)) {
      setFilters((current) => ({ ...current, categoryId: category }));
    }
  }

  const debouncedText = useDebouncedValue(text, DEBOUNCE_MS);
  const activeFilterCount = countActiveFilters(filters);
  const hasQuery = text.trim().length > 0;
  const showResults = hasQuery || activeFilterCount > 0;

  const { data, isPending, isError, refetch } = useSearch(debouncedText, filters, sort);

  // The count changes under VoiceOver as filters and text change; iOS needs it spoken (no live regions).
  const countText = showResults && data ? (data.length === 1 ? '1 product' : `${data.length} products`) : null;
  useAnnounce(countText);

  const setFilter = <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }));
  const clearFilters = () => setFilters({});

  const openProduct = (product: ProductSummary) => {
    addRecent(text);
    router.push({ pathname: '/product/[id]', params: { id: product.id } });
  };
  const requestTesting = () => {
    const query = text.trim();
    router.push(query ? { pathname: '/request/new', params: { query } } : '/request/new');
  };

  const header = (
    <View style={{ gap: theme.spacing.md, paddingBottom: theme.spacing.md }}>
      <FilterChips
        label="Category"
        options={CATEGORY_OPTIONS}
        selected={filters.categoryId}
        onChange={(value) => setFilter('categoryId', value)}
      />
      <View style={[styles.row, { gap: theme.spacing.sm }]}>
        <Pressable
          onPress={() => setShowMoreFilters((open) => !open)}
          accessibilityRole="button"
          accessibilityLabel={showMoreFilters ? 'Hide grade, safety and accuracy filters' : 'Show grade, safety and accuracy filters'}
          accessibilityState={{ expanded: showMoreFilters }}
          style={[styles.toggle, { minHeight: theme.minTouchTarget, gap: theme.spacing.xs }]}>
          <Icon name="options-outline" size={20} color={theme.colors.accent} />
          <Text style={{ color: theme.colors.accent, fontSize: theme.type.body.fontSize, fontWeight: '600' }}>
            {activeFilterCount > 0 ? `Filters (${activeFilterCount})` : 'Filters'}
          </Text>
          <Icon name={showMoreFilters ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.accent} />
        </Pressable>
        {activeFilterCount > 0 ? (
          <Button label="Clear filters" variant="text" onPress={clearFilters} />
        ) : null}
      </View>
      {showMoreFilters ? (
        <View style={{ gap: theme.spacing.md }}>
          <FilterChips label="Grade" options={GRADE_OPTIONS} selected={filters.grade} onChange={(v) => setFilter('grade', v)} />
          <FilterChips label="Safety" options={SAFETY_OPTIONS} selected={filters.safety} onChange={(v) => setFilter('safety', v)} />
          <FilterChips
            label="Label accuracy"
            options={ACCURACY_OPTIONS}
            selected={filters.accuracyBand}
            onChange={(v) => setFilter('accuracyBand', v)}
          />
        </View>
      ) : null}
      <SortMenu value={sort} onChange={setSort} />
      {countText ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>
          {countText}
        </Text>
      ) : null}
    </View>
  );

  const renderEmptyQuery = () => (
    <View style={{ gap: theme.spacing.sm }}>
      {recentSearches.length > 0 ? (
        <>
          <View style={[styles.row, styles.spread]}>
            <Text
              accessibilityRole="header"
              style={{ color: theme.colors.text, fontSize: theme.type.heading.fontSize, fontWeight: '600' }}>
              Recent searches
            </Text>
            <Button label="Clear" variant="text" onPress={clearRecent} accessibilityLabel="Clear recent searches" />
          </View>
          {recentSearches.map((search) => (
            <Pressable
              key={search}
              onPress={() => {
                setText(search);
                addRecent(search);
                Keyboard.dismiss();
              }}
              accessibilityRole="button"
              accessibilityLabel={`Search again for ${search}`}
              style={[styles.recent, { minHeight: theme.minTouchTarget, gap: theme.spacing.md }]}>
              <Icon name="time-outline" size={20} color={theme.colors.textMuted} />
              <Text style={{ color: theme.colors.text, fontSize: theme.type.body.fontSize }}>{search}</Text>
            </Pressable>
          ))}
        </>
      ) : (
        <EmptyState
          icon="search-outline"
          title="Search lab-tested products"
          message="Type a product, brand or variant, or use the filters to browse."
        />
      )}
    </View>
  );

  const renderNoResults = () => {
    if (activeFilterCount > 0) {
      return (
        <EmptyState
          icon="funnel-outline"
          title="No products match"
          message={
            hasQuery
              ? `Nothing matched “${text.trim()}” with these filters. Your filters may be hiding results.`
              : 'Your filters may be hiding results.'
          }
          actionLabel="Clear filters"
          onAction={clearFilters}
          secondaryActionLabel="Request testing"
          onSecondaryAction={requestTesting}
        />
      );
    }
    return (
      <EmptyState
        icon="flask-outline"
        title="We haven't tested this yet"
        message={`No lab-tested product matches “${text.trim()}”. You can ask us to test it.`}
        actionLabel="Request testing"
        onAction={requestTesting}
      />
    );
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.bg, paddingTop: insets.top + theme.spacing.lg },
      ]}>
      <View style={{ paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md }}>
        <SearchBar
          value={text}
          onChangeText={setText}
          onSubmit={() => {
            addRecent(text);
            Keyboard.dismiss();
          }}
        />
      </View>
      <FlatList
        data={showResults && !isError ? (data ?? []) : []}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: theme.spacing.xxl,
        }}
        ItemSeparatorComponent={() => <View style={{ height: theme.spacing.sm }} />}
        ListHeaderComponent={header}
        renderItem={({ item }) => <ProductSummaryCard product={item} onPress={openProduct} />}
        ListEmptyComponent={
          !showResults ? (
            renderEmptyQuery()
          ) : isError ? (
            <EmptyState
              icon="alert-circle-outline"
              title="Couldn't search"
              message="Check your connection and try again."
              actionLabel="Try again"
              onAction={() => void refetch()}
            />
          ) : isPending ? (
            <CardListSkeleton rows={4} />
          ) : (
            renderNoResults()
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spread: {
    justifyContent: 'space-between',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
