import { normalizeBarcode } from './barcode';

/**
 * Test request queue logic (PRD §5.3, DESIGN §5 rows 6 and 10). Pure: no
 * React Native, no storage. Phase 3 replaces the local store with Supabase
 * (`test_requests`, `test_request_votes`) and keeps these rules.
 */

export const MAX_PRODUCT_NAME = 80;
export const MAX_BRAND_NAME = 60;
export const FREE_VOTE_WEIGHT = 1;
export const PREMIUM_VOTE_WEIGHT = 2;

/** A request as stored: seeded requests carry votes from other users, created ones start at 0. */
export interface RequestRecord {
  id: string;
  productName: string;
  brandName: string | null;
  /** Canonical EAN-13 / EAN-8, or null when requested from a text search. */
  barcode: string | null;
  createdAt: string;
  /** Weighted votes from other users (never includes this device). */
  otherVotes: number;
  /** Created on this device. */
  mine: boolean;
}

/** Weight this device cast on each request id. Presence of a key means "voted". */
export type VoteMap = Readonly<Record<string, number>>;

export interface RequestItem extends RequestRecord {
  /** This device's vote weight, or null if it hasn't voted. */
  myVoteWeight: number | null;
  /** otherVotes + this device's weight. */
  totalVotes: number;
}

export function voteWeight(isPremium: boolean): number {
  return isPremium ? PREMIUM_VOTE_WEIGHT : FREE_VOTE_WEIGHT;
}

export function toItem(record: RequestRecord, votes: VoteMap): RequestItem {
  const myVoteWeight = votes[record.id] ?? null;
  return { ...record, myVoteWeight, totalVotes: record.otherVotes + (myVoteWeight ?? 0) };
}

/** Highest weighted total first; ties go to the newer request, then id for stability. */
export function sortRequests<T extends { totalVotes: number; createdAt: string; id: string }>(
  items: readonly T[],
): T[] {
  return [...items].sort(
    (a, b) =>
      b.totalVotes - a.totalVotes ||
      b.createdAt.localeCompare(a.createdAt) ||
      a.id.localeCompare(b.id),
  );
}

/** The queue as shown: seeds and device-created requests merged, with this device's votes applied. */
export function buildQueue(
  seeds: readonly RequestRecord[],
  created: readonly RequestRecord[],
  votes: VoteMap,
): RequestItem[] {
  return sortRequests([...seeds, ...created].map((record) => toItem(record, votes)));
}

export function onlyMine<T extends { mine: boolean }>(items: readonly T[]): T[] {
  return items.filter((item) => item.mine);
}

/** One vote per device: tapping again removes it. Returns a new map. */
export function toggleVote(votes: VoteMap, requestId: string, weight: number): VoteMap {
  if (requestId in votes) {
    const { [requestId]: _removed, ...rest } = votes;
    return rest;
  }
  return { ...votes, [requestId]: weight };
}

function normaliseText(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Existing request for a scanned or typed barcode (any GTIN form of the same code). */
export function findByBarcode<T extends { barcode: string | null }>(
  requests: readonly T[],
  rawBarcode: string,
): T | null {
  const barcode = normalizeBarcode(rawBarcode);
  if (barcode === null) return null;
  return requests.find((request) => request.barcode === barcode) ?? null;
}

export interface RequestInput {
  productName: string;
  brandName?: string | null;
  barcode?: string | null;
}

/**
 * De-duplication. With a valid barcode only the barcode decides. Without one,
 * a request with no barcode and the same product name and brand (case and
 * spacing ignored) is the same request.
 */
export function findDuplicate<T extends Pick<RequestRecord, 'barcode' | 'productName' | 'brandName'>>(
  requests: readonly T[],
  input: RequestInput,
): T | null {
  const barcode = input.barcode ? normalizeBarcode(input.barcode) : null;
  if (barcode !== null) return requests.find((request) => request.barcode === barcode) ?? null;
  if (input.barcode && input.barcode.trim() !== '') return null;
  const name = normaliseText(input.productName);
  const brand = normaliseText(input.brandName ?? '');
  if (name === '') return null;
  return (
    requests.find(
      (request) =>
        request.barcode === null &&
        normaliseText(request.productName) === name &&
        normaliseText(request.brandName ?? '') === brand,
    ) ?? null
  );
}

export interface RequestFormErrors {
  productName?: string;
  brandName?: string;
  barcode?: string;
}

export type RequestValidation =
  | { valid: true; value: { productName: string; brandName: string | null; barcode: string | null }; errors: Record<string, never> }
  | { valid: false; errors: RequestFormErrors };

function collapse(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/** Product name required (max 80), brand optional (max 60), barcode optional but a valid GTIN. */
export function validateRequestInput(input: {
  productName: string;
  brandName: string;
  barcode: string;
}): RequestValidation {
  const errors: RequestFormErrors = {};
  const productName = collapse(input.productName);
  const brandName = collapse(input.brandName);
  const rawBarcode = input.barcode.trim();

  if (productName === '') errors.productName = 'Enter the product name.';
  else if (productName.length > MAX_PRODUCT_NAME)
    errors.productName = `Use ${MAX_PRODUCT_NAME} characters or fewer.`;

  if (brandName.length > MAX_BRAND_NAME) errors.brandName = `Use ${MAX_BRAND_NAME} characters or fewer.`;

  let barcode: string | null = null;
  if (rawBarcode !== '') {
    barcode = normalizeBarcode(rawBarcode);
    if (barcode === null) errors.barcode = 'Enter a valid barcode (EAN-8, UPC-A or EAN-13), or leave it empty.';
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };
  return { valid: true, errors: {}, value: { productName, brandName: brandName === '' ? null : brandName, barcode } };
}

export type CreateResult =
  | { kind: 'created'; request: RequestRecord; votes: VoteMap }
  | { kind: 'duplicate'; request: RequestRecord }
  | { kind: 'invalid'; errors: RequestFormErrors };

/**
 * Creates a request owned by this device and casts this device's vote on it
 * at the given weight. An existing request for the same barcode (or same
 * name and brand when there is none) is returned instead of a duplicate.
 */
export function createRequest(
  existing: readonly RequestRecord[],
  votes: VoteMap,
  form: { productName: string; brandName: string; barcode: string },
  weight: number,
  meta: { id: string; now: string },
): CreateResult {
  const validation = validateRequestInput(form);
  if (!validation.valid) return { kind: 'invalid', errors: validation.errors };
  const duplicate = findDuplicate(existing, validation.value);
  if (duplicate) return { kind: 'duplicate', request: duplicate };
  const request: RequestRecord = {
    id: meta.id,
    ...validation.value,
    createdAt: meta.now,
    otherVotes: 0,
    mine: true,
  };
  return { kind: 'created', request, votes: { ...votes, [request.id]: weight } };
}

/** "1 vote" / "37 votes". */
export function formatVotes(count: number): string {
  return count === 1 ? '1 vote' : `${count} votes`;
}
