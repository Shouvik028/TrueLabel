import {
  ACCURACY_BAND_THRESHOLDS,
  ADDITIVE_PENALTIES,
  FOOD_GRADE_COMPOSITE_WEIGHTS,
  FRESHNESS_STALE_GRACE_DAYS,
  GRADE_THRESHOLDS,
  LABEL_ACCURACY_NUTRIENTS,
  LABEL_ACCURACY_DEFAULT_TOLERANCE,
  LABEL_ACCURACY_HARMFUL_MULTIPLIER,
  METHODOLOGY_VERSION,
  NUTRITION_SUBSCORE_NUTRIENTS,
  PROCESSING_LEVEL_SCORES,
  SAFETY_CAUTION_RATIO,
  SAFETY_UNSAFE_RATIO,
  TEST_FREQUENCY_MONTHS,
} from '@truelabel/core';
import { describe, expect, it } from 'vitest';

import { METHODOLOGY_CONFIG, buildMethodology, formatPercent, type MethodologyConfig } from './methodologyContent';

function rows(methodology = buildMethodology()) {
  return new Map(methodology.sections.flatMap((s) => s.rows).map((r) => [r.key, r]));
}

describe('methodology data source matches the core scoring config', () => {
  it('uses the core methodology version', () => {
    expect(METHODOLOGY_CONFIG.version).toBe(METHODOLOGY_VERSION);
    const m = buildMethodology();
    expect(m.version).toBe(METHODOLOGY_VERSION);
    expect(m.versionNote).toContain(METHODOLOGY_VERSION);
  });

  it('holds the very same config objects as core, not copies', () => {
    expect(METHODOLOGY_CONFIG.composite).toBe(FOOD_GRADE_COMPOSITE_WEIGHTS);
    expect(METHODOLOGY_CONFIG.nutritionNutrients).toBe(NUTRITION_SUBSCORE_NUTRIENTS);
    expect(METHODOLOGY_CONFIG.accuracyNutrients).toBe(LABEL_ACCURACY_NUTRIENTS);
    expect(METHODOLOGY_CONFIG.gradeThresholds).toBe(GRADE_THRESHOLDS);
    expect(METHODOLOGY_CONFIG.bandThresholds).toBe(ACCURACY_BAND_THRESHOLDS);
    expect(METHODOLOGY_CONFIG.additivePenalties).toBe(ADDITIVE_PENALTIES);
    expect(METHODOLOGY_CONFIG.processingScores).toBe(PROCESSING_LEVEL_SCORES);
    expect(METHODOLOGY_CONFIG.testFrequencyMonths).toBe(TEST_FREQUENCY_MONTHS);
  });

  it('shows every composite weight, grade threshold and band threshold from config', () => {
    const r = rows();
    for (const [name, weight] of Object.entries(FOOD_GRADE_COMPOSITE_WEIGHTS)) {
      expect(r.get(`composite-${name}`)?.raw).toBe(weight);
      expect(r.get(`composite-${name}`)?.value).toBe(formatPercent(weight));
    }
    for (const t of GRADE_THRESHOLDS) expect(r.get(`grade-${t.grade}`)?.raw).toBe(t.min);
    for (const t of ACCURACY_BAND_THRESHOLDS) expect(r.get(`band-${t.band}`)?.raw).toBe(t.min);
  });

  it('shows every nutrient weight, additive penalty and processing score from config', () => {
    const r = rows();
    for (const [code, n] of Object.entries(NUTRITION_SUBSCORE_NUTRIENTS)) {
      expect(r.get(`nutrition-${code}`)?.raw).toBe(n.weight);
    }
    for (const [code, n] of Object.entries(LABEL_ACCURACY_NUTRIENTS)) {
      expect(r.get(`accuracy-${code}`)?.raw).toBe(n.weight);
    }
    for (const [level, penalty] of Object.entries(ADDITIVE_PENALTIES)) {
      expect(r.get(`additive-${level}`)?.raw).toBe(penalty);
    }
    for (const [level, score] of Object.entries(PROCESSING_LEVEL_SCORES)) {
      expect(r.get(`processing-${level}`)?.raw).toBe(score);
    }
  });

  it('shows tolerance, multiplier, safety ratios, frequencies and the stale rule from config', () => {
    const r = rows();
    expect(r.get('accuracy-tolerance')?.raw).toBe(LABEL_ACCURACY_DEFAULT_TOLERANCE);
    expect(r.get('accuracy-multiplier')?.raw).toBe(LABEL_ACCURACY_HARMFUL_MULTIPLIER);
    expect(r.get('safety-caution')?.raw).toBe(SAFETY_CAUTION_RATIO);
    expect(r.get('safety-unsafe')?.raw).toBe(SAFETY_UNSAFE_RATIO);
    expect(r.get('stale-grace')?.raw).toBe(FRESHNESS_STALE_GRACE_DAYS);
    for (const m of TEST_FREQUENCY_MONTHS) expect(r.get(`frequency-${m}`)?.raw).toBe(m);
    const freq = buildMethodology().sections.find((s) => s.id === 'test-frequency');
    expect(freq?.paragraphs.join(' ')).toContain(`${FRESHNESS_STALE_GRACE_DAYS} days`);
  });

  it('has every section the screen spec asks for', () => {
    const ids = buildMethodology().sections.map((s) => s.id);
    for (const id of ['how-we-test', 'three-scores', 'food-grade', 'label-accuracy', 'safety', 'test-frequency', 'independence']) {
      expect(ids).toContain(id);
    }
  });
});

describe('methodology output follows the config it is given', () => {
  it('changes displayed numbers when the config changes', () => {
    const changed: MethodologyConfig = {
      ...METHODOLOGY_CONFIG,
      version: 'v9.9-test',
      staleGraceDays: 45,
      accuracyTolerance: 0.2,
      composite: { nutrition: 0.5, contaminant: 0.2, additive: 0.2, processing: 0.1 },
      testFrequencyMonths: [1, 6],
    };
    const m = buildMethodology(changed);
    const r = rows(m);
    expect(m.version).toBe('v9.9-test');
    expect(r.get('stale-grace')?.value).toContain('45');
    expect(r.get('accuracy-tolerance')?.value).toBe('±20%');
    expect(r.get('composite-nutrition')?.value).toBe('50%');
    expect(r.has('frequency-6')).toBe(true);
    expect(r.has('frequency-3')).toBe(false);
    const text = JSON.stringify(m);
    expect(text).not.toContain('30 days');
  });
});
