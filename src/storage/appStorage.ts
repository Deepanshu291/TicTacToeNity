import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AppSettings {
  readonly soundEnabled: boolean;
  readonly hapticsEnabled: boolean;
}

export interface CompletedMatch {
  readonly id: string;
  readonly result: 'X' | 'O' | 'draw';
  readonly durationMs: number;
  readonly movementCount: number;
  readonly completedAt: string;
}

const SETTINGS_KEY = '@three-in-a-row/settings-v1';
const MATCHES_KEY = '@three-in-a-row/matches-v1';

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
};

export function isAppSettings(value: unknown): value is AppSettings {
  if (!isRecord(value)) return false;
  return typeof value.soundEnabled === 'boolean' && typeof value.hapticsEnabled === 'boolean';
}

export function isCompletedMatch(value: unknown): value is CompletedMatch {
  if (!isRecord(value)) return false;
  const validResult = value.result === 'X' || value.result === 'O' || value.result === 'draw';
  return typeof value.id === 'string'
    && value.id.length > 0
    && validResult
    && typeof value.durationMs === 'number'
    && Number.isFinite(value.durationMs)
    && value.durationMs >= 0
    && typeof value.movementCount === 'number'
    && Number.isInteger(value.movementCount)
    && value.movementCount >= 0
    && value.movementCount <= 20
    && typeof value.completedAt === 'string'
    && Number.isFinite(Date.parse(value.completedAt));
}

export async function readSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    return isAppSettings(parsed) ? parsed : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function writeSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function readCompletedMatches(): Promise<readonly CompletedMatch[]> {
  try {
    const raw = await AsyncStorage.getItem(MATCHES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validMatches = parsed.filter(isCompletedMatch);
    const seenIds = new Set<string>();
    return validMatches.filter((match) => {
      if (seenIds.has(match.id)) return false;
      seenIds.add(match.id);
      return true;
    });
  } catch {
    return [];
  }
}

export async function writeCompletedMatches(matches: readonly CompletedMatch[]): Promise<void> {
  await AsyncStorage.setItem(MATCHES_KEY, JSON.stringify(matches));
}

export async function clearCompletedMatches(): Promise<void> {
  await AsyncStorage.removeItem(MATCHES_KEY);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
