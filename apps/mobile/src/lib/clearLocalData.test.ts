import { describe, expect, it } from 'vitest';

import { PREMIUM_KEPT_NOTE, clearLocalData, describeRemoval, type LocalDataResetStep } from './clearLocalData';

function makeSteps() {
  const state = { favourites: ['a'], history: ['x'], onboarded: true };
  const steps: LocalDataResetStep[] = [
    { label: 'Favourites', reset: () => void (state.favourites = []) },
    { label: 'Scan history', reset: async () => void (state.history = []) },
    { label: 'Onboarding', reset: () => void (state.onboarded = false) },
  ];
  return { state, steps };
}

describe('clearLocalData', () => {
  it('runs every reset, sync and async', async () => {
    const { state, steps } = makeSteps();
    const result = await clearLocalData(steps);
    expect(result).toEqual({ ok: true, failed: [] });
    expect(state).toEqual({ favourites: [], history: [], onboarded: false });
  });

  it('still runs the remaining steps when one throws, and reports it', async () => {
    const { state, steps } = makeSteps();
    steps.splice(1, 0, {
      label: 'Broken',
      reset: () => {
        throw new Error('storage failed');
      },
    });
    const result = await clearLocalData(steps);
    expect(result).toEqual({ ok: false, failed: ['Broken'] });
    expect(state.favourites).toEqual([]);
    expect(state.history).toEqual([]);
    expect(state.onboarded).toBe(false);
  });

  it('reports a rejected async step', async () => {
    const result = await clearLocalData([{ label: 'Async', reset: () => Promise.reject(new Error('x')) }]);
    expect(result.failed).toEqual(['Async']);
  });
});

describe('describeRemoval', () => {
  it('lists every step and says the Premium setting stays', () => {
    const { steps } = makeSteps();
    const text = describeRemoval(steps);
    for (const step of steps) expect(text).toContain(step.label);
    expect(text).toContain(PREMIUM_KEPT_NOTE);
    expect(PREMIUM_KEPT_NOTE.toLowerCase()).toContain('premium');
  });
});
