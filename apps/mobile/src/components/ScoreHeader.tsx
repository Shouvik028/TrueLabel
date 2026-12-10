import { StyleSheet, Text, View } from 'react-native';

import type { ProductSummary } from '@/src/data';
import { useLargeText } from '@/src/hooks/useLargeText';
import { useTheme } from '@/src/theme';

import { AccuracyMeter } from './AccuracyMeter';
import { FreshnessTag } from './FreshnessTag';
import { GradeBadge } from './GradeBadge';
import { SafetyPill } from './SafetyPill';

export interface ScoreHeaderProps {
  product: ProductSummary;
}

/** DESIGN.md §3: product page hero with image, names, the three verdicts side by side, and freshness. */
export function ScoreHeader({ product }: ScoreHeaderProps) {
  const theme = useTheme();
  const { large } = useLargeText();
  const initials = product.name
    .split(' ')
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const subtitle = [product.brandName, product.variant].filter(Boolean).join(' · ');
  const caption = { color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize };

  return (
    <View style={{ gap: theme.spacing.lg }}>
      <View style={[styles.identity, { gap: theme.spacing.lg }]}>
        <View
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={[styles.tile, { backgroundColor: theme.colors.accent, borderRadius: theme.radius.md }]}>
          <Text style={[styles.tileText, { color: theme.colors.accentOn }]}>{initials}</Text>
        </View>
        <View style={styles.names}>
          <Text accessibilityRole="header" style={[theme.type.title, { color: theme.colors.text }]}>
            {product.name}
          </Text>
          <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>{subtitle}</Text>
          {product.packSize ? <Text style={caption}>{product.packSize}</Text> : null}
        </View>
      </View>

      <View
        style={[
          styles.verdicts,
          { backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, padding: theme.spacing.lg, gap: theme.spacing.lg },
        ]}>
        <View style={[styles.gradeAndAccuracy, large && styles.stacked, { gap: theme.spacing.lg }]}>
          <View style={styles.verdict}>
            <Text style={caption}>Food Grade</Text>
            <GradeBadge grade={product.grade} size="lg" showWord />
          </View>
          <View style={[styles.verdict, styles.accuracy, large && styles.accuracyStacked]}>
            <Text style={caption}>Label Accuracy</Text>
            <AccuracyMeter score={product.labelAccuracy} band={product.accuracyBand} />
          </View>
        </View>
        <View style={[styles.safetyRow, { gap: theme.spacing.sm }]}>
          <Text style={caption}>Safety</Text>
          <SafetyPill status={product.safety} />
        </View>
        <FreshnessTag testedAt={product.publishedAt} isStale={product.isStale} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tile: {
    minWidth: 72,
    minHeight: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: {
    fontSize: 26,
    fontWeight: '700',
  },
  names: {
    flex: 1,
    gap: 2,
  },
  verdicts: {},
  gradeAndAccuracy: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  verdict: {
    gap: 6,
  },
  accuracy: {
    flex: 1,
  },
  // flex: 1 would collapse to zero height in the stacked (column) layout.
  accuracyStacked: {
    flex: 0,
  },
  safetyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
});
