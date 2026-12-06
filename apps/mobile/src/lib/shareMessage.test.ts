import { describe, expect, it } from 'vitest';

import fixture from '../data/mock/fixture.json';
import type { MockFixture } from '../data/types';
import { buildShareMessage } from './shareMessage';

const PRODUCTS = (fixture as MockFixture).products;

describe('buildShareMessage', () => {
  it('names the batch, date and lab, and carries all three verdicts', () => {
    const product = PRODUCTS[0]!;
    const message = buildShareMessage(product);
    expect(message).toContain(product.name);
    expect(message).toContain(`Food Grade ${product.grade}`);
    expect(message).toContain(`Batch ${product.testInfo.lotNumber}`);
    expect(message).toContain('tested on');
    expect(message).toContain(product.testInfo.labName);
  });

  it('says "not enough data" when there is no Label Accuracy Score', () => {
    const product = PRODUCTS.find((p) => p.labelAccuracy === null)!;
    expect(buildShareMessage(product)).toContain('Label Accuracy: not enough data');
  });
});
