import { ACCURACY_BAND_WORDS, GRADE_WORDS, SAFETY_WORDS } from '@truelabel/core';
import { router } from 'expo-router';
import { useEffect, useMemo, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, FreshnessTag, GradeBadge, SafetyPill, Skeleton, Icon } from '@/src/components';
import { useCompareTray } from '@/src/hooks/useCompare';
import { usePremium } from '@/src/hooks/usePremium';
import { useProductDetails } from '@/src/hooks/useProducts';
import { buildCompareColumn, COMPARE_NUTRIENTS, type CompareColumn } from '@/src/lib/compareRows';
import { formatDate, formatNumber } from '@/src/lib/format';
import { COMPARE_PATH } from '@/src/lib/paywallDestination';
import { NUTRIENT_INFO } from '@/src/lib/parameters';
import { useTheme } from '@/src/theme';

const LABEL_WIDTH = 84;
const COLUMN_MIN_WIDTH = 96;
// Column widths grow with Dynamic Type so words don't break mid-word; the table scrolls sideways anyway.
const MAX_WIDTH_SCALE = 3;

export default function CompareScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { isPremium, ready } = usePremium();
  const tray = useCompareTray();

  // Compare is Premium only: send everyone else to the paywall, which brings
  // them back here after a purchase.
  useEffect(() => {
    if (ready && !isPremium) {
      router.replace({ pathname: '/paywall', params: { next: COMPARE_PATH } });
    }
  }, [ready, isPremium]);

  // Premium details are only requested for Premium users (DECISIONS #22).
  const products = useProductDetails(isPremium ? tray.ids : []);
  const columns = useMemo(
    () => products.map((p) => (p ? buildCompareColumn(p) : p)),
    [products],
  );

  const topBar = (
    <View style={[styles.topBar, { paddingTop: insets.top + theme.spacing.sm }]}>
      <Button label="Back" variant="text" onPress={() => router.back()} accessibilityLabel="Go back" />
    </View>
  );

  let body: ReactNode;
  if (!ready || !isPremium) {
    body = <Skeleton width="100%" height={240} />;
  } else if (tray.count === 0) {
    body = (
      <EmptyState
        icon="git-compare-outline"
        title="Nothing to compare yet"
        message="Open a product and tap Add to compare. You can compare up to 3 products."
        actionLabel="Browse products"
        onAction={() => router.navigate('/search')}
      />
    );
  } else {
    body = (
      <>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <CompareTable
            columns={columns}
            onRemove={tray.remove}
            onOpen={(id) => router.push({ pathname: '/product/[id]', params: { id } })}
          />
        </ScrollView>
        <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
          Nutrients are lab-measured per 100 g in the batch tested on the date shown. Each score describes that
          batch, not the brand.
        </Text>
        {tray.count < tray.max ? (
          <Button
            label={tray.count === 1 ? 'Add another product' : `Add another product (${tray.count}/${tray.max})`}
            onPress={() => router.navigate('/search')}
          />
        ) : null}
      </>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      {topBar}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: insets.bottom + theme.spacing.xxl,
          gap: theme.spacing.lg,
        }}>
        <Text style={[theme.type.title, { color: theme.colors.text }]} accessibilityRole="header">
          Compare
        </Text>
        {body}
      </ScrollView>
    </View>
  );
}

interface CompareTableProps {
  columns: (CompareColumn | null | undefined)[];
  onRemove: (id: string) => void;
  onOpen: (id: string) => void;
}

