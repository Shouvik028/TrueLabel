import type {
  MockFixture,
  ProductDetail,
  ProductFilters,
  ProductRepository,
  ProductSummary,
  ScoreHistoryEntry,
  SortKey,
} from '../types';
import fixture from './fixture.json';
import { matchesFilters, matchesQuery, sortProducts } from './productQuery';

const FIXTURE = fixture as MockFixture;

function toSummary(product: ProductDetail): ProductSummary {
  const { barcodes: _barcodes, labelVersion: _labelVersion, premium: _premium, ...summary } = product;
  return summary;
}

/**
 * Reads apps/mobile/src/data/mock/fixture.json, generated from
 * scripts/mock-data/source by `npm run generate:mock-data` — the mobile app
 * never scores products itself (CLAUDE.md hard constraint #4).
 */
export class MockProductRepository implements ProductRepository {
  async search(query: string, filters?: ProductFilters, sort?: SortKey): Promise<ProductSummary[]> {
    const matches = FIXTURE.products
      .filter((product) => matchesFilters(product, filters) && matchesQuery(product, query))
      .map(toSummary);
    return sortProducts(matches, sort);
  }

  async getById(id: string): Promise<ProductDetail | null> {
    return FIXTURE.products.find((product) => product.id === id) ?? null;
  }

  async getByBarcode(barcode: string): Promise<ProductSummary | null> {
    const product = FIXTURE.products.find((p) => p.barcodes.includes(barcode));
    return product ? toSummary(product) : null;
  }

  async listByCategory(categoryId: string, sort?: SortKey): Promise<ProductSummary[]> {
    const matches = FIXTURE.products.filter((p) => p.categoryId === categoryId).map(toSummary);
    return sortProducts(matches, sort);
  }

  async getScoreHistory(productId: string): Promise<ScoreHistoryEntry[]> {
    const product = FIXTURE.products.find((p) => p.id === productId);
    return product?.premium.scoreHistory ?? [];
  }

  async getAlternatives(productId: string, limit: number): Promise<ProductSummary[]> {
    const product = FIXTURE.products.find((p) => p.id === productId);
    if (!product) return [];
    const alternatives = FIXTURE.products
      .filter((p) => p.id !== productId && p.categoryId === product.categoryId)
      .map(toSummary);
    return sortProducts(alternatives, 'grade').slice(0, limit);
  }
}

export const ALL_MOCK_PRODUCTS: ProductSummary[] = FIXTURE.products.map(toSummary);
