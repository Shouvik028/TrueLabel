import type {
  ContaminantResultRow,
  LabelVsLabRow,
  ProductDetail,
  ProductSummary,
  ScoreHistoryEntry,
} from '../data/types';
import { LABEL_VS_LAB_ORDER } from './parameters';

/** DESIGN.md §5 row 7 / PRD §6.1: top 3 label-vs-lab rows free, the rest Premium. */
export const FREE_LABEL_VS_LAB_ROWS = 3;
/** PRD §6.1: better-rated alternatives are Free (top 1), Premium (all). */
export const FREE_ALTERNATIVES = 1;

/**
 * A row that stands in for locked data. It carries only a stable key and the
 * parameter code (public: test_parameters is readable by everyone) — never a
 * measured value — so nothing Premium reaches the render tree, or VoiceOver,
 * unless `isPremium` is true.
 */
export interface LockedRow {
  locked: true;
  key: string;
  code: string;
}

export type GatedRow<T> = T | LockedRow;

export function isLockedRow<T extends object>(row: GatedRow<T>): row is LockedRow {
  return 'locked' in row && row.locked === true;
}

function lockedRow(code: string): LockedRow {
  return { locked: true, key: `locked-${code}`, code };
}

/** Rows sorted by descending Label Accuracy weight; unknown codes sort last. */
export function orderLabelVsLab(rows: LabelVsLabRow[]): LabelVsLabRow[] {
  const rank = (code: string) => {
    const i = (LABEL_VS_LAB_ORDER as readonly string[]).indexOf(code);
    return i === -1 ? LABEL_VS_LAB_ORDER.length : i;
  };
  return [...rows].sort((a, b) => rank(a.code) - rank(b.code));
}

export interface GatedLabelVsLab {
  /** Always real values: energy, protein, sugar, then the next-highest-weight nutrients if any are missing. */
  free: LabelVsLabRow[];
  /** Real rows when Premium, otherwise value-free placeholders. Empty when ≤ 3 rows exist (no lock needed). */
  rest: GatedRow<LabelVsLabRow>[];
}

export function gateLabelVsLab(rows: LabelVsLabRow[], isPremium: boolean): GatedLabelVsLab {
  const ordered = orderLabelVsLab(rows);
  const free = ordered.slice(0, FREE_LABEL_VS_LAB_ROWS);
  const rest = ordered.slice(FREE_LABEL_VS_LAB_ROWS);
  return { free, rest: isPremium ? rest : rest.map((r) => lockedRow(r.code)) };
}

/** Contaminant results are Premium; non-Premium callers get name-only placeholders. */
export function gateContaminants(
  rows: ContaminantResultRow[],
  isPremium: boolean,
): GatedRow<ContaminantResultRow>[] {
  return isPremium ? rows : rows.map((r) => lockedRow(r.parameterCode));
}

/** Score history is Premium; `null` means "render the placeholder chart". */
export function gateScoreHistory(
  history: ScoreHistoryEntry[],
  isPremium: boolean,
): ScoreHistoryEntry[] | null {
  return isPremium ? history : null;
}

/**
 * "Better-rated" (PRD §5.2): not Unsafe, and a higher composite than this
 * product — or, when this product is Unsafe, any product that is not.
 * Best first, so the free alternative is the strongest one.
 */
export function betterRated(
  current: Pick<ProductDetail, 'id' | 'safety' | 'gradeComposite'>,
  candidates: ProductSummary[],
): ProductSummary[] {
  return candidates
    .filter(
      (c) =>
        c.id !== current.id &&
        c.safety !== 'unsafe' &&
        (current.safety === 'unsafe' || c.gradeComposite > current.gradeComposite),
    )
    .sort((a, b) => b.gradeComposite - a.gradeComposite || a.name.localeCompare(b.name));
}

export interface GatedAlternatives {
  free: ProductSummary[];
  /** How many more exist behind the lock; no product data is exposed for them. */
  lockedCount: number;
  /** Real products when Premium, otherwise empty. */
  rest: ProductSummary[];
}

export function gateAlternatives(better: ProductSummary[], isPremium: boolean): GatedAlternatives {
  const free = better.slice(0, FREE_ALTERNATIVES);
  const remaining = better.slice(FREE_ALTERNATIVES);
  return {
    free,
    lockedCount: isPremium ? 0 : remaining.length,
    rest: isPremium ? remaining : [],
  };
}
