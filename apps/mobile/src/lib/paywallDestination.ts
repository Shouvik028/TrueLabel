/**
 * Where the paywall goes after a successful purchase or restore. The value
 * arrives as a route param, so only known in-app destinations are accepted.
 * No destination means "close the paywall and return to where the user was".
 */

export const COMPARE_PATH = '/compare';

const ALLOWED = [/^\/compare$/, /^\/product\/[A-Za-z0-9_-]+$/];

export function parsePaywallDestination(value: unknown): string | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (typeof candidate !== 'string') return null;
  return ALLOWED.some((pattern) => pattern.test(candidate)) ? candidate : null;
}
