import { StyleSheet, Text, View } from 'react-native';

import type { LabelVsLabRow } from '@/src/data';
import { useLargeText } from '@/src/hooks/useLargeText';
import { formatNumber } from '@/src/lib/format';
import { NUTRIENT_INFO, nutrientName } from '@/src/lib/parameters';
import { isLockedRow, type GatedRow } from '@/src/lib/premiumGate';
import { useTheme } from '@/src/theme';

import { GatedSection } from './GatedSection';
import { Icon } from './Icon';

export interface LabelVsLabTableProps {
  /** Always real rows (energy, protein, sugar when present). */
  freeRows: LabelVsLabRow[];
  /** Real rows when Premium, value-free placeholders otherwise. */
  restRows: GatedRow<LabelVsLabRow>[];
  onUnlock: () => void;
}

function TableRow({ row }: { row: GatedRow<LabelVsLabRow> }) {
  const theme = useTheme();
  const { large } = useLargeText();
  const locked = isLockedRow(row);
  const cell = [theme.type.body, { color: theme.colors.text }];

  if (locked) {
    if (large) {
      return (
        <View style={{ paddingVertical: theme.spacing.md }}>
          <Text style={[...cell, styles.stackedName]}>{nutrientName(row.code)}</Text>
          <Text style={cell}>Declared —, measured —</Text>
        </View>
      );
    }
    return (
      <View style={[styles.row, { paddingVertical: theme.spacing.md }]}>
        <Text style={[...cell, styles.nameCol]}>{nutrientName(row.code)}</Text>
        <Text style={[...cell, styles.valueCol]}>—</Text>
        <Text style={[...cell, styles.valueCol]}>—</Text>
        <Text style={[...cell, styles.diffCol]}>—</Text>
      </View>
    );
  }

  const { name, unit } = NUTRIENT_INFO[row.code];
  const highlighted = row.harmful && row.subScore < 100;
  const diffColor = highlighted ? theme.safetyColor('caution') : theme.colors.text;
  const diffWord = row.direction === 'over' ? 'higher' : row.direction === 'under' ? 'lower' : null;
  const pct = row.deviationPct === null ? null : Math.round(row.deviationPct);
  const diffLabel = diffWord && pct !== null ? `${pct}% ${diffWord}` : 'no difference';

  if (large) {
    // Four columns cannot hold large text without breaking words, so each row stacks.
    return (
      <View
        accessible
        accessibilityLabel={`${name}: declared ${formatNumber(row.label)} ${unit}, measured ${formatNumber(row.lab)} ${unit}, ${diffLabel}${highlighted ? ', outside tolerance' : ''}`}
        style={{ paddingVertical: theme.spacing.md }}>
        <Text style={[...cell, styles.stackedName]}>{name}</Text>
        <Text style={cell}>
          Declared {formatNumber(row.label)} {unit} · Measured {formatNumber(row.lab)} {unit}
        </Text>
        <View style={styles.stackedDiff}>
          {diffWord ? (
            <Icon name={row.direction === 'over' ? 'arrow-up' : 'arrow-down'} size={14} color={diffColor} />
          ) : null}
          <Text style={[theme.type.body, { color: diffColor, fontWeight: highlighted ? '700' : '400' }]}>
            {diffWord && pct !== null ? `${pct}% ${diffWord}` : 'No difference'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel={`${name}: declared ${formatNumber(row.label)} ${unit}, measured ${formatNumber(row.lab)} ${unit}, ${diffLabel}${highlighted ? ', outside tolerance' : ''}`}
      style={[styles.row, { paddingVertical: theme.spacing.md }]}>
      <Text style={[...cell, styles.nameCol]}>{name}</Text>
      <Text style={[...cell, styles.valueCol]}>
        {formatNumber(row.label)} {unit}
      </Text>
      <Text style={[...cell, styles.valueCol]}>
        {formatNumber(row.lab)} {unit}
      </Text>
      <View style={[styles.diffCol, styles.diff]}>
        {diffWord ? (
          <Icon name={row.direction === 'over' ? 'arrow-up' : 'arrow-down'} size={14} color={diffColor} />
        ) : null}
        <Text style={[theme.type.body, { color: diffColor, fontWeight: highlighted ? '700' : '400' }]}>
          {pct === null ? '—' : `${pct}%`}
        </Text>
      </View>
    </View>
  );
}

/**
 * DESIGN.md §3: nutrient · declared · measured · difference with a direction
 * arrow. Rows differing in the direction that counts 1.5× in the Label
 * Accuracy Score (SCORING.md §3.1) are highlighted in bold with the caution
 * colour; the arrow and the percentage carry the meaning, not the colour.
 */
export function LabelVsLabTable({ freeRows, restRows, onUnlock }: LabelVsLabTableProps) {
  const theme = useTheme();
  const { large } = useLargeText();
  const locked = restRows.some(isLockedRow);
  const header = [theme.type.caption, { color: theme.colors.textMuted, fontWeight: '600' as const }];

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.lg,
        }}>
        {large ? null : (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.row, { paddingTop: theme.spacing.md }]}>
            <Text style={[...header, styles.nameCol]}>Nutrient</Text>
            <Text style={[...header, styles.valueCol]}>Declared</Text>
            <Text style={[...header, styles.valueCol]}>Measured</Text>
            <Text style={[...header, styles.diffCol]}>Diff.</Text>
          </View>
        )}
        {freeRows.map((row) => (
          <TableRow key={row.code} row={row} />
        ))}
        {restRows.length > 0 ? (
          <GatedSection locked={locked} onUnlock={onUnlock}>
            {restRows.map((row) => (
              <TableRow key={isLockedRow(row) ? row.key : row.code} row={row} />
            ))}
          </GatedSection>
        ) : null}
      </View>
      <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
        Per 100 g. Declared values are from the label; measured values are from the lab. Highlighted:
        outside the ±10% tolerance in the direction that counts 1.5× in the Label Accuracy Score.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameCol: {
    flex: 1.3,
  },
  valueCol: {
    flex: 1,
    textAlign: 'right',
  },
  diffCol: {
    flex: 0.9,
    textAlign: 'right',
  },
  stackedName: {
    fontWeight: '600',
  },
  stackedDiff: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  diff: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 2,
  },
});
