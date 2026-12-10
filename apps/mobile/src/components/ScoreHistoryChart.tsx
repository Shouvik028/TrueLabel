import { useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import type { ScoreHistoryEntry } from '@/src/data';
import { formatDate } from '@/src/lib/format';
import { useTheme } from '@/src/theme';

export interface ScoreHistoryChartProps {
  /** Real history (Premium), or `null` for the value-free placeholder. */
  entries: ScoreHistoryEntry[] | null;
}

const HEIGHT = 160;
const PAD = { top: 12, right: 12, bottom: 24, left: 28 };
const GRID = [0, 50, 100];

/**
 * DESIGN.md §3: composite (solid line) and Label Accuracy (dashed line) across
 * test cycles, 0–100. Line style and the list below carry the meaning, not colour.
 */
export function ScoreHistoryChart({ entries }: ScoreHistoryChartProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  const ordered = entries ? [...entries].sort((a, b) => a.cycleNumber - b.cycleNumber) : [];
  const innerW = Math.max(width - PAD.left - PAD.right, 1);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (ordered.length <= 1 ? innerW / 2 : (i / (ordered.length - 1)) * innerW);
  const y = (value: number) => PAD.top + (1 - value / 100) * innerH;

  const composite = ordered.map((e, i) => ({ x: x(i), y: y(e.gradeComposite) }));
  const accuracy = ordered.flatMap((e, i) =>
    e.labelAccuracy === null ? [] : [{ x: x(i), y: y(e.labelAccuracy) }],
  );
  const points = (list: { x: number; y: number }[]) => list.map((p) => `${p.x},${p.y}`).join(' ');

  const composedColor = theme.colors.accent;
  const accuracyColor = theme.colors.text;

  return (
    <View style={{ gap: theme.spacing.md }}>
      <View
        onLayout={onLayout}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.md,
          padding: theme.spacing.sm,
        }}>
        {width > 0 ? (
          <Svg width={width - theme.spacing.sm * 2} height={HEIGHT}>
            {GRID.map((g) => (
              <Line key={g} x1={PAD.left} x2={width} y1={y(g)} y2={y(g)} stroke={theme.colors.border} strokeWidth={1} />
            ))}
            {GRID.map((g) => (
              <SvgText key={`t${g}`} x={PAD.left - 6} y={y(g) + 4} fontSize={11} fill={theme.colors.textMuted} textAnchor="end">
                {g}
              </SvgText>
            ))}
            {ordered.map((e, i) => (
              <SvgText key={e.batchId} x={x(i)} y={HEIGHT - 6} fontSize={11} fill={theme.colors.textMuted} textAnchor="middle">
                {`C${e.cycleNumber}`}
              </SvgText>
            ))}
            {composite.length > 1 ? (
              <Polyline points={points(composite)} fill="none" stroke={composedColor} strokeWidth={2.5} />
            ) : null}
            {accuracy.length > 1 ? (
              <Polyline
                points={points(accuracy)}
                fill="none"
                stroke={accuracyColor}
                strokeWidth={2}
                strokeDasharray="6 4"
              />
            ) : null}
            {composite.map((p, i) => (
              <Circle key={`c${i}`} cx={p.x} cy={p.y} r={4} fill={composedColor} />
            ))}
            {accuracy.map((p, i) => (
              <Circle key={`a${i}`} cx={p.x} cy={p.y} r={3.5} fill={theme.colors.bg} stroke={accuracyColor} strokeWidth={2} />
            ))}
          </Svg>
        ) : (
          <View style={{ height: HEIGHT }} />
        )}
      </View>

      <View style={[styles.legend, { gap: theme.spacing.lg }]}>
        <Text
          accessible
          accessibilityLabel="Solid line: Food Grade composite"
          style={[theme.type.caption, { color: theme.colors.text }]}>
          ━ Food Grade composite
        </Text>
        <Text
          accessible
          accessibilityLabel="Dashed line: Label Accuracy"
          style={[theme.type.caption, { color: theme.colors.text }]}>
          ╌ Label Accuracy
        </Text>
      </View>

      {ordered.length === 0 ? (
        <Text style={[theme.type.body, { color: theme.colors.text }]}>
          Cycle — · — · Grade — · Accuracy —
        </Text>
      ) : (
        ordered
          .slice()
          .reverse()
          .map((e) => (
            <Text
              key={e.batchId}
              accessible
              style={[theme.type.body, { color: theme.colors.text }]}>
              {`Cycle ${e.cycleNumber} · ${formatDate(e.publishedAt)} · Grade ${e.grade} (${Math.round(e.gradeComposite)}) · Accuracy ${e.labelAccuracy === null ? 'not enough data' : Math.round(e.labelAccuracy)}`}
            </Text>
          ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
