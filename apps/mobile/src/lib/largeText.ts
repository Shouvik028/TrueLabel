/** Text scale at or above which side-by-side layouts stack (roughly the third accessibility size). */
export const LARGE_TEXT_SCALE = 1.5;

/** True when `fontScale` (the system Dynamic Type multiplier) is large enough to stack layouts. */
export function isLargeText(fontScale: number): boolean {
  return fontScale >= LARGE_TEXT_SCALE;
}
