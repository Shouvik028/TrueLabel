/** GTIN lengths the scanner accepts: EAN-8, UPC-A and EAN-13 (PRD §6.1). */
const VALID_LENGTHS = [8, 12, 13] as const;

/** GTIN mod-10 check digit for a payload (all digits except the check digit). */
export function gtinCheckDigit(payload: string): number {
  let sum = 0;
  for (let i = 0; i < payload.length; i++) {
    const digit = Number(payload[payload.length - 1 - i]);
    sum += digit * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * Canonical barcode for lookups: EAN-13 for 12/13-digit codes (UPC-A gets a
 * leading 0), EAN-8 unchanged. Returns null for anything that isn't a valid
 * GTIN: non-digits, wrong length or a bad check digit.
 */
export function normalizeBarcode(raw: string): string | null {
  const code = raw.replace(/\s+/g, '');
  if (!/^\d+$/.test(code)) return null;
  if (!(VALID_LENGTHS as readonly number[]).includes(code.length)) return null;
  if (gtinCheckDigit(code.slice(0, -1)) !== Number(code[code.length - 1])) return null;
  return code.length === 12 ? `0${code}` : code;
}

export type ScanResolution<T> =
  | { kind: 'match'; barcode: string; product: T }
  | { kind: 'no-match'; barcode: string }
  | { kind: 'invalid' };

/** Normalise a raw read, then look it up. Invalid reads never reach the lookup. */
export async function resolveScan<T>(
  raw: string,
  lookup: (barcode: string) => Promise<T | null>,
): Promise<ScanResolution<T>> {
  const barcode = normalizeBarcode(raw);
  if (barcode === null) return { kind: 'invalid' };
  const product = await lookup(barcode);
  return product ? { kind: 'match', barcode, product } : { kind: 'no-match', barcode };
}

export interface InvalidStreak {
  startedAt: number;
  lastAt: number;
}

export const HOLD_STEADY_AFTER_MS = 3000;
/** A gap longer than this between invalid reads starts a new streak. */
export const INVALID_STREAK_GAP_MS = 1500;

/**
 * Tracks consecutive invalid reads. Show the "Hold steady" hint once invalid
 * reads have continued for HOLD_STEADY_AFTER_MS.
 */
export function updateInvalidStreak(
  previous: InvalidStreak | null,
  now: number,
): { streak: InvalidStreak; showHint: boolean } {
  const continues = previous !== null && now - previous.lastAt <= INVALID_STREAK_GAP_MS;
  const streak: InvalidStreak = continues
    ? { startedAt: previous.startedAt, lastAt: now }
    : { startedAt: now, lastAt: now };
  return { streak, showHint: now - streak.startedAt >= HOLD_STEADY_AFTER_MS };
}
