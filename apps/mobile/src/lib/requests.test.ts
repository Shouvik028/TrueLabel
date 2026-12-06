import { describe, expect, it } from 'vitest';

import fixture from '../data/mock/fixture.json';
import { SEED_REQUESTS } from '../data/requests/seedRequests';

import { normalizeBarcode } from './barcode';
import {
  FREE_VOTE_WEIGHT,
  MAX_BRAND_NAME,
  MAX_PRODUCT_NAME,
  PREMIUM_VOTE_WEIGHT,
  buildQueue,
  createRequest,
  findByBarcode,
  findDuplicate,
  formatVotes,
  onlyMine,
  sortRequests,
  toggleVote,
  validateRequestInput,
  voteWeight,
  type RequestRecord,
} from './requests';

const FIXTURE_PRODUCTS: { barcodes: string[] }[] = fixture.products;

const record = (over: Partial<RequestRecord> & { id: string }): RequestRecord => ({
  productName: 'Item',
  brandName: null,
  barcode: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  otherVotes: 0,
  mine: false,
  ...over,
});

const META = { id: 'req-new', now: '2026-12-06T10:00:00.000Z' };
const form = (over: Partial<{ productName: string; brandName: string; barcode: string }> = {}) => ({
  productName: 'Test Item',
  brandName: '',
  barcode: '',
  ...over,
});

describe('vote weighting', () => {
  it('is 2 for Premium and 1 otherwise', () => {
    expect(voteWeight(true)).toBe(PREMIUM_VOTE_WEIGHT);
    expect(voteWeight(false)).toBe(FREE_VOTE_WEIGHT);
    expect(PREMIUM_VOTE_WEIGHT).toBe(2);
    expect(FREE_VOTE_WEIGHT).toBe(1);
  });

  it('adds this device\'s weight to the seed count', () => {
    const seeds = [record({ id: 'a', otherVotes: 10 })];
    expect(buildQueue(seeds, [], {})[0]).toMatchObject({ totalVotes: 10, myVoteWeight: null });
    expect(buildQueue(seeds, [], { a: 1 })[0]).toMatchObject({ totalVotes: 11, myVoteWeight: 1 });
    expect(buildQueue(seeds, [], { a: 2 })[0]).toMatchObject({ totalVotes: 12, myVoteWeight: 2 });
  });

  it('allows one vote per device and toggles it off', () => {
    const once = toggleVote({}, 'a', 2);
    expect(once).toEqual({ a: 2 });
    expect(toggleVote(once, 'a', 1)).toEqual({});
  });

  it('does not mutate the vote map', () => {
    const votes = Object.freeze({ a: 1 });
    expect(() => toggleVote(votes, 'b', 1)).not.toThrow();
    expect(() => toggleVote(votes, 'a', 1)).not.toThrow();
  });

  it('keeps the weight a vote was cast with when the Premium flag changes later', () => {
    const seeds = [record({ id: 'a', otherVotes: 5 })];
    const votes = toggleVote({}, 'a', voteWeight(true));
    expect(buildQueue(seeds, [], votes)[0]!.totalVotes).toBe(7);
  });
});

