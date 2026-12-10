import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { SEED_REQUESTS } from '@/src/data/requests/seedRequests';
import {
  createRequest,
  toggleVote,
  type CreateResult,
  type RequestRecord,
  type VoteMap,
} from '@/src/lib/requests';

interface RequestsState {
  /** Requests created on this device ("My requests"). */
  created: RequestRecord[];
  /** This device's vote weight per request id, seeded or created. */
  votes: VoteMap;
  create: (
    form: { productName: string; brandName: string; barcode: string },
    weight: number,
  ) => CreateResult;
  toggleVote: (requestId: string, weight: number) => void;
  clear: () => void;
}

function newId(): string {
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Local test requests and votes (guest-friendly, on-device only). Screens use
 * the hooks in `src/hooks/useRequests.ts`; Phase 3 swaps this for Supabase
 * (`test_requests`, `test_request_votes`) behind the same hooks.
 */
export const useRequestsStore = create<RequestsState>()(
  persist(
    (set, get) => ({
      created: [],
      votes: {},
      create: (form, weight) => {
        const { created, votes } = get();
        const result = createRequest([...SEED_REQUESTS, ...created], votes, form, weight, {
          id: newId(),
          now: new Date().toISOString(),
        });
        if (result.kind === 'created') {
          set({ created: [result.request, ...created], votes: result.votes });
        }
        return result;
      },
      clear: () => set({ created: [], votes: {} }),
      toggleVote: (requestId, weight) =>
        set((state) => ({ votes: toggleVote(state.votes, requestId, weight) })),
    }),
    {
      name: 'truelabel.requests',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ created: state.created, votes: state.votes }),
    },
  ),
);
