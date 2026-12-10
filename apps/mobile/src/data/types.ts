import type {
  AccuracyBand,
  ConcernLevel,
  Grade,
  NutrientCode,
  SafetyStatus,
  VegMark,
} from '@truelabel/core';

/**
 * Mirrors ARCHITECTURE.md §5 `product_public` view — one row per active
 * product with its latest non-superseded published score. Readable by
 * guests; this is what search/list/alternatives return.
 */
export interface ProductPublicRow {
  id: string;
  brandId: string;
  brandName: string;
  categoryId: string;
  categorySlug: string;
  name: string;
  variant: string | null;
  packSize: string | null;
  imageUrls: string[];
  grade: Grade;
  gradeComposite: number;
  labelAccuracy: number | null;
  accuracyBand: AccuracyBand;
  safety: SafetyStatus;
  publishedAt: string;
  nextTestDue: string;
  isStale: boolean;
}

export type ProductSummary = ProductPublicRow;

export interface LabelVsLabRow {
  code: NutrientCode;
  label: number;
  lab: number;
  deviationPct: number | null;
  direction: 'over' | 'under' | 'none';
  harmful: boolean;
  subScore: number;
}

export interface ContaminantResultRow {
  parameterCode: string;
  value: number;
  belowDetection: boolean;
  limit: number | null;
  ratio: number | null;
}

export interface ScoreHistoryEntry {
  batchId: string;
  cycleNumber: number;
  publishedAt: string;
  grade: Grade;
  gradeComposite: number;
  labelAccuracy: number | null;
  accuracyBand: AccuracyBand;
  safety: SafetyStatus;
}

/**
 * Mirrors ARCHITECTURE.md §5 `product_premium_detail` view — label-vs-lab
 * values, contaminant results, lab report path and score history.
 * Premium-gated in Phase 3; the mock repository returns it unconditionally
 * since premium gating isn't wired up yet (Phase 2).
 */
export interface ProductPremiumDetail {
  labelVsLab: LabelVsLabRow[];
  contaminants: ContaminantResultRow[];
  labReportPath: string | null;
  scoreHistory: ScoreHistoryEntry[];
}

export interface LabelVersionSummary {
  servingSizeG: number | null;
  ingredientsText: string | null;
  allergens: string[];
  claims: string[];
  fssaiLicenseNo: string | null;
  vegMark: VegMark;
  processingLevel: 1 | 2 | 3 | 4;
  capturedAt: string;
}

/** Mirrors `additives` joined through `label_version_additives` (public). */
export interface AdditiveDetail {
  id: string;
  name: string;
  eNumber: string;
  concern: ConcernLevel;
  rationale: string;
}

/**
 * Why the safety status is Caution or Unsafe (SCORING.md §2). Public: it names
 * the parameter but carries no measured value, so contaminant numbers stay Premium.
 */
export type SafetyTriggerRow =
  | { kind: 'contaminant'; parameterCode: string; level: 'caution' | 'unsafe' }
  | { kind: 'allergen'; allergenCode: string; level: 'caution' };

/** Lab and batch behind the published score (public: attribution, never generalised). */
export interface TestInfo {
  batchId: string;
  cycleNumber: number;
  labName: string;
  labAccreditation: string;
  lotNumber: string;
  purchaseStore: string;
  purchaseDate: string;
  expiryDate: string;
  methodologyVersion: string;
}

export interface ProductDetail extends ProductPublicRow {
  barcodes: string[];
  labelVersion: LabelVersionSummary;
  additives: AdditiveDetail[];
  safetyTriggers: SafetyTriggerRow[];
  testInfo: TestInfo;
  premium: ProductPremiumDetail;
}

export interface ProductFilters {
  categoryId?: string;
  grade?: Grade;
  safety?: SafetyStatus;
  accuracyBand?: AccuracyBand;
}

export type SortKey = 'grade' | 'accuracy' | 'recentlyTested';

/** ARCHITECTURE.md §4 — screens call hooks, hooks call the active repository. */
export interface ProductRepository {
  search(query: string, filters?: ProductFilters, sort?: SortKey): Promise<ProductSummary[]>;
  getById(id: string): Promise<ProductDetail | null>;
  getByBarcode(barcode: string): Promise<ProductSummary | null>;
  listByCategory(categoryId: string, sort?: SortKey): Promise<ProductSummary[]>;
  getScoreHistory(productId: string): Promise<ScoreHistoryEntry[]>;
  getAlternatives(productId: string, limit: number): Promise<ProductSummary[]>;
}

export interface MockFixture {
  methodologyVersion: string;
  generatedAsOf: string;
  /** SHA-256 prefix of the fixture content, written by the generator. Feeds the offline-cache buster. */
  contentHash: string;
  products: ProductDetail[];
}
