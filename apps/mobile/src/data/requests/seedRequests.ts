import type { RequestRecord } from '@/src/lib/requests';

/**
 * Fictional starting queue so the screen isn't empty (CLAUDE.md constraint 7:
 * no real brands). `otherVotes` stands in for votes from other users; this
 * device has not voted on any of them. Barcodes are valid EAN-13 values that
 * match no catalogue product. Phase 3 replaces this with `test_requests` rows.
 */
export const SEED_REQUESTS: readonly RequestRecord[] = [
  {
    id: 'seed-r01',
    productName: 'Oats & Honey Granola',
    brandName: 'Sample Foods Pvt Ltd',
    barcode: '8902000000016',
    createdAt: '2026-11-02T09:30:00.000Z',
    otherVotes: 38,
    mine: false,
  },
  {
    id: 'seed-r02',
    productName: 'Crunchy Peanut Butter',
    brandName: 'Demo Nutrition Co.',
    barcode: '8902000000023',
    createdAt: '2026-11-09T14:10:00.000Z',
    otherVotes: 27,
    mine: false,
  },
  {
    id: 'seed-r03',
    productName: 'Masala Instant Noodles',
    brandName: 'Placeholder Snacks Ltd',
    barcode: '8902000000030',
    createdAt: '2026-11-14T18:45:00.000Z',
    otherVotes: 19,
    mine: false,
  },
  {
    id: 'seed-r04',
    productName: 'Mixed Fruit Jam',
    brandName: 'Example Pantry Co.',
    barcode: '8902000000047',
    createdAt: '2026-11-20T11:00:00.000Z',
    otherVotes: 11,
    mine: false,
  },
  {
    id: 'seed-r05',
    productName: 'Chocolate Hazelnut Spread',
    brandName: 'Demo Nutrition Co.',
    barcode: '8902000000054',
    createdAt: '2026-11-25T08:20:00.000Z',
    otherVotes: 6,
    mine: false,
  },
  {
    id: 'seed-r06',
    productName: 'Plant Protein Powder, Vanilla',
    brandName: 'Sample Foods Pvt Ltd',
    barcode: null,
    createdAt: '2026-12-01T16:05:00.000Z',
    otherVotes: 3,
    mine: false,
  },
];
