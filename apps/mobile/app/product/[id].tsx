import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AdditiveRow,
  ContaminantRow,
  EmptyState,
  GatedSection,
  InfoRow,
  KeyFindings,
  LabelVsLabTable,
  NoticeBanner,
  ProductPageSkeleton,
  ProductSummaryCard,
  ScoreHeader,
  ScoreHistoryChart,
  SectionHeader,
  Button,
  CompareControl,
  CompareTrayBar,
  Icon, type IconName,
} from '@/src/components';
import type { ProductDetail, ProductSummary } from '@/src/data';
import { useCompareTray } from '@/src/hooks/useCompare';
import { useAlternatives, useProduct } from '@/src/hooks/useProducts';
import { useOpenPaywall, usePremium } from '@/src/hooks/usePremium';
import { formatDate } from '@/src/lib/format';
import { buildKeyFindings, safetyStatements } from '@/src/lib/keyFindings';
import {
  betterRated,
  gateAlternatives,
  gateContaminants,
  gateLabelVsLab,
  gateScoreHistory,
  isLockedRow,
} from '@/src/lib/premiumGate';
import { buildShareMessage } from '@/src/lib/shareMessage';
import { useFavouritesStore, useIsFavourite, useRecentlyViewedStore } from '@/src/stores';
import { useTheme } from '@/src/theme';

const VEG_WORDS = { veg: 'Vegetarian', non_veg: 'Non-vegetarian' } as const;

function openProduct(product: ProductSummary) {
  router.push({ pathname: '/product/[id]', params: { id: product.id } });
}

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data, isPending } = useProduct(id);
  const { data: candidates } = useAlternatives(id);
  const { isPremium } = usePremium();
  const trayCount = useCompareTray().count;
  const isFavourite = useIsFavourite(id);
  const toggleFavourite = useFavouritesStore((state) => state.toggle);
  const recordView = useRecentlyViewedStore((state) => state.record);
  const viewedId = data?.id;

  // Only products that exist are recorded, once per page open.
  useEffect(() => {
    if (viewedId) recordView(viewedId);
  }, [viewedId, recordView]);

  const topBar = (
    <View style={[styles.topBar, { paddingTop: insets.top + theme.spacing.sm }]}>
      <Button label="Back" variant="text" onPress={() => router.back()} accessibilityLabel="Go back" />
      {data ? (
        <View style={styles.actions}>
          <IconButton
            icon="share-outline"
            label="Share this product"
            onPress={() => {
              void Share.share({ message: buildShareMessage(data) });
            }}
          />
          <IconButton
            icon={isFavourite ? 'bookmark' : 'bookmark-outline'}
            label={isFavourite ? 'Remove from saved' : 'Save this product'}
            selected={isFavourite}
            onPress={() => toggleFavourite(id)}
          />
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      {topBar}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.lg,
          // The compare bar sits below the scroll area and handles the bottom inset itself.
          paddingBottom: (trayCount > 0 ? 0 : insets.bottom) + theme.spacing.xxl,
          gap: theme.spacing.xl,
        }}>
        {isPending ? <ProductPageSkeleton /> : null}
        {!isPending && !data ? (
          <EmptyState icon="help-circle-outline" title="Product not found" message="This product isn't in the catalogue." />
        ) : null}
        {data ? (
          <ProductSections product={data} candidates={candidates ?? []} isPremium={isPremium} />
        ) : null}
      </ScrollView>
      <CompareTrayBar />
    </View>
  );
}

interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** Only for toggles (Save); omitted for plain actions such as Share. */
  selected?: boolean;
}

function IconButton({ icon, label, onPress, selected }: IconButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      hitSlop={4}
      style={[styles.iconButton, { minWidth: theme.minTouchTarget, minHeight: theme.minTouchTarget }]}>
      <Icon name={icon} size={24} color={selected === true ? theme.colors.accent : theme.colors.text} />
    </Pressable>
  );
}

interface ProductSectionsProps {
  product: ProductDetail;
  candidates: ProductSummary[];
  isPremium: boolean;
}

