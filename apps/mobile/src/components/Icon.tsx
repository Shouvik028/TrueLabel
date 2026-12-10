import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type IconName = keyof typeof Ionicons.glyphMap;

export type IconProps = Omit<
  ComponentProps<typeof Ionicons>,
  'accessible' | 'accessibilityElementsHidden' | 'importantForAccessibility' | 'accessibilityLabel'
>;

/**
 * Decorative icon: hidden from screen readers, so a glyph is never read out as a stray
 * character. Meaning must always be carried by a word next to it or by the label of the
 * button that contains it (CLAUDE.md: never colour or icon alone). This is the only file
 * allowed to render `Ionicons` directly; the accessibility scan enforces that.
 */
export function Icon(props: IconProps) {
  return (
    <Ionicons
      {...props}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
