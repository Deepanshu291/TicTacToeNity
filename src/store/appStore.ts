import { create } from 'zustand';

import {
  clearCompletedMatches,
  DEFAULT_SETTINGS,
  readCompletedMatches,
  readSettings,
  writeCompletedMatches,
  writeSettings,
} from '../storage/appStorage';
import type { AppSettings, CompletedMatch } from '../storage/appStorage';

interface MatchCompletionInput {
  readonly id: string;
  readonly result: CompletedMatch['result'];
  readonly startedAt: number;
  readonly completedAt?: number;
  readonly movementCount: number;
}

interface AppStore {
  readonly settings: AppSettings;
  readonly completedMatches: readonly CompletedMatch[];
  readonly isHydrated: boolean;
  readonly persistenceError: string | null;
  hydrate: () => Promise<void>;
  updateSettings: (changes: Partial<AppSettings>) => Promise<void>;
  recordCompletedMatch: (input: MatchCompletionInput) => Promise<void>;
  resetStatistics: () => Promise<void>;
}

let hydration: Promise<void> | null = null;

export const useAppStore = create<AppStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  completedMatches: [],
  isHydrated: false,
  persistenceError: null,

  hydrate: async () => {
    if (!hydration) {
      hydration = Promise.all([readSettings(), readCompletedMatches()]).then(([settings, completedMatches]) => {
        set({ settings, completedMatches, isHydrated: true });
      });
    }
    await hydration;
  },

  updateSettings: async (changes) => {
    await get().hydrate();
    const settings = { ...get().settings, ...changes };
    set({ settings, persistenceError: null });
    try {
      await writeSettings(settings);
    } catch {
      set({ persistenceError: 'Settings could not be saved on this device.' });
    }
  },

  recordCompletedMatch: async (input) => {
    await get().hydrate();
    const current = get().completedMatches;
    if (current.some((match) => match.id === input.id)) return;

    const completedAt = input.completedAt ?? Date.now();
    const match: CompletedMatch = {
      id: input.id,
      result: input.result,
      durationMs: Math.max(0, completedAt - input.startedAt),
      movementCount: input.movementCount,
      completedAt: new Date(completedAt).toISOString(),
    };
    if (!Number.isInteger(match.movementCount) || match.movementCount < 0 || match.movementCount > 20) {
      set({ persistenceError: 'Match statistics could not be saved because the match data was invalid.' });
      return;
    }

    const completedMatches = [...current, match];
    set({ completedMatches, persistenceError: null });
    try {
      await writeCompletedMatches(completedMatches);
    } catch {
      set({ persistenceError: 'Match statistics could not be saved on this device.' });
    }
  },

  resetStatistics: async () => {
    await get().hydrate();
    set({ completedMatches: [], persistenceError: null });
    try {
      await clearCompletedMatches();
    } catch {
      set({ persistenceError: 'Statistics could not be reset on this device.' });
    }
  },
}));