function ProductSections({ product, candidates, isPremium }: ProductSectionsProps) {
  const theme = useTheme();
  const promptUnlock = useOpenPaywall();
  const { labelVersion, testInfo, additives } = product;

  const findings = useMemo(() => buildKeyFindings(product), [product]);
  const unsafeStatements = useMemo(
    () => safetyStatements(product).filter((s) => s.level === 'unsafe'),
    [product],
  );
  // Premium values are gated here, before rendering: components below never
  // receive a real Premium row unless isPremium is true.
  const labelVsLab = useMemo(
    () => gateLabelVsLab(product.premium.labelVsLab, isPremium),
    [product, isPremium],
  );
  const contaminants = useMemo(
    () => gateContaminants(product.premium.contaminants, isPremium),
    [product, isPremium],
  );
  const history = useMemo(
    () => gateScoreHistory(product.premium.scoreHistory, isPremium),
    [product, isPremium],
  );
  const alternatives = useMemo(
    () => gateAlternatives(betterRated(product, candidates), isPremium),
    [product, candidates, isPremium],
  );

  const hasAlternatives = alternatives.free.length > 0;
  const vegWord = labelVersion.vegMark === 'none' ? null : VEG_WORDS[labelVersion.vegMark];

  return (
    <>
      <ScoreHeader product={product} />
      <CompareControl productId={product.id} productName={product.name} />

      {product.safety === 'unsafe' ? (
        <NoticeBanner tone="unsafe" icon="close-circle" messages={unsafeStatements.map((s) => s.text)} />
      ) : null}
      {product.isStale ? (
        <NoticeBanner
          tone="caution"
          icon="time-outline"
          title="Retest overdue"
          messages={[
            `Last tested on ${formatDate(product.publishedAt)}. The retest was due on ${formatDate(product.nextTestDue)}. The scores shown are from the batch tested on ${formatDate(product.publishedAt)}.`,
          ]}
        />
      ) : null}
      {product.labelAccuracy === null ? (
        <NoticeBanner
          tone="neutral"
          icon="information-circle-outline"
          title="Not enough data for a Label Accuracy Score"
          messages={['Fewer than 3 nutrients were available on both the label and the lab report.']}
        />
      ) : null}

      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader title="Key findings" />
        <KeyFindings findings={findings} />
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader title="Ingredients" />
        <Text style={[theme.type.body, { color: theme.colors.text }]}>
          {labelVersion.ingredientsText ?? 'No ingredient list was captured for this label.'}
        </Text>
        {labelVersion.allergens.length > 0 ? (
          <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>
            Declared allergens: {labelVersion.allergens.join(', ')}
          </Text>
        ) : (
          <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>No allergens declared.</Text>
        )}
        <Text style={[theme.type.heading, { color: theme.colors.text }]} accessibilityRole="header">
          Additives
        </Text>
        {additives.length > 0 ? (
          <View style={{ gap: theme.spacing.sm }}>
            {additives.map((additive) => (
              <AdditiveRow key={additive.id} additive={additive} />
            ))}
          </View>
        ) : (
          <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>
            No additives are declared on the label.
          </Text>
        )}
      </View>

      {product.premium.labelVsLab.length > 0 ? (
        <View style={{ gap: theme.spacing.md }}>
          <SectionHeader title="Label vs lab" />
          <LabelVsLabTable freeRows={labelVsLab.free} restRows={labelVsLab.rest} onUnlock={() => promptUnlock()} />
        </View>
      ) : null}

      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader title="Contaminants" />
        <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
          Measured in the batch tested on {formatDate(product.publishedAt)}, compared with FSSAI limits.
        </Text>
        <GatedSection locked={!isPremium} onUnlock={() => promptUnlock()}>
          <View style={{ gap: theme.spacing.sm }}>
            {contaminants.map((row) => (
              <ContaminantRow key={isLockedRow(row) ? row.key : row.parameterCode} row={row} />
            ))}
          </View>
        </GatedSection>
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader title="Score history" />
        <GatedSection locked={!isPremium} onUnlock={() => promptUnlock()}>
          <ScoreHistoryChart entries={history} />
        </GatedSection>
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader title="Better-rated alternatives" />
        {hasAlternatives ? (
          <View style={{ gap: theme.spacing.sm }}>
            {alternatives.free.map((alt) => (
              <ProductSummaryCard key={alt.id} product={alt} onPress={openProduct} />
            ))}
            {alternatives.rest.map((alt) => (
              <ProductSummaryCard key={alt.id} product={alt} onPress={openProduct} />
            ))}
            {alternatives.lockedCount > 0 ? (
              <GatedSection locked onUnlock={() => promptUnlock()}>
                <View style={{ gap: theme.spacing.sm }}>
                  {Array.from({ length: Math.min(alternatives.lockedCount, 3) }, (_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.placeholderCard,
                        { backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, padding: theme.spacing.lg },
                      ]}>
                      <Text style={[theme.type.body, { color: theme.colors.text }]}>—</Text>
                    </View>
                  ))}
                </View>
              </GatedSection>
            ) : null}
          </View>
        ) : (
          <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>
            No better-rated product in this category has been tested yet.
          </Text>
        )}
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Lab and batch" />
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.lg,
          }}>
          <InfoRow label="Tested on" value={formatDate(product.publishedAt)} />
          <InfoRow label="Lab" value={`${testInfo.labName} (${testInfo.labAccreditation})`} />
          <InfoRow label="Batch / lot" value={testInfo.lotNumber} />
          <InfoRow label="Test cycle" value={String(testInfo.cycleNumber)} />
          <InfoRow label="Purchased" value={`${formatDate(testInfo.purchaseDate)}, ${testInfo.purchaseStore}`} />
          <InfoRow label="Batch expiry" value={formatDate(testInfo.expiryDate)} />
          <InfoRow label="Next test due" value={formatDate(product.nextTestDue)} />
          <InfoRow label="Methodology" value={testInfo.methodologyVersion} />
          {labelVersion.fssaiLicenseNo ? (
            <InfoRow label="FSSAI licence no." value={labelVersion.fssaiLicenseNo} />
          ) : null}
          {vegWord ? <InfoRow label="Label mark" value={vegWord} /> : null}
        </View>
        <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
          Scores describe the batch tested on {formatDate(product.publishedAt)}. They do not describe other batches or the brand.
        </Text>
      </View>

      <Pressable
        onPress={() => router.push('/methodology')}
        accessibilityRole="link"
        accessibilityLabel="How we score"
        style={[styles.link, { minHeight: theme.minTouchTarget, gap: theme.spacing.sm }]}>
        <Icon name="flask-outline" size={20} color={theme.colors.accent} />
        <Text style={[theme.type.body, { color: theme.colors.accent, fontWeight: '600', flex: 1 }]}>
          How we score
        </Text>
        <Icon name="chevron-forward" size={18} color={theme.colors.textMuted} />
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  actions: {
    flexDirection: 'row',
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderCard: {
    minHeight: 72,
    justifyContent: 'center',
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
