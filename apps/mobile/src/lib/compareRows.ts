import type { AccuracyBand, Grade, NutrientCode, SafetyStatus } from '@truelabel/core';

import type { ProductDetail } from '@/src/data/types';

/** Lab-measured nutrients shown on Compare, in display order. */
export const COMPARE_NUTRIENTS: readonly NutrientCode[] = [
  'energy_kcal',
  'protein_g',
  'sugar_g',
  'sodium_mg',
  'sat_fat_g',
  'fibre_g',
];

export interface CompareColumn {
  id: string;
  brandName: string;
  name: string;
  variant: string | null;
  grade: Grade;
  labelAccuracy: number | null;
  accuracyBand: AccuracyBand;
  safety: SafetyStatus;
  publishedAt: string;
  isStale: boolean;
  /** Lab-measured value per 100 g, or null when the batch has none for that nutrient. */
  nutrients: Record<string, number | null>;
  additiveCount: number;
}

export function buildCompareColumn(product: ProductDetail): CompareColumn {
  const nutrients: Record<string, number | null> = {};
  for (const code of COMPARE_NUTRIENTS) {
    nutrients[code] = product.premium.labelVsLab.find((row) => row.code === code)?.lab ?? null;
  }
  return {
    id: product.id,
    brandName: product.brandName,
    name: product.name,
    variant: product.variant,
    grade: product.grade,
    labelAccuracy: product.labelAccuracy,
    accuracyBand: product.accuracyBand,
    safety: product.safety,
    publishedAt: product.publishedAt,
    isStale: product.isStale,
    nutrients,
    additiveCount: product.additives.length,
  };
}
