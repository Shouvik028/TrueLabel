import {
  ACCURACY_BAND_THRESHOLDS,
  ACCURACY_BAND_WORDS,
  ADDITIVE_PENALTIES,
  DEFAULT_TEST_FREQUENCY_MONTHS,
  FOOD_GRADE_COMPOSITE_WEIGHTS,
  FRESHNESS_STALE_GRACE_DAYS,
  GRADE_THRESHOLDS,
  GRADE_WORDS,
  LABEL_ACCURACY_DEFAULT_TOLERANCE,
  LABEL_ACCURACY_HARMFUL_MULTIPLIER,
  LABEL_ACCURACY_MIN_NUTRIENTS,
  LABEL_ACCURACY_NUTRIENTS,
  METHODOLOGY_VERSION,
  NUTRITION_SUBSCORE_NUTRIENTS,
  PROCESSING_LEVEL_SCORES,
  SAFETY_CAUTION_RATIO,
  SAFETY_UNSAFE_RATIO,
  TEST_FREQUENCY_MONTHS,
  type NutrientCode,
} from '@truelabel/core';

import { NUTRIENT_INFO } from './parameters';

/**
 * Everything the Methodology screen shows is built from the scoring config in
 * `packages/core`. Nothing numeric is typed in the screen, so the page cannot
 * drift from the engine. The builder takes the config as an argument (default:
 * the real one) so tests can prove the output follows it.
 */
export interface MethodologyConfig {
  version: string;
  composite: typeof FOOD_GRADE_COMPOSITE_WEIGHTS;
  nutritionNutrients: typeof NUTRITION_SUBSCORE_NUTRIENTS;
  gradeThresholds: typeof GRADE_THRESHOLDS;
  additivePenalties: typeof ADDITIVE_PENALTIES;
  processingScores: typeof PROCESSING_LEVEL_SCORES;
  accuracyNutrients: typeof LABEL_ACCURACY_NUTRIENTS;
  accuracyTolerance: number;
  accuracyMultiplier: number;
  accuracyMinNutrients: number;
  bandThresholds: typeof ACCURACY_BAND_THRESHOLDS;
  safetyCautionRatio: number;
  safetyUnsafeRatio: number;
  testFrequencyMonths: readonly number[];
  defaultTestFrequencyMonths: number;
  staleGraceDays: number;
}

export const METHODOLOGY_CONFIG: MethodologyConfig = {
  version: METHODOLOGY_VERSION,
  composite: FOOD_GRADE_COMPOSITE_WEIGHTS,
  nutritionNutrients: NUTRITION_SUBSCORE_NUTRIENTS,
  gradeThresholds: GRADE_THRESHOLDS,
  additivePenalties: ADDITIVE_PENALTIES,
  processingScores: PROCESSING_LEVEL_SCORES,
  accuracyNutrients: LABEL_ACCURACY_NUTRIENTS,
  accuracyTolerance: LABEL_ACCURACY_DEFAULT_TOLERANCE,
  accuracyMultiplier: LABEL_ACCURACY_HARMFUL_MULTIPLIER,
  accuracyMinNutrients: LABEL_ACCURACY_MIN_NUTRIENTS,
  bandThresholds: ACCURACY_BAND_THRESHOLDS,
  safetyCautionRatio: SAFETY_CAUTION_RATIO,
  safetyUnsafeRatio: SAFETY_UNSAFE_RATIO,
  testFrequencyMonths: TEST_FREQUENCY_MONTHS,
  defaultTestFrequencyMonths: DEFAULT_TEST_FREQUENCY_MONTHS,
  staleGraceDays: FRESHNESS_STALE_GRACE_DAYS,
};

export interface MethodologyRow {
  key: string;
  label: string;
  /** Text shown on screen, derived from `raw`. */
  value: string;
  /** The config value the text came from. */
  raw: number | string;
}

export interface MethodologySection {
  id: string;
  title: string;
  paragraphs: string[];
  rows: MethodologyRow[];
}

export interface Methodology {
  version: string;
  /** Shown at the top: the numbers are draft until a nutritionist signs them off. */
  versionNote: string;
  sections: MethodologySection[];
}

