jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAppStore } from './appStore';

describe('app store persistence', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    useAppStore.setState({
      settings: { soundEnabled: true, hapticsEnabled: true },
      completedMatches: [],
      isHydrated: false,
      persistenceError: null,
    });
  });

  it('restores persisted data and records a new completion only once', async () => {
    const previousMatch = {
      id: 'previous-session',
      result: 'X' as const,
      durationMs: 9_000,
      movementCount: 1,
      completedAt: new Date(9_000).toISOString(),
    };
    jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async (key) => {
      if (key.endsWith('/settings-v1')) {
        return JSON.stringify({ soundEnabled: false, hapticsEnabled: true });
      }
      return JSON.stringify([previousMatch]);
    });

    await useAppStore.getState().hydrate();
    expect(useAppStore.getState().settings).toEqual({ soundEnabled: false, hapticsEnabled: true });
    expect(useAppStore.getState().completedMatches).toEqual([previousMatch]);

    const match = {
      id: 'session-1',
      result: 'O' as const,
      startedAt: 10_000,
      completedAt: 25_000,
      movementCount: 3,
    };

    await useAppStore.getState().recordCompletedMatch(match);
    await useAppStore.getState().recordCompletedMatch(match);

    expect(useAppStore.getState().completedMatches).toEqual([
      previousMatch,
      {
        id: 'session-1',
        result: 'O',
        durationMs: 15_000,
        movementCount: 3,
        completedAt: new Date(25_000).toISOString(),
      },
    ]);
  });
});
