import ts from 'typescript';

/**
 * Dependency-free accessibility scan for the mobile app's JSX (see DECISIONS #27).
 *
 * It parses each .tsx file with the TypeScript compiler and checks the rules below. It
 * cannot prove an app is accessible, only catch the mistakes that are easy to make and
 * easy to see in source. A genuine exception is allowed with a comment on the element's
 * line or the comment lines directly above it:
 *
 *     // a11y-ignore: <reason>            (all rules for that element)
 *     // a11y-ignore[rule-id]: <reason>   (one rule only)
 *
 * The reason is required. The test in `scanA11y.test.ts` lists every opt-out that is in use.
 */

export type RuleId =
  | 'touchable-role'
  | 'touchable-label'
  | 'touchable-target'
  | 'touchable-state'
  | 'raw-icon'
  | 'font-scaling'
  | 'view-label'
  | 'input-label'
  | 'image-alt'
  | 'ignore-reason';

export interface Violation {
  file: string;
  line: number;
  rule: RuleId;
  message: string;
}

export interface OptOut {
  file: string;
  line: number;
  rule: RuleId;
  reason: string;
}

export interface ScanResult {
  violations: Violation[];
  optOuts: OptOut[];
}

const TOUCHABLES = new Set([
  'Pressable',
  'TouchableOpacity',
  'TouchableHighlight',
  'TouchableWithoutFeedback',
  'TouchableNativeFeedback',
]);

/** Roles that describe a state the user needs to hear, so they must carry one. */
const STATEFUL_ROLES = new Set(['radio', 'tab', 'checkbox', 'switch']);

/** Container roles: making these `accessible` would merge their children into one element. */
const CONTAINER_ROLES = new Set(['tablist', 'radiogroup', 'toolbar', 'menu', 'menubar', 'list', 'grid', 'tabbar']);

/** The only file allowed to render a vector icon directly; everyone else uses <Icon>. */
const ICON_WRAPPER_PATH = 'src/components/Icon.tsx';

/** A style that gives a touchable a size floor, or fills its parent. */
const TARGET_SIZE = /minTouchTarget|MIN_TOUCH_TARGET|minWidth|minHeight|hitSlop|absoluteFill/;

const OPT_OUT = /a11y-ignore(?:\[([\w-]+)\])?:?\s*(.*)$/;

interface Attr {
  initializer: ts.JsxAttributeValue | undefined;
}

function tagName(node: ts.JsxOpeningLikeElement): string {
  return node.tagName.getText();
}

function readAttributes(node: ts.JsxOpeningLikeElement): { attrs: Map<string, Attr>; hasSpread: boolean } {
  const attrs = new Map<string, Attr>();
  let hasSpread = false;
  for (const prop of node.attributes.properties) {
    if (ts.isJsxSpreadAttribute(prop)) hasSpread = true;
    else attrs.set(prop.name.getText(), { initializer: prop.initializer });
  }
  return { attrs, hasSpread };
}

function stringValue(attr: Attr | undefined): string | null {
  const init = attr?.initializer;
  if (!init) return null;
  if (ts.isStringLiteral(init)) return init.text;
  if (ts.isJsxExpression(init) && init.expression && ts.isStringLiteralLike(init.expression)) {
    return init.expression.text;
  }
  return null;
}

function isFalseLiteral(attr: Attr | undefined): boolean {
  const init = attr?.initializer;
  return !!init && ts.isJsxExpression(init) && init.expression?.kind === ts.SyntaxKind.FalseKeyword;
}

function numberValue(attr: Attr | undefined): number | null {
  const init = attr?.initializer;
  if (!init || !ts.isJsxExpression(init) || !init.expression) return null;
  return ts.isNumericLiteral(init.expression) ? Number(init.expression.text) : null;
}

/** Text of every style object in `StyleSheet.create({...})` calls, keyed by name. */
function collectStyleSheetEntries(sf: ts.SourceFile): Map<string, string> {
  const entries = new Map<string, string>();
  const visit = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      node.expression.getText() === 'StyleSheet.create' &&
      node.arguments[0] &&
      ts.isObjectLiteralExpression(node.arguments[0])
    ) {
      for (const prop of node.arguments[0].properties) {
        if (ts.isPropertyAssignment(prop)) entries.set(prop.name.getText(), prop.initializer.getText());
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return entries;
}

/** Initialiser text of every `const name = ...` in the file (for `style={rowStyle}`-style references). */
function collectConstInitializers(sf: ts.SourceFile): Map<string, string> {
  const map = new Map<string, string>();
  const visit = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      map.set(node.name.text, node.initializer.getText());
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return map;
}

function hasTextDescendant(node: ts.Node): boolean {
  let found = false;
  const visit = (child: ts.Node) => {
    if (found) return;
    if (ts.isJsxOpeningElement(child) || ts.isJsxSelfClosingElement(child)) {
      if (child.tagName.getText() === 'Text') {
        found = true;
        return;
      }
    }
    ts.forEachChild(child, visit);
  };
  ts.forEachChild(node, visit);
  return found;
}

/** Does the touchable's own source (its props, plus the styles they name) set a size floor? */
function hasTargetSize(
  node: ts.JsxOpeningLikeElement,
  styleSheet: Map<string, string>,
  consts: Map<string, string>,
): boolean {
  let text = node.attributes.getText();
  if (TARGET_SIZE.test(text)) return true;
  const referenced: string[] = [];
  const visit = (child: ts.Node) => {
    if (ts.isPropertyAccessExpression(child) && child.expression.getText() === 'styles') {
      referenced.push(styleSheet.get(child.name.text) ?? '');
    } else if (ts.isIdentifier(child) && consts.has(child.text)) {
      referenced.push(consts.get(child.text) ?? '');
    }
    ts.forEachChild(child, visit);
  };
  visit(node.attributes);
  text = referenced.join('\n');
  return TARGET_SIZE.test(text);
}

/** Opt-out comment for an element: its own line, or the unbroken run of comment lines above it. */
function findOptOut(lines: string[], line: number): { rule: string | null; reason: string } | null {
  const candidates = [lines[line - 1] ?? ''];
  for (let i = line - 2; i >= 0; i--) {
    const trimmed = (lines[i] ?? '').trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('{/*') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      candidates.push(trimmed);
    } else break;
  }
  for (const candidate of candidates) {
    const match = OPT_OUT.exec(candidate);
    if (match) {
      const reason = (match[2] ?? '').replace(/\*\/\}?\s*$/, '').trim();
      return { rule: match[1] ?? null, reason };
    }
  }
  return null;
}