/** 0.45 → "45%", 0.075 → "7.5%". */
export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 1000) / 10}%`;
}

function monthsText(months: number): string {
  return months === 1 ? '1 month' : `${months} months`;
}

function joinWords(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;
}

const NUTRIENT_CODES = Object.keys(NUTRIENT_INFO) as NutrientCode[];

function nutrientName(code: string): string {
  return NUTRIENT_INFO[code as NutrientCode]?.name ?? code;
}

export function buildMethodology(config: MethodologyConfig = METHODOLOGY_CONFIG): Methodology {
  const gradeRows: MethodologyRow[] = config.gradeThresholds.map((t, index) => {
    const word = GRADE_WORDS[t.grade];
    const previous = config.gradeThresholds[index - 1];
    const value =
      previous === undefined ? `${t.min} and above` : `${t.min} to under ${previous.min}`;
    return { key: `grade-${t.grade}`, label: `${t.grade} · ${word}`, value, raw: t.min };
  });

  const bandRows: MethodologyRow[] = config.bandThresholds.map((t, index) => {
    const previous = config.bandThresholds[index - 1];
    const value =
      previous === undefined ? `${t.min} and above` : `${t.min} to under ${previous.min}`;
    return { key: `band-${t.band}`, label: ACCURACY_BAND_WORDS[t.band], value, raw: t.min };
  });

  const compositeRows: MethodologyRow[] = [
    { key: 'composite-nutrition', label: 'Nutrition', raw: config.composite.nutrition },
    { key: 'composite-contaminant', label: 'Contaminants', raw: config.composite.contaminant },
    { key: 'composite-additive', label: 'Additives', raw: config.composite.additive },
    { key: 'composite-processing', label: 'Processing level', raw: config.composite.processing },
  ].map((row) => ({ ...row, value: formatPercent(row.raw) }));

  const nutritionRows: MethodologyRow[] = Object.entries(config.nutritionNutrients).map(
    ([code, n]) => ({
      key: `nutrition-${code}`,
      label: `${nutrientName(code)} (${n.type === 'negative' ? 'lower is better' : 'higher is better'})`,
      value: formatPercent(n.weight),
      raw: n.weight,
    }),
  );

  const additiveRows: MethodologyRow[] = (['low', 'moderate', 'high'] as const).map((level) => ({
    key: `additive-${level}`,
    label: `Each ${level}-concern additive`,
    value: `−${config.additivePenalties[level]} points`,
    raw: config.additivePenalties[level],
  }));

  const processingRows: MethodologyRow[] = (
    Object.entries(config.processingScores) as [string, number][]
  ).map(([level, score]) => ({
    key: `processing-${level}`,
    label: `Processing level ${level}`,
    value: `${score} points`,
    raw: score,
  }));

  const accuracyRows: MethodologyRow[] = NUTRIENT_CODES.filter(
    (code) => config.accuracyNutrients[code] !== undefined,
  )
    .map((code) => ({ code, n: config.accuracyNutrients[code] }))
    .sort((a, b) => b.n.weight - a.n.weight)
    .map(({ code, n }) => ({
      key: `accuracy-${code}`,
      label: `${nutrientName(code)} (${n.harmfulDirection === 'over' ? 'harmful if higher than label' : 'harmful if lower than label'})`,
      value: formatPercent(n.weight),
      raw: n.weight,
    }));

  const tolerance = formatPercent(config.accuracyTolerance);
  const frequencyList = joinWords(config.testFrequencyMonths.map(monthsText));

  return {
    version: config.version,
    versionNote: `Methodology ${config.version}. Weights and thresholds are draft values until a food scientist signs them off.`,
    sections: [
      {
        id: 'how-we-test',
        title: 'How we test',
        paragraphs: [
          'We buy products from ordinary retail shelves and send them to accredited laboratories. The lab measures nutrients, contaminants and allergens in the sample.',
          'Lab results are entered by one person and checked by a different person before anything is published. The person who entered the results cannot approve them.',
          'Every score is tied to the batch tested and the date it was tested, and older results are kept. We describe the batch we tested, not the brand as a whole.',
        ],
        rows: [],
      },
      {
        id: 'three-scores',
        title: 'The three scores',
        paragraphs: [
          'Food Grade (A to F) shows how good a product is for you, based on measured lab values. Label Accuracy (0 to 100) shows how closely the printed label matches the lab results. Safety status (Safe, Caution or Unsafe) compares measured contaminants with FSSAI limits.',
          'Label Accuracy does not change Food Grade. Both are shown side by side: one answers "is it good", the other "is it honest".',
        ],
        rows: [],
      },
      {
        id: 'food-grade',
        title: 'Food Grade',
        paragraphs: [
          'Food Grade combines four parts, using measured values. Nutrition is compared with benchmarks for the product’s category.',
          'If the safety status is Unsafe, the grade is F regardless of the other parts.',
        ],
        rows: [
          ...compositeRows,
          ...gradeRows.map((r) => ({ ...r, label: `Grade ${r.label}`, value: `Score ${r.value}` })),
        ],
      },
      {
        id: 'food-grade-nutrition',
        title: 'Nutrition weights',
        paragraphs: ['Within the nutrition part, each nutrient counts as follows.'],
        rows: nutritionRows,
      },
      {
        id: 'food-grade-additives',
        title: 'Additives and processing',
        paragraphs: [
          'The additive part starts at 100 and loses points for each additive on the label, by concern level. The processing part depends on how processed the food is, from level 1 (minimally processed) to level 4 (ultra-processed).',
        ],
        rows: [...additiveRows, ...processingRows],
      },
      {
        id: 'label-accuracy',
        title: 'Label Accuracy',
        paragraphs: [
          `Each nutrient is compared with its printed value. A difference of up to ${tolerance} either way counts as accurate. Beyond that the score falls, reaching zero at three times the tolerance.`,
          `When the label misleads in the harmful direction, the difference counts ${config.accuracyMultiplier} times. At least ${config.accuracyMinNutrients} nutrients must be measured, otherwise we show "Not enough data".`,
          'Each nutrient carries a weight in the score:',
        ],
        rows: [
          ...accuracyRows,
          {
            key: 'accuracy-tolerance',
            label: 'Tolerance',
            value: `±${tolerance}`,
            raw: config.accuracyTolerance,
          },
          {
            key: 'accuracy-multiplier',
            label: 'Harmful-direction multiplier',
            value: `${config.accuracyMultiplier}×`,
            raw: config.accuracyMultiplier,
          },
          ...bandRows.map((r) => ({ ...r, label: `Band ${r.label}`, value: `Score ${r.value}` })),
        ],
      },
      {
        id: 'safety',
        title: 'Safety status',
        paragraphs: [
          `Each contaminant with an FSSAI limit is measured against that limit. Unsafe means a result above ${formatPercent(config.safetyUnsafeRatio)} of the limit. Caution means a result above ${formatPercent(config.safetyCautionRatio)} of the limit, or an allergen detected that the label does not declare. Safe means neither.`,
        ],
        rows: [
          {
            key: 'safety-caution',
            label: 'Caution above',
            value: `${formatPercent(config.safetyCautionRatio)} of the limit`,
            raw: config.safetyCautionRatio,
          },
          {
            key: 'safety-unsafe',
            label: 'Unsafe above',
            value: `${formatPercent(config.safetyUnsafeRatio)} of the limit`,
            raw: config.safetyUnsafeRatio,
          },
        ],
      },
      {
        id: 'test-frequency',
        title: 'Test frequency and stale results',
        paragraphs: [
          `Each product is retested every ${frequencyList}, depending on the product. The usual interval is ${monthsText(config.defaultTestFrequencyMonths)}.`,
          `If a retest is more than ${config.staleGraceDays} days overdue, the product is marked Stale. It keeps its last score and shows when it was tested.`,
        ],
        rows: [
          ...config.testFrequencyMonths.map((m) => ({
            key: `frequency-${m}`,
            label: `Retest every ${monthsText(m)}`,
            value: m === config.defaultTestFrequencyMonths ? 'Usual interval' : 'Per product',
            raw: m,
          })),
          {
            key: 'stale-grace',
            label: 'Stale after',
            value: `${config.staleGraceDays} days overdue`,
            raw: config.staleGraceDays,
          },
        ],
      },
      {
        id: 'independence',
        title: 'Independence policy',
        paragraphs: [
          'Brands cannot pay for a score, a test or a better placement. Revenue never comes from brands in a way that could influence a result.',
          'We buy our own samples, use accredited labs, publish how we score, and keep an audit trail of who entered, reviewed and approved each result.',
          'Lab partners will be named here once they are confirmed.',
        ],
        rows: [],
      },
    ],
  };
}