describe('sorting', () => {
  it('sorts by weighted votes, highest first', () => {
    const seeds = [
      record({ id: 'low', otherVotes: 3 }),
      record({ id: 'high', otherVotes: 30 }),
      record({ id: 'mid', otherVotes: 10 }),
    ];
    expect(buildQueue(seeds, [], {}).map((r) => r.id)).toEqual(['high', 'mid', 'low']);
  });

  it('a Premium vote can move a request above one with more raw votes', () => {
    const seeds = [record({ id: 'a', otherVotes: 10 }), record({ id: 'b', otherVotes: 9 })];
    expect(buildQueue(seeds, [], { b: 2 }).map((r) => r.id)).toEqual(['b', 'a']);
    expect(buildQueue(seeds, [], { b: 1 }).map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('breaks ties by newest first, then id', () => {
    const items = [
      { id: 'b', totalVotes: 5, createdAt: '2026-11-01' },
      { id: 'a', totalVotes: 5, createdAt: '2026-11-01' },
      { id: 'c', totalVotes: 5, createdAt: '2026-12-01' },
    ];
    expect(sortRequests(items).map((r) => r.id)).toEqual(['c', 'a', 'b']);
  });

  it('does not mutate its input', () => {
    const items = [
      { id: 'a', totalVotes: 1, createdAt: '2026-11-01' },
      { id: 'b', totalVotes: 2, createdAt: '2026-11-01' },
    ];
    sortRequests(items);
    expect(items.map((i) => i.id)).toEqual(['a', 'b']);
  });

  it('"My requests" keeps only those created on this device', () => {
    const queue = buildQueue(SEED_REQUESTS, [record({ id: 'mine1', mine: true })], {});
    expect(onlyMine(queue).map((r) => r.id)).toEqual(['mine1']);
  });
});

describe('barcode matching', () => {
  const requests = [record({ id: 'a', barcode: '8902000000016' }), record({ id: 'b', barcode: null })];

  it('finds a request by canonical barcode', () => {
    expect(findByBarcode(requests, '8902000000016')?.id).toBe('a');
  });

  it('matches a UPC-A form of the same code', () => {
    const upc = [record({ id: 'u', barcode: normalizeBarcode('012345678905') })];
    expect(findByBarcode(upc, '012345678905')?.id).toBe('u');
    expect(findByBarcode(upc, '0012345678905')?.id).toBe('u');
  });

  it('ignores spaces and returns null for no match or an invalid code', () => {
    expect(findByBarcode(requests, '890 2000000016')?.id).toBe('a');
    expect(findByBarcode(requests, '8902000000023')).toBeNull();
    expect(findByBarcode(requests, '8902000000010')).toBeNull();
    expect(findByBarcode(requests, '')).toBeNull();
  });
});

describe('de-duplication', () => {
  const existing = [
    record({ id: 'a', productName: 'Oat Bar', brandName: 'Demo Nutrition Co.', barcode: '8902000000016' }),
    record({ id: 'b', productName: 'Plant Powder', brandName: 'Sample Foods Pvt Ltd', barcode: null }),
  ];

  it('treats the same barcode as the same request, whatever the name', () => {
    expect(findDuplicate(existing, { productName: 'Something else', barcode: '8902000000016' })?.id).toBe('a');
  });

  it('with no barcode, matches name and brand ignoring case and spacing', () => {
    expect(
      findDuplicate(existing, { productName: '  plant   POWDER ', brandName: 'sample foods pvt ltd' })?.id,
    ).toBe('b');
  });

  it('does not match a different brand or a request that has a barcode', () => {
    expect(findDuplicate(existing, { productName: 'Plant Powder', brandName: 'Other' })).toBeNull();
    expect(findDuplicate(existing, { productName: 'Oat Bar', brandName: 'Demo Nutrition Co.' })).toBeNull();
  });

  it('creating a duplicate returns the existing request and changes nothing', () => {
    const result = createRequest(existing, {}, form({ productName: 'X', barcode: '8902000000016' }), 1, META);
    expect(result).toEqual({ kind: 'duplicate', request: existing[0] });
  });
});

describe('creating a request casts this device\'s vote', () => {
  it('records a vote at the free weight', () => {
    const result = createRequest([], {}, form(), voteWeight(false), META);
    expect(result.kind).toBe('created');
    if (result.kind !== 'created') return;
    expect(result.votes).toEqual({ 'req-new': 1 });
    const [item] = buildQueue([], [result.request], result.votes);
    expect(item).toMatchObject({ mine: true, otherVotes: 0, myVoteWeight: 1, totalVotes: 1 });
  });

  it('records a vote at the Premium weight', () => {
    const result = createRequest([], {}, form(), voteWeight(true), META);
    if (result.kind !== 'created') throw new Error('expected created');
    expect(buildQueue([], [result.request], result.votes)[0]!.totalVotes).toBe(2);
  });

  it('keeps existing votes and stores the canonical barcode and trimmed text', () => {
    const result = createRequest(
      [],
      { other: 1 },
      form({ productName: '  Oat   Bar ', brandName: ' Demo ', barcode: '012345678905' }),
      1,
      META,
    );
    if (result.kind !== 'created') throw new Error('expected created');
    expect(result.votes).toEqual({ other: 1, 'req-new': 1 });
    expect(result.request).toMatchObject({
      productName: 'Oat Bar',
      brandName: 'Demo',
      barcode: '0012345678905',
      createdAt: META.now,
      mine: true,
    });
  });

  it('can be removed by tapping the vote again', () => {
    const result = createRequest([], {}, form(), 1, META);
    if (result.kind !== 'created') throw new Error('expected created');
    const votes = toggleVote(result.votes, 'req-new', 1);
    expect(buildQueue([], [result.request], votes)[0]!.totalVotes).toBe(0);
  });
});

describe('validation', () => {
  const v = (over: Partial<{ productName: string; brandName: string; barcode: string }>) =>
    validateRequestInput({ productName: 'Name', brandName: '', barcode: '', ...over });

  it('requires a product name, trimmed', () => {
    expect(v({ productName: '' }).valid).toBe(false);
    expect(v({ productName: '    ' }).valid).toBe(false);
    expect(v({ productName: '   Oat Bar ' })).toMatchObject({ valid: true, value: { productName: 'Oat Bar' } });
  });

  it('caps the product name and brand lengths', () => {
    expect(v({ productName: 'a'.repeat(MAX_PRODUCT_NAME) }).valid).toBe(true);
    const long = v({ productName: 'a'.repeat(MAX_PRODUCT_NAME + 1) });
    expect(long.valid).toBe(false);
    expect(long.errors.productName).toBeDefined();
    expect(v({ brandName: 'b'.repeat(MAX_BRAND_NAME) }).valid).toBe(true);
    expect(v({ brandName: 'b'.repeat(MAX_BRAND_NAME + 1) }).errors.brandName).toBeDefined();
  });

  it('treats the brand as optional and stores empty as null', () => {
    expect(v({ brandName: '  ' })).toMatchObject({ valid: true, value: { brandName: null } });
  });

  it('accepts an empty barcode, a valid one, and rejects an invalid one', () => {
    expect(v({ barcode: '' })).toMatchObject({ valid: true, value: { barcode: null } });
    expect(v({ barcode: '8902000000016' })).toMatchObject({ valid: true, value: { barcode: '8902000000016' } });
    const bad = v({ barcode: '8902000000010' });
    expect(bad.valid).toBe(false);
    expect(bad.errors.barcode).toBeDefined();
    expect(v({ barcode: 'abc' }).valid).toBe(false);
    expect(v({ barcode: '12345' }).valid).toBe(false);
  });

  it('reports every error at once and createRequest refuses invalid input', () => {
    const result = v({ productName: '', barcode: '1' });
    expect(Object.keys(result.errors).sort()).toEqual(['barcode', 'productName']);
    expect(createRequest([], {}, form({ productName: '' }), 1, META).kind).toBe('invalid');
  });
});

describe('seed requests', () => {
  it('start with 3–40 votes from other users, none mine, device has not voted', () => {
    for (const seed of SEED_REQUESTS) {
      expect(seed.otherVotes).toBeGreaterThanOrEqual(3);
      expect(seed.otherVotes).toBeLessThanOrEqual(40);
      expect(seed.mine).toBe(false);
    }
    expect(buildQueue(SEED_REQUESTS, [], {}).every((r) => r.myVoteWeight === null)).toBe(true);
  });

  it('have unique ids, valid unique barcodes, and match no catalogue product', () => {
    const ids = SEED_REQUESTS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const barcodes = SEED_REQUESTS.flatMap((s) => (s.barcode ? [s.barcode] : []));
    expect(new Set(barcodes).size).toBe(barcodes.length);
    const catalogue = new Set(FIXTURE_PRODUCTS.flatMap((p) => p.barcodes));
    for (const barcode of barcodes) {
      expect(normalizeBarcode(barcode)).toBe(barcode);
      expect(catalogue.has(barcode)).toBe(false);
    }
  });

  it('formats vote counts', () => {
    expect(formatVotes(1)).toBe('1 vote');
    expect(formatVotes(0)).toBe('0 votes');
    expect(formatVotes(37)).toBe('37 votes');
  });
});
