import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { scanSource, type RuleId } from './scanA11y';

const rulesFor = (source: string, file = 'src/components/Example.tsx'): RuleId[] =>
  scanSource(file, source).violations.map((v) => v.rule);

describe('scanSource rules', () => {
  it('accepts a labelled, sized, role-bearing button', () => {
    const source = `
      const a = <Pressable accessibilityRole="button" accessibilityLabel="Close" style={{ minWidth: 44, minHeight: 44 }}><Icon name="x" /></Pressable>;
    `;
    expect(rulesFor(source)).toEqual([]);
  });

  it('flags a touchable with no role', () => {
    expect(rulesFor(`const a = <Pressable accessibilityLabel="Go" style={{ minHeight: 44 }} />;`)).toEqual([
      'touchable-role',
    ]);
  });

  it('flags an icon-only touchable with no label, but not one that contains text', () => {
    expect(rulesFor(`const a = <Pressable accessibilityRole="button" hitSlop={8}><Icon name="x" /></Pressable>;`)).toEqual([
      'touchable-label',
    ]);
    expect(
      rulesFor(`const a = <Pressable accessibilityRole="button" hitSlop={8}><Text>Save</Text></Pressable>;`),
    ).toEqual([]);
  });

  it('requires state on radio, tab, checkbox and switch roles', () => {
    expect(
      rulesFor(`const a = <Pressable accessibilityRole="radio" accessibilityLabel="A" hitSlop={8} />;`),
    ).toEqual(['touchable-state']);
    expect(
      rulesFor(
        `const a = <Pressable accessibilityRole="radio" accessibilityLabel="A" accessibilityState={{ selected: true }} hitSlop={8} />;`,
      ),
    ).toEqual([]);
  });

  it('flags a touchable with no size floor, and follows styles.x and local style constants', () => {
    expect(rulesFor(`const a = <Pressable accessibilityRole="button" accessibilityLabel="A" />;`)).toEqual([
      'touchable-target',
    ]);
    const viaSheet = `
      const a = <Pressable accessibilityRole="button" accessibilityLabel="A" style={styles.tap} />;
      const styles = StyleSheet.create({ tap: { minHeight: 44 } });
    `;
    expect(rulesFor(viaSheet)).toEqual([]);
    const tooSmall = `
      const a = <Pressable accessibilityRole="button" accessibilityLabel="A" style={styles.tap} />;
      const styles = StyleSheet.create({ tap: { padding: 4 } });
    `;
    expect(rulesFor(tooSmall)).toEqual(['touchable-target']);
    const viaConst = `
      const row = [{ minHeight: theme.minTouchTarget }];
      const a = <Pressable accessibilityRole="button" accessibilityLabel="A" style={row} />;
    `;
    expect(rulesFor(viaConst)).toEqual([]);
  });

  it('flags vector icons rendered directly, except inside the Icon wrapper', () => {
    const source = `
      import { Ionicons } from '@expo/vector-icons';
      const a = <Ionicons name="x" />;
    `;
    expect(rulesFor(source)).toEqual(['raw-icon']);
    expect(rulesFor(source, 'apps/mobile/src/components/Icon.tsx')).toEqual([]);
  });

  it('flags switching off Dynamic Type or capping it below 1.2', () => {
    expect(rulesFor(`const a = <Text allowFontScaling={false}>x</Text>;`)).toEqual(['font-scaling']);
    expect(rulesFor(`const a = <Text maxFontSizeMultiplier={1}>x</Text>;`)).toEqual(['font-scaling']);
    expect(rulesFor(`const a = <Text maxFontSizeMultiplier={1.3}>x</Text>;`)).toEqual([]);
  });

  it('flags a View label that is not accessible, an unlabelled TextInput and an undescribed Image', () => {
    expect(rulesFor(`const a = <View accessibilityLabel="x" />;`)).toEqual(['view-label']);
    expect(rulesFor(`const a = <View accessible accessibilityLabel="x" />;`)).toEqual([]);
    // a labelled group keeps its children separate
    expect(rulesFor(`const a = <View accessibilityRole="radiogroup" accessibilityLabel="Plan" />;`)).toEqual([]);
    expect(rulesFor(`const a = <TextInput value="" />;`)).toEqual(['input-label']);
    expect(rulesFor(`const a = <Image source={1} />;`)).toEqual(['image-alt']);
    expect(rulesFor(`const a = <Image source={1} accessible={false} />;`)).toEqual([]);
  });
});

describe('a11y-ignore opt-outs', () => {
  const bare = `<Pressable accessibilityRole="button" accessibilityLabel="A" />`;

  it('suppresses a violation when a reason is given, on the line above or the same line', () => {
    const above = `// a11y-ignore: backdrop is sized by absolute layout\nconst a = ${bare};`;
    const result = scanSource('x.tsx', above);
    expect(result.violations).toEqual([]);
    expect(result.optOuts).toEqual([
      expect.objectContaining({ rule: 'touchable-target', reason: 'backdrop is sized by absolute layout' }),
    ]);
    expect(scanSource('x.tsx', `const a = ${bare}; // a11y-ignore: sized by parent`).violations).toEqual([]);
  });

  it('works from a JSX comment', () => {
    const source = `const a = (\n  <View>\n    {/* a11y-ignore: sized by parent */}\n    ${bare}\n  </View>\n);`;
    expect(scanSource('x.tsx', source).violations).toEqual([]);
  });

  it('can target one rule, leaving the others active', () => {
    const source = `// a11y-ignore[touchable-state]: state is set by the parent\nconst a = <Pressable accessibilityRole="radio" accessibilityLabel="A" />;`;
    expect(rulesFor(source)).toEqual(['touchable-target']);
  });

  it('refuses an opt-out with no reason', () => {
    const result = scanSource('x.tsx', `// a11y-ignore:\nconst a = ${bare};`);
    expect(result.violations.map((v) => v.rule)).toEqual(['ignore-reason']);
    expect(result.optOuts).toEqual([]);
  });

  it('does not apply across a gap of code', () => {
    const source = `// a11y-ignore: stale\nconst x = 1;\nconst a = ${bare};`;
    expect(rulesFor(source)).toEqual(['touchable-target']);
  });
});

const MOBILE_ROOT = fileURLToPath(new URL('../../apps/mobile', import.meta.url));

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : tsxFiles(path);
    return entry.name.endsWith('.tsx') ? [path] : [];
  });
}

describe('mobile app source', () => {
  const files = [...tsxFiles(join(MOBILE_ROOT, 'app')), ...tsxFiles(join(MOBILE_ROOT, 'src'))];
  const results = files.map((file) => ({
    file: relative(MOBILE_ROOT, file).replace(/\\/g, '/'),
    ...scanSource(relative(MOBILE_ROOT, file), readFileSync(file, 'utf-8')),
  }));

  it('scans every screen and component', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it('has no accessibility violations', () => {
    const violations = results.flatMap((r) => r.violations.map((v) => `${v.file}:${v.line} [${v.rule}] ${v.message}`));
    expect(violations).toEqual([]);
  });

  it('uses only these opt-outs (add one here on purpose, with a reason in the source)', () => {
    const optOuts = results.flatMap((r) => r.optOuts.map((o) => `${r.file} [${o.rule}] ${o.reason}`));
    expect(optOuts).toEqual([]);
  });
});
