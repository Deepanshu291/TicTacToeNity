jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_SETTINGS, isAppSettings, isCompletedMatch, readCompletedMatches, readSettings } from './appStorage';

describe('persisted data validation', () => {
  it('accepts complete settings and rejects malformed settings', () => {
    expect(isAppSettings({ soundEnabled: true, hapticsEnabled: false })).toBe(true);
    expect(isAppSettings({ soundEnabled: 'yes', hapticsEnabled: false })).toBe(false);
    expect(isAppSettings(null)).toBe(false);
  });

  it('accepts completed matches and rejects invalid metrics or dates', () => {
    const validMatch = {
      id: 'match-1',
      result: 'X',
      durationMs: 42000,
      movementCount: 4,
      completedAt: '2026-12-02T00:00:00.000Z',
    };
    expect(isCompletedMatch(validMatch)).toBe(true);
    expect(isCompletedMatch({ ...validMatch, movementCount: 21 })).toBe(false);
    expect(isCompletedMatch({ ...validMatch, completedAt: 'invalid-date' })).toBe(false);
  });

  it('falls back safely when stored JSON is corrupted', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockResolvedValueOnce('{broken');
    expect(await readSettings()).toEqual(DEFAULT_SETTINGS);

    jest.spyOn(AsyncStorage, 'getItem').mockResolvedValueOnce('{broken');
    expect(await readCompletedMatches()).toEqual([]);
    jest.restoreAllMocks();
  });

  it('filters invalid and duplicate match records when restoring history', async () => {
    const validMatch = {
      id: 'match-1',
      result: 'X',
      durationMs: 42000,
      movementCount: 4,
      completedAt: '2026-12-02T00:00:00.000Z',
    };
    jest.spyOn(AsyncStorage, 'getItem').mockResolvedValueOnce(JSON.stringify([
      validMatch,
      validMatch,
      { ...validMatch, id: 'bad-match', movementCount: 21 },
    ]));

    expect(await readCompletedMatches()).toEqual([validMatch]);
    jest.restoreAllMocks();
  });
});