function CompareTable({ columns, onRemove, onOpen }: CompareTableProps) {
  const theme = useTheme();
  const { ids } = useCompareTray();
  const { fontScale } = useWindowDimensions();
  const widthScale = Math.min(Math.max(fontScale, 1), MAX_WIDTH_SCALE);
  const labelWidth = LABEL_WIDTH * widthScale;
  const columnWidth = COLUMN_MIN_WIDTH * widthScale;

  const rows: { label: string; render: (c: CompareColumn) => ReactNode; text: (c: CompareColumn) => string }[] = [
    {
      label: 'Food Grade',
      render: (c) => <GradeBadge grade={c.grade} size="md" showWord />,
      text: (c) => `${c.grade}, ${GRADE_WORDS[c.grade]}`,
    },
    {
      label: 'Label Accuracy',
      render: (c) => (
        <Text style={[theme.type.body, { color: theme.colors.text }]}>
          {c.labelAccuracy === null ? '' : `${Math.round(c.labelAccuracy)} · `}
          {ACCURACY_BAND_WORDS[c.accuracyBand]}
        </Text>
      ),
      text: (c) =>
        c.labelAccuracy === null
          ? ACCURACY_BAND_WORDS[c.accuracyBand]
          : `${Math.round(c.labelAccuracy)}, ${ACCURACY_BAND_WORDS[c.accuracyBand]}`,
    },
    {
      label: 'Safety',
      render: (c) => <SafetyPill status={c.safety} />,
      text: (c) => SAFETY_WORDS[c.safety],
    },
    {
      label: 'Freshness',
      render: (c) => <FreshnessTag testedAt={c.publishedAt} isStale={c.isStale} />,
      text: (c) => (c.isStale ? 'stale, retest overdue' : `tested ${formatDate(c.publishedAt)}`),
    },
    ...COMPARE_NUTRIENTS.map((code) => {
      const info = NUTRIENT_INFO[code];
      const value = (c: CompareColumn) => c.nutrients[code] ?? null;
      const shown = (c: CompareColumn) => {
        const v = value(c);
        return v === null ? '—' : `${formatNumber(v)} ${info.unit}`;
      };
      return {
        label: `${info.name} (measured)`,
        render: (c: CompareColumn) => (
          <Text style={[theme.type.body, { color: theme.colors.text }]}>{shown(c)}</Text>
        ),
        text: (c: CompareColumn) => (value(c) === null ? 'not measured' : shown(c)),
      };
    }),
    {
      label: 'Additives',
      render: (c) => <Text style={[theme.type.body, { color: theme.colors.text }]}>{c.additiveCount}</Text>,
      text: (c) => `${c.additiveCount} declared`,
    },
  ];

  return (
    <View>
      <View style={styles.row}>
        <View style={{ width: labelWidth }} />
        {columns.map((column, index) => {
          const id = ids[index] ?? String(index);
          return (
            <View key={id} style={[styles.cell, { width: columnWidth, gap: theme.spacing.xs, padding: theme.spacing.sm }]}>
              {column ? (
                <>
                  <Pressable
                    onPress={() => onOpen(column.id)}
                    accessibilityRole="link"
                    accessibilityLabel={`Open ${column.brandName} ${column.name}`}
                    style={{ minHeight: theme.minTouchTarget, justifyContent: 'center' }}>
                    <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
                      {column.brandName}
                    </Text>
                    <Text style={[theme.type.body, { color: theme.colors.text, fontWeight: '600' }]}>
                      {column.name}
                    </Text>
                    {column.variant ? (
                      <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
                        {column.variant}
                      </Text>
                    ) : null}
                  </Pressable>
                </>
              ) : (
                <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
                  {column === undefined ? 'Loading…' : 'Product unavailable'}
                </Text>
              )}
              <Pressable
                onPress={() => onRemove(id)}
                accessibilityRole="button"
                accessibilityLabel={
                  column ? `Remove ${column.brandName} ${column.name} from compare` : 'Remove from compare'
                }
                style={[styles.remove, { minHeight: theme.minTouchTarget, gap: theme.spacing.xs }]}>
                <Icon name="close-circle-outline" size={18} color={theme.colors.textMuted} />
                <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>Remove</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
      {rows.map((row) => (
        <View key={row.label} style={[styles.row, { borderTopColor: theme.colors.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
          {/* Hidden from screen readers: every cell below announces its own row label. */}
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ width: labelWidth, padding: theme.spacing.sm, justifyContent: 'center' }}>
            <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>{row.label}</Text>
          </View>
          {columns.map((column, index) => (
            <View
              key={ids[index] ?? index}
              style={[styles.cell, { width: columnWidth, padding: theme.spacing.sm, justifyContent: 'center' }]}
              accessible={column ? true : false}
              accessibilityLabel={column ? `${row.label}, ${column.name}: ${row.text(column)}` : undefined}>
              {column ? row.render(column) : <Text style={{ color: theme.colors.textMuted }}>—</Text>}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: 'row', paddingHorizontal: 8 },
  row: { flexDirection: 'row' },
  cell: { minWidth: COLUMN_MIN_WIDTH },
  remove: { flexDirection: 'row', alignItems: 'center' },
});
