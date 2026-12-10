import { StyleSheet, Text, View } from 'react-native';

import type { ContaminantResultRow } from '@/src/data';
import { formatNumber } from '@/src/lib/format';
import { contaminantName, contaminantUnit } from '@/src/lib/parameters';
import { isLockedRow, type GatedRow } from '@/src/lib/premiumGate';
import { useTheme } from '@/src/theme';

export interface ContaminantRowProps {
  /** A real result (Premium) or a value-free placeholder. */
  row: GatedRow<ContaminantResultRow>;
}

/** DESIGN.md §3: name, measured value, FSSAI limit, % of limit bar. */
export function ContaminantRow({ row }: ContaminantRowProps) {
  const theme = useTheme();

  if (isLockedRow(row)) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, padding: theme.spacing.md, gap: theme.spacing.sm },
        ]}>
        <View style={styles.header}>
          <Text style={[theme.type.body, { color: theme.colors.text, fontWeight: '600' }]}>
            {contaminantName(row.code)}
          </Text>
          <Text style={[theme.type.body, { color: theme.colors.text }]}>—</Text>
        </View>
        <View style={[styles.track, { backgroundColor: theme.colors.border, borderRadius: theme.radius.sm }]} />
        <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>FSSAI limit —</Text>
      </View>
    );
  }

  const unit = contaminantUnit(row.parameterCode);
  const name = contaminantName(row.parameterCode);
  const percent = row.ratio === null ? null : Math.round(row.ratio * 100);
  const status = row.ratio === null ? 'caution' : row.ratio > 1 ? 'unsafe' : row.ratio > 0.5 ? 'caution' : 'safe';
  const color = row.ratio === null ? theme.colors.textMuted : theme.safetyColor(status);
  const measured = row.belowDetection ? 'Below detection' : `${formatNumber(row.value, 3)} ${unit}`.trim();
  const limit = row.limit === null ? 'No FSSAI limit set' : `FSSAI limit ${formatNumber(row.limit, 3)} ${unit}`.trim();
  const fill = percent === null ? 0 : Math.min(percent, 100);

  return (
    <View
      accessible
      accessibilityLabel={`${name}: measured ${measured}. ${limit}${percent === null ? '' : `. ${percent}% of the limit`}`}
      style={[
        styles.container,
        { backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, padding: theme.spacing.md, gap: theme.spacing.sm },
      ]}>
      <View style={styles.header}>
        <Text style={[theme.type.body, styles.shrink, { color: theme.colors.text, fontWeight: '600' }]}>{name}</Text>
        <Text style={[theme.type.body, styles.shrink, styles.end, { color: theme.colors.text }]}>{measured}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.colors.border, borderRadius: theme.radius.sm }]}>
        <View style={{ width: `${fill}%`, height: '100%', backgroundColor: color, borderRadius: theme.radius.sm }} />
      </View>
      <View style={styles.header}>
        <Text style={[theme.type.caption, styles.shrink, { color: theme.colors.textMuted }]}>{limit}</Text>
        {percent !== null ? (
          <Text style={[theme.type.caption, styles.shrink, styles.end, { color, fontWeight: '600' }]}>{percent}% of limit</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  shrink: { flexShrink: 1 },
  end: { textAlign: 'right' },
  track: {
    height: 8,
    overflow: 'hidden',
  },
});
