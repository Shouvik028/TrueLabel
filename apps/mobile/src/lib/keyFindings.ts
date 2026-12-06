import type { LabelVsLabRow, ProductDetail } from '../data/types';
import { formatDate, formatNumber } from './format';
import { allergenName, contaminantName, NUTRIENT_INFO } from './parameters';

export const MAX_KEY_FINDINGS = 4;
const MAX_NUTRIENT_FINDINGS = 2;

function nutrientFinding(row: LabelVsLabRow): string {
  const { name, unit } = NUTRIENT_INFO[row.code];
  const declared = `declared ${formatNumber(row.label)} ${unit}`;
  const measured = `measured ${formatNumber(row.lab)} ${unit}`;
  if (row.deviationPct === null || row.direction === 'none') {
    return `${name}: ${declared}, ${measured}.`;
  }
  const word = row.direction === 'over' ? 'higher' : 'lower';
  return `${name}: ${declared}, ${measured} (${Math.round(row.deviationPct)}% ${word}).`;
}

export interface SafetyStatement {
  level: 'caution' | 'unsafe';
  text: string;
}

/**
 * DESIGN.md §6: facts, batch and date, no adjectives, never "this brand is
 * unsafe". Shared by the Unsafe banner and the key findings.
 */
export function safetyStatements(product: ProductDetail): SafetyStatement[] {
  const tested = formatDate(product.publishedAt);
  return product.safetyTriggers.map((trigger) => {
    if (trigger.kind === 'allergen') {
      return {
        level: trigger.level,
        text: `${allergenName(trigger.allergenCode)} detected in the batch tested on ${tested}; not declared on the label.`,
      };
    }
    const limit = trigger.level === 'unsafe' ? 'above the FSSAI limit' : 'above 50% of the FSSAI limit';
    return {
      level: trigger.level,
      text: `${contaminantName(trigger.parameterCode)} measured ${limit} in the batch tested on ${tested}.`,
    };
  });
}

/**
 * DESIGN.md §3 `KeyFindings`: 2–4 plain, factual bullets built from the
 * breakdown (copy rules: DESIGN.md §6). Free tier, so any nutrient may appear;
 * contaminant values never do.
 */
export function buildKeyFindings(product: ProductDetail): string[] {
  const findings: string[] = [];

  findings.push(...safetyStatements(product).map((s) => s.text));

  const rows = product.premium.labelVsLab;
  if (product.labelAccuracy === null) {
    findings.push('Fewer than 3 nutrients could be compared with the label, so no Label Accuracy Score is shown.');
  } else {
    const outside = rows
      .filter((r) => r.subScore < 100)
      .sort((a, b) => a.subScore - b.subScore)
      .slice(0, MAX_NUTRIENT_FINDINGS);
    if (outside.length === 0) {
      findings.push(`All ${rows.length} measured nutrients are within the ±10% tolerance of the declared values.`);
    } else {
      findings.push(...outside.map(nutrientFinding));
    }
  }

  const concerning = product.additives.filter((a) => a.concern !== 'low').length;
  if (product.additives.length === 0) {
    findings.push('No additives are declared on the label.');
  } else {
    const noun = product.additives.length === 1 ? 'additive' : 'additives';
    findings.push(`${product.additives.length} ${noun} declared; ${concerning} at moderate or high concern.`);
  }

  return findings.slice(0, MAX_KEY_FINDINGS);
}
