import type { NutrientCode } from '@truelabel/core';

export const NUTRIENT_INFO: Record<NutrientCode, { name: string; unit: string }> = {
  energy_kcal: { name: 'Energy', unit: 'kcal' },
  protein_g: { name: 'Protein', unit: 'g' },
  carbohydrate_g: { name: 'Carbohydrate', unit: 'g' },
  sugar_g: { name: 'Sugars', unit: 'g' },
  total_fat_g: { name: 'Total fat', unit: 'g' },
  sat_fat_g: { name: 'Saturated fat', unit: 'g' },
  fibre_g: { name: 'Fibre', unit: 'g' },
  sodium_mg: { name: 'Sodium', unit: 'mg' },
};

/**
 * Display order for label-vs-lab rows: descending Label Accuracy weight
 * (SCORING.md §3.1). The first three — energy, protein, sugar — are the free rows.
 */
export const LABEL_VS_LAB_ORDER: readonly NutrientCode[] = [
  'energy_kcal',
  'protein_g',
  'sugar_g',
  'sodium_mg',
  'total_fat_g',
  'sat_fat_g',
  'carbohydrate_g',
  'fibre_g',
];

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "lead_mg_kg" → "Lead". Open-ended contaminant codes (SCORING.md §1) have no fixed table. */
export function contaminantName(code: string): string {
  return capitalise(code.replace(/_(mg|ug)_kg$/, '').replace(/_/g, ' '));
}

export function contaminantUnit(code: string): string {
  if (code.endsWith('_ug_kg')) return 'µg/kg';
  if (code.endsWith('_mg_kg')) return 'mg/kg';
  return '';
}

export function allergenName(code: string): string {
  return capitalise(code.replace(/^allergen_/, '').replace(/_/g, ' '));
}

export function nutrientName(code: string): string {
  return code in NUTRIENT_INFO ? NUTRIENT_INFO[code as NutrientCode].name : capitalise(code.replace(/_/g, ' '));
}
