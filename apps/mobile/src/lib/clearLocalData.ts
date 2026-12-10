/**
 * "Clear all local data" (Profile → Privacy). The list below is the single
 * source for both what is reset and what the confirmation dialog says is
 * removed, so the two cannot disagree. Premium (mock) is deliberately absent.
 */
export interface LocalDataResetStep {
  /** Plain-language item shown in the confirmation. */
  label: string;
  reset: () => void | Promise<void>;
}

export interface ClearResult {
  ok: boolean;
  /** Labels of steps that threw. */
  failed: string[];
}

export const PREMIUM_KEPT_NOTE = 'Your Premium setting stays as it is.';

export function describeRemoval(steps: readonly LocalDataResetStep[]): string {
  const items = steps.map((s) => `• ${s.label}`).join('\n');
  return `This removes from this device:\n${items}\n\n${PREMIUM_KEPT_NOTE}`;
}

/** Runs every step even if one fails, so a single error never leaves data behind unattempted. */
export async function clearLocalData(steps: readonly LocalDataResetStep[]): Promise<ClearResult> {
  const failed: string[] = [];
  for (const step of steps) {
    try {
      await step.reset();
    } catch {
      failed.push(step.label);
    }
  }
  return { ok: failed.length === 0, failed };
}
