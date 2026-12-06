/** Indian-locale formatting (DESIGN.md §6). Pure; no React Native imports. */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * "12 Aug 2026" from an ISO date (YYYY-MM-DD). Built by hand rather than with
 * Intl so the month abbreviation is identical on Hermes, Node and every ICU version.
 */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return `${day} ${MONTHS[(month ?? 1) - 1]} ${year}`;
}

/** Indian digit grouping, at most `maxFractionDigits` decimals. */
export function formatNumber(value: number, maxFractionDigits = 1): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: maxFractionDigits }).format(value);
}
