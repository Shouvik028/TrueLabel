import {
  PREMIUM_PLANS,
  type PremiumPlan,
  type PremiumService,
  type PremiumStatus,
  type PurchaseResult,
  type RestoreResult,
} from './PremiumService';

/** The part of AsyncStorage this service needs. */
export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface MockPremiumServiceOptions {
  storage: KeyValueStorage;
  /** Storage key. Defaults to the key the earlier zustand flag used, so a stored value carries over. */
  storageKey?: string;
  /** Simulated store round trip for `purchase`. */
  purchaseDelayMs?: number;
  /** Whether the developer toggle may act. Defaults to React Native's `__DEV__`. */
  isDev?: () => boolean;
}

export const PREMIUM_STORAGE_KEY = 'truelabel.premium';

interface StoredState {
  isPremium: boolean;
  plan: PremiumPlan | null;
}

const NOT_PREMIUM: StoredState = { isPremium: false, plan: null };

function isPlan(value: unknown): value is PremiumPlan {
  return typeof value === 'string' && (PREMIUM_PLANS as readonly string[]).includes(value);
}

/**
 * Reads the stored value without ever throwing. Accepts the zustand `persist`
 * envelope the earlier flag wrote (`{"state":{"isPremium":true},"version":0}`);
 * anything missing or in another shape means "not premium".
 */
export function parseStoredPremium(raw: string | null): StoredState {
  if (raw === null) return NOT_PREMIUM;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return NOT_PREMIUM;
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return NOT_PREMIUM;
  const state: unknown = (parsed as Record<string, unknown>).state;
  if (typeof state !== 'object' || state === null || Array.isArray(state)) return NOT_PREMIUM;
  const { isPremium, plan } = state as Record<string, unknown>;
  if (typeof isPremium !== 'boolean') return NOT_PREMIUM;
  return { isPremium, plan: isPlan(plan) ? plan : null };
}

function defaultIsDev(): boolean {
  return typeof __DEV__ !== 'undefined' && __DEV__;
}

/**
 * Expo Go stand-in for the store (no payment is taken). The state is kept in
 * memory and mirrored to storage. A "purchase on record" is a stored plan,
 * which is what `restore` looks for; the developer toggle never creates one.
 */
export class MockPremiumService implements PremiumService {
  private readonly storage: KeyValueStorage;
  private readonly storageKey: string;
  private readonly purchaseDelayMs: number;
  private readonly isDev: () => boolean;
  private readonly listeners = new Set<() => void>();
  private state: StoredState = NOT_PREMIUM;
  private snapshot: PremiumStatus = { isPremium: false, plan: null, ready: false };
  private readonly hydration: Promise<void>;
  private pendingPurchase: Promise<PurchaseResult> | null = null;

  constructor(options: MockPremiumServiceOptions) {
    this.storage = options.storage;
    this.storageKey = options.storageKey ?? PREMIUM_STORAGE_KEY;
    this.purchaseDelayMs = options.purchaseDelayMs ?? 1200;
    this.isDev = options.isDev ?? defaultIsDev;
    this.hydration = this.hydrate();
  }

  private async hydrate(): Promise<void> {
    let raw: string | null = null;
    try {
      raw = await this.storage.getItem(this.storageKey);
    } catch {
      raw = null;
    }
    this.state = parseStoredPremium(raw);
    this.publish(true);
  }

  private publish(ready: boolean): void {
    this.snapshot = { isPremium: this.state.isPremium, plan: this.state.plan, ready };
    this.listeners.forEach((listener) => listener());
  }

  private async persist(): Promise<void> {
    try {
      await this.storage.setItem(
        this.storageKey,
        JSON.stringify({ state: this.state, version: 0 }),
      );
    } catch {
      // The in-memory status stays correct for this session; a failed write only loses persistence.
    }
  }

  private async update(next: StoredState): Promise<void> {
    this.state = next;
    this.publish(true);
    await this.persist();
  }

  getSnapshot = (): PremiumStatus => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  async getStatus(): Promise<PremiumStatus> {
    await this.hydration;
    return this.snapshot;
  }

  purchase(plan: PremiumPlan): Promise<PurchaseResult> {
    // A second tap while a purchase is running joins it instead of starting another.
    this.pendingPurchase ??= this.runPurchase(plan).finally(() => {
      this.pendingPurchase = null;
    });
    return this.pendingPurchase;
  }

  private async runPurchase(plan: PremiumPlan): Promise<PurchaseResult> {
    await this.hydration;
    if (this.purchaseDelayMs > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, this.purchaseDelayMs));
    }
    await this.update({ isPremium: true, plan });
    return { ok: true, status: this.snapshot };
  }

  async restore(): Promise<RestoreResult> {
    await this.hydration;
    if (this.state.plan === null) return { outcome: 'none', status: this.snapshot };
    if (!this.state.isPremium) await this.update({ ...this.state, isPremium: true });
    return { outcome: 'restored', status: this.snapshot };
  }

  async setPremiumForDev(value: boolean): Promise<void> {
    if (!this.isDev()) return;
    await this.hydration;
    if (this.state.isPremium === value) return;
    await this.update({ ...this.state, isPremium: value });
  }
}
