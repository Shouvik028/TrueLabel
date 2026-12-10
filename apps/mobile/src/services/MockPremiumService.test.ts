import { describe, expect, it, vi } from 'vitest';

import { MockPremiumService, parseStoredPremium, PREMIUM_STORAGE_KEY, type KeyValueStorage } from './MockPremiumService';

function memoryStorage(initial?: string): KeyValueStorage & { data: Map<string, string>; writes: number } {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(PREMIUM_STORAGE_KEY, initial);
  const storage = {
    data,
    writes: 0,
    getItem: (key: string) => Promise.resolve(data.get(key) ?? null),
    setItem: (key: string, value: string) => {
      storage.writes += 1;
      data.set(key, value);
      return Promise.resolve();
    },
  };
  return storage;
}

function make(initial?: string, isDev = true) {
  const storage = memoryStorage(initial);
  const service = new MockPremiumService({ storage, purchaseDelayMs: 0, isDev: () => isDev });
  return { storage, service };
}

describe('reading the stored value', () => {
  it('treats a missing value as not premium', async () => {
    const { service } = make();
    expect(service.getSnapshot().ready).toBe(false);
    expect(await service.getStatus()).toEqual({ isPremium: false, plan: null, ready: true });
  });

  it.each([
    ['invalid JSON', '{nope'],
    ['null', 'null'],
    ['a string', '"premium"'],
    ['a number', '1'],
    ['an array', '[true]'],
    ['an empty object', '{}'],
    ['a non-object state', '{"state":"yes"}'],
    ['a null state', '{"state":null}'],
    ['a non-boolean flag', '{"state":{"isPremium":"true"},"version":0}'],
    ['a missing flag', '{"state":{},"version":0}'],
  ])('treats %s as not premium without throwing', async (_name, raw) => {
    const { service } = make(raw);
    expect((await service.getStatus()).isPremium).toBe(false);
    expect(parseStoredPremium(raw)).toEqual({ isPremium: false, plan: null });
  });

  it('treats a storage read error as not premium', async () => {
    const storage: KeyValueStorage = {
      getItem: () => Promise.reject(new Error('disk')),
      setItem: () => Promise.resolve(),
    };
    const service = new MockPremiumService({ storage, isDev: () => true });
    expect(await service.getStatus()).toEqual({ isPremium: false, plan: null, ready: true });
  });

  it('keeps a value written by the earlier flag', async () => {
    const { service } = make('{"state":{"isPremium":true},"version":0}');
    expect(await service.getStatus()).toEqual({ isPremium: true, plan: null, ready: true });
  });

  it('ignores an unknown plan but keeps a valid flag', async () => {
    const { service } = make('{"state":{"isPremium":true,"plan":"weekly"},"version":0}');
    expect(await service.getStatus()).toEqual({ isPremium: true, plan: null, ready: true });
  });
});

describe('purchase', () => {
  it('unlocks premium with the chosen plan and persists it', async () => {
    const { service, storage } = make();
    const result = await service.purchase('annual');
    expect(result).toEqual({ ok: true, status: { isPremium: true, plan: 'annual', ready: true } });
    expect(service.getSnapshot().isPremium).toBe(true);
    expect(parseStoredPremium(storage.data.get(PREMIUM_STORAGE_KEY) ?? null)).toEqual({
      isPremium: true,
      plan: 'annual',
    });
  });

  it('survives a restart', async () => {
    const { service, storage } = make();
    await service.purchase('monthly');
    const restarted = new MockPremiumService({ storage, isDev: () => true });
    expect(await restarted.getStatus()).toEqual({ isPremium: true, plan: 'monthly', ready: true });
  });

  it('takes the simulated delay and joins a second tap instead of purchasing twice', async () => {
    vi.useFakeTimers();
    try {
      const storage = memoryStorage();
      const service = new MockPremiumService({ storage, purchaseDelayMs: 500, isDev: () => true });
      const first = service.purchase('monthly');
      const second = service.purchase('annual');
      await vi.advanceTimersByTimeAsync(499);
      expect(service.getSnapshot().isPremium).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      const [a, b] = await Promise.all([first, second]);
      expect(a).toBe(b);
      expect(service.getSnapshot().plan).toBe('monthly');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('restore', () => {
  it('finds nothing on a fresh install', async () => {
    const { service } = make();
    const result = await service.restore();
    expect(result.outcome).toBe('none');
    expect(service.getSnapshot().isPremium).toBe(false);
  });

  it('does not count the developer toggle as a purchase', async () => {
    const { service } = make();
    await service.setPremiumForDev(true);
    expect((await service.restore()).outcome).toBe('none');
  });

  it('restores an earlier purchase that is no longer active', async () => {
    const { service } = make();
    await service.purchase('annual');
    await service.setPremiumForDev(false);
    expect(service.getSnapshot().isPremium).toBe(false);
    const result = await service.restore();
    expect(result.outcome).toBe('restored');
    expect(service.getSnapshot()).toEqual({ isPremium: true, plan: 'annual', ready: true });
  });
});

describe('developer toggle', () => {
  it('turns premium on and off in development', async () => {
    const { service } = make();
    await service.setPremiumForDev(true);
    expect(service.getSnapshot().isPremium).toBe(true);
    await service.setPremiumForDev(false);
    expect(service.getSnapshot().isPremium).toBe(false);
  });

  it('does nothing when not in development: no state change, no write, no notification', async () => {
    const { service, storage } = make(undefined, false);
    const listener = vi.fn();
    await service.getStatus();
    service.subscribe(listener);
    await service.setPremiumForDev(true);
    expect(service.getSnapshot().isPremium).toBe(false);
    expect(storage.writes).toBe(0);
    expect(listener).not.toHaveBeenCalled();
  });

  it('cannot turn a real purchase off outside development', async () => {
    const { service } = make(undefined, false);
    await service.purchase('monthly');
    await service.setPremiumForDev(false);
    expect(service.getSnapshot().isPremium).toBe(true);
  });
});

describe('subscribe', () => {
  it('notifies on every change and stops after unsubscribe', async () => {
    const { service } = make();
    await service.getStatus();
    const listener = vi.fn();
    const unsubscribe = service.subscribe(listener);
    await service.purchase('monthly');
    expect(listener).toHaveBeenCalledTimes(1);
    await service.setPremiumForDev(false);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    await service.setPremiumForDev(true);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('hands out a new snapshot object only when something changed', async () => {
    const { service } = make();
    await service.getStatus();
    const before = service.getSnapshot();
    expect(service.getSnapshot()).toBe(before);
    await service.purchase('monthly');
    expect(service.getSnapshot()).not.toBe(before);
  });
});
