import { GRADE_WORDS, NOT_ASSESSED_WORD, SAFETY_WORDS, type Grade } from '@truelabel/core';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useLargeText } from '@/src/hooks/useLargeText';
import { useTheme } from '@/src/theme';

import { GradeBadge } from './GradeBadge';
import { SafetyPill, type SafetyDisplayStatus } from './SafetyPill';

export interface ProductCardProps {
  brandName: string;
  productName: string;
  variant?: string | null;
  grade: Grade;
  /** 0–100, or null when there isn't enough data for a Label Accuracy Score. */
  accuracyScore: number | null;
  safetyStatus: SafetyDisplayStatus;
  onPress?: () => void;
}

export function ProductCard({
  brandName,
  productName,
  variant,
  grade,
  accuracyScore,
  safetyStatus,
  onPress,
}: ProductCardProps) {
  const theme = useTheme();
  const { large } = useLargeText();
  const initials = productName
    .split(' ')
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const subtitle = variant ? `${brandName} · ${variant}` : brandName;
  // All three verdicts are spoken, not just the grade (DESIGN.md: verdict first).
  const safetyWord = safetyStatus === 'not_assessed' ? NOT_ASSESSED_WORD : SAFETY_WORDS[safetyStatus];
  const accuracyWords =
    accuracyScore === null
      ? 'label accuracy: not enough data'
      : `label accuracy ${Math.round(accuracyScore)} out of 100`;
  const spokenLabel = `${productName}, ${brandName}${variant ? `, ${variant}` : ''}. Food grade ${grade}, ${GRADE_WORDS[grade]}. ${accuracyWords}. Safety: ${safetyWord}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={spokenLabel}
      style={[
        styles.container,
        large && styles.containerLarge,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
          gap: theme.spacing.md,
          minHeight: theme.minTouchTarget,
        },
      ]}>
      <View
        style={[
          styles.thumbnail,
          { backgroundColor: theme.colors.accent, borderRadius: theme.radius.sm },
        ]}>
        <Text style={[styles.thumbnailText, { color: theme.colors.accentOn }]}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text
          numberOfLines={large ? undefined : 2}
          style={[styles.name, { color: theme.colors.text, fontSize: theme.type.heading.fontSize }]}>
          {productName}
        </Text>
        <Text
          numberOfLines={large ? undefined : 2}
          style={[
            styles.subtitle,
            { color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize },
          ]}>
          {subtitle}
        </Text>
      </View>
      <View style={[styles.verdicts, large && styles.verdictsLarge, { gap: theme.spacing.sm }]}>
        <GradeBadge grade={grade} size="sm" />
        <Text style={[styles.accuracy, { color: theme.colors.textMuted }]}>
          {accuracyScore === null ? '—' : Math.round(accuracyScore)}
        </Text>
        <SafetyPill status={safetyStatus} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // At the largest text sizes the verdicts drop below the names instead of squeezing them.
  containerLarge: {
    flexWrap: 'wrap',
  },
  thumbnail: {
    // minimum, not fixed: the initials scale with Dynamic Type and must stay inside the tile.
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailText: {
    fontWeight: '700',
    fontSize: 15,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontWeight: '600',
  },
  subtitle: {},
  verdicts: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  verdictsLarge: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    flexBasis: '100%',
  },
  accuracy: {
    fontWeight: '600',
    fontSize: 13,
  },
});
