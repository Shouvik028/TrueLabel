import { ACCURACY_BAND_WORDS, GRADE_WORDS, SAFETY_WORDS } from '@truelabel/core';

import type { ProductDetail } from '../data/types';
import { formatDate } from './format';

/**
 * Plain-text share. Attributed to a batch and date and never generalised to
 * the brand (DESIGN.md §6). No app link yet: there is no public URL until launch.
 */
export function buildShareMessage(product: ProductDetail): string {
  const name = [product.brandName, product.name, product.variant].filter(Boolean).join(' · ');
  const accuracy =
    product.labelAccuracy === null
      ? 'Label Accuracy: not enough data'
      : `Label Accuracy ${Math.round(product.labelAccuracy)} (${ACCURACY_BAND_WORDS[product.accuracyBand]})`;
  const { testInfo } = product;
  return [
    name,
    `Food Grade ${product.grade} (${GRADE_WORDS[product.grade]}) · ${accuracy} · Safety: ${SAFETY_WORDS[product.safety]}`,
    `Batch ${testInfo.lotNumber}, tested on ${formatDate(product.publishedAt)} by ${testInfo.labName}.`,
    'Lab-tested scores from TrueLabel.',
  ].join('\n');
}
