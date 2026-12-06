import { describe, expect, it } from 'vitest';

import fixture from '../data/mock/fixture.json';
import type { MockFixture } from '../data/types';
import { formatDate, formatNumber } from './format';
import { buildKeyFindings, MAX_KEY_FINDINGS } from './keyFindings';

const PRODUCTS = (fixture as MockFixture).products;

describe('buildKeyFindings', () => {
  it('returns 2–4 findings for every mock product', () => {
    for (const product of PRODUCTS) {
      const findings = buildKeyFindings(product);
      expect(findings.length, product.name).toBeGreaterThanOrEqual(2);
      expect(findings.length, product.name).toBeLessThanOrEqual(MAX_KEY_FINDINGS);
    }
  });

  it('leads with the contaminant fact, batch date and no adjectives for an Unsafe product', () => {
    const unsafe = PRODUCTS.find((p) => p.safety === 'unsafe')!;
    const [first] = buildKeyFindings(unsafe);
    expect(first).toMatch(/^[A-Z][a-z]+ measured above the FSSAI limit in the batch tested on \d{1,2} \w{3} \d{4}\.$/);
    expect(first).toContain(formatDate(unsafe.publishedAt));
  });

  it('states declared vs measured with a direction for out-of-tolerance nutrients', () => {
    const product = PRODUCTS.find((p) => p.premium.labelVsLab.some((r) => r.subScore < 100 && r.deviationPct !== null))!;
    const text = buildKeyFindings(product).join('\n');
    expect(text).toMatch(/declared [\d.,]+ (g|mg|kcal), measured [\d.,]+ (g|mg|kcal) \(\d+% (higher|lower)\)\./);
  });

  it('explains the missing score when label data is insufficient', () => {
    const product = PRODUCTS.find((p) => p.labelAccuracy === null)!;
    expect(buildKeyFindings(product).join(' ')).toContain('no Label Accuracy Score is shown');
  });

  it('never includes a contaminant measurement', () => {
    for (const product of PRODUCTS) {
      const text = buildKeyFindings(product).join(' ');
      for (const c of product.premium.contaminants) {
        expect(text).not.toContain(`${c.value} mg`);
      }
    }
  });
});

describe('format', () => {
  it('formats dates as "12 Aug 2026" regardless of time zone', () => {
    expect(formatDate('2026-08-12')).toBe('12 Aug 2026');
  });

  it('uses Indian digit grouping', () => {
    expect(formatNumber(1234567.8)).toBe('12,34,567.8');
  });
});