export function scanSource(file: string, text: string): ScanResult {
  const normalised = file.replace(/\\/g, '/');
  const sf = ts.createSourceFile(normalised, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const lines = text.split(/\r?\n/);
  const styleSheet = collectStyleSheetEntries(sf);
  const consts = collectConstInitializers(sf);
  const violations: Violation[] = [];
  const optOuts: OptOut[] = [];

  // Names imported from the icon packages: rendering them directly bypasses <Icon>.
  const iconComponents = new Set<string>();
  for (const statement of sf.statements) {
    if (
      ts.isImportDeclaration(statement) &&
      ts.isStringLiteral(statement.moduleSpecifier) &&
      statement.moduleSpecifier.text.startsWith('@expo/vector-icons')
    ) {
      const bindings = statement.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) bindings.elements.forEach((e) => iconComponents.add(e.name.text));
      if (statement.importClause?.name) iconComponents.add(statement.importClause.name.text);
    }
  }
  const isIconWrapper = normalised.endsWith(ICON_WRAPPER_PATH);

  const report = (node: ts.Node, rule: RuleId, message: string) => {
    const line = sf.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    const optOut = findOptOut(lines, line);
    if (optOut && (optOut.rule === null || optOut.rule === rule)) {
      if (optOut.reason === '') {
        violations.push({ file: normalised, line, rule: 'ignore-reason', message: 'a11y-ignore needs a reason after the colon' });
      } else {
        optOuts.push({ file: normalised, line, rule, reason: optOut.reason });
      }
      return;
    }
    violations.push({ file: normalised, line, rule, message });
  };

  const check = (node: ts.JsxOpeningLikeElement, element: ts.Node) => {
    const name = tagName(node);
    const { attrs, hasSpread } = readAttributes(node);

    if (TOUCHABLES.has(name)) {
      const role = attrs.get('accessibilityRole');
      if (!role && !hasSpread) report(node, 'touchable-role', `<${name}> needs an accessibilityRole`);
      if (!attrs.has('accessibilityLabel') && !hasSpread && !hasTextDescendant(element)) {
        report(node, 'touchable-label', `<${name}> has no text inside, so it needs an accessibilityLabel`);
      }
      const literalRole = stringValue(role);
      if (
        literalRole &&
        STATEFUL_ROLES.has(literalRole) &&
        !attrs.has('accessibilityState') &&
        !attrs.has('accessibilityValue') &&
        !hasSpread
      ) {
        report(node, 'touchable-state', `role "${literalRole}" needs accessibilityState (selected or checked)`);
      }
      if (!hasSpread && !hasTargetSize(node, styleSheet, consts)) {
        report(node, 'touchable-target', `<${name}> sets no minHeight/minWidth/hitSlop, so its touch target may be under 44×44`);
      }
    }

    if (iconComponents.has(name) && !isIconWrapper) {
      report(node, 'raw-icon', `<${name}> is not hidden from screen readers; use <Icon> from src/components`);
    }

    if (isFalseLiteral(attrs.get('allowFontScaling'))) {
      report(node, 'font-scaling', 'allowFontScaling={false} blocks Dynamic Type');
    }
    const multiplier = numberValue(attrs.get('maxFontSizeMultiplier'));
    if (multiplier !== null && multiplier < 1.2) {
      report(node, 'font-scaling', `maxFontSizeMultiplier={${multiplier}} is too low to respect Dynamic Type (use 1.2 or more)`);
    }

    const viewRole = stringValue(attrs.get('accessibilityRole'));
    const isContainer = viewRole !== null && CONTAINER_ROLES.has(viewRole);
    if (name === 'View' && attrs.has('accessibilityLabel') && !attrs.has('accessible') && !hasSpread && !isContainer) {
      report(node, 'view-label', '<View> with an accessibilityLabel must also be `accessible` or the label is ignored on iOS');
    }

    if (name === 'TextInput' && !attrs.has('accessibilityLabel')) {
      report(node, 'input-label', '<TextInput> needs an accessibilityLabel');
    }

    if (name === 'Image') {
      const decorative = isFalseLiteral(attrs.get('accessible')) || attrs.has('accessibilityElementsHidden');
      if (!attrs.has('accessibilityLabel') && !attrs.has('alt') && !decorative) {
        report(node, 'image-alt', '<Image> needs an accessibilityLabel (or accessible={false} if decorative)');
      }
    }
  };

  const visit = (node: ts.Node) => {
    if (ts.isJsxSelfClosingElement(node)) check(node, node);
    else if (ts.isJsxElement(node)) check(node.openingElement, node);
    ts.forEachChild(node, visit);
  };
  visit(sf);

  return { violations, optOuts };
}
