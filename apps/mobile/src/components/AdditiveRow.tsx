import type { ConcernLevel } from '@truelabel/core';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { AdditiveDetail } from '@/src/data';
import { useTheme } from '@/src/theme';
import { Icon, type IconName } from './Icon';

const CONCERN_WORDS: Record<ConcernLevel, string> = {
  low: 'Low concern',
  moderate: 'Moderate concern',
  high: 'High concern',
};

const CONCERN_ICONS: Record<ConcernLevel, IconName> = {
  low: 'ellipse-outline',
  moderate: 'alert-circle-outline',
  high: 'alert-circle',
};

export interface AdditiveRowProps {
  additive: AdditiveDetail;
}

/** DESIGN.md §3: name, E-number, concern chip; tap for the rationale. */
export function AdditiveRow({ additive }: AdditiveRowProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const word = CONCERN_WORDS[additive.concern];
  // Concern is shown as icon + word; colour only reinforces it (never colour alone).
  const color =
    additive.concern === 'high'
      ? theme.safetyColor('unsafe')
      : additive.concern === 'moderate'
        ? theme.safetyColor('caution')
        : theme.colors.textMuted;

  return (
    <Pressable
      onPress={() => setOpen((value) => !value)}
      accessibilityRole="button"
      accessibilityLabel={`${additive.name}, ${additive.eNumber}, ${word}`}
      accessibilityHint={open ? 'Hides the rationale' : 'Shows the rationale'}
      accessibilityState={{ expanded: open }}
      // The label replaces the children for screen readers, so the rationale is exposed as the value.
      accessibilityValue={open ? { text: additive.rationale } : undefined}
      style={[
        styles.container,
        {
          minHeight: theme.minTouchTarget,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
          gap: theme.spacing.sm,
        },
      ]}>
      <View style={[styles.header, { gap: theme.spacing.sm }]}>
        <View style={styles.names}>
          <Text style={[theme.type.body, { color: theme.colors.text, fontWeight: '600' }]}>{additive.name}</Text>
          <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>{additive.eNumber}</Text>
        </View>
        <View
          style={[
            styles.chip,
            { borderColor: color, borderRadius: theme.radius.pill, paddingHorizontal: theme.spacing.sm, gap: 4 },
          ]}>
          <Icon name={CONCERN_ICONS[additive.concern]} size={14} color={color} />
          <Text style={[theme.type.caption, { color, fontWeight: '600' }]}>{word}</Text>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.textMuted} />
      </View>
      {open ? (
        <Text style={[theme.type.caption, { color: theme.colors.text }]}>{additive.rationale}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  names: {
    flex: 1,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingVertical: 2,
  },
});
