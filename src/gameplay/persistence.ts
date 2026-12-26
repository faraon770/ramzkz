import type { EconomyState } from '../economy';
import type { Mission } from './gameplay';
import type { StatisticsState } from '../statistics';

export interface PlayerProgress {
  version: 1;
  economy: EconomyState;
  statistics: StatisticsState;
  missions: Mission[];
  developerMode: boolean;
}

export interface ProgressStorage { getItem(key: string): string | null; setItem(key: string, value: string): void; }
export const PLAYER_PROGRESS_KEY = 'rmz-player-progress-v1';

export function createDefaultProgress(): PlayerProgress {
  return { version: 1, economy: { balance: 0, fuelLitres: 0, totalFuelBought: 0 }, statistics: { records: [], bestScore: 0, totalDistanceKm: 0, totalOvertakes: 0 }, missions: [], developerMode: false };
}

export function loadProgress(storage: ProgressStorage | undefined = globalThis.localStorage): PlayerProgress {
  try {
    const raw = storage?.getItem(PLAYER_PROGRESS_KEY); if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    if (parsed.version !== 1 || !parsed.economy || !parsed.statistics || !Array.isArray(parsed.missions)) return createDefaultProgress();
    return { ...createDefaultProgress(), ...parsed, economy: { ...createDefaultProgress().economy, ...parsed.economy }, statistics: { ...createDefaultProgress().statistics, ...parsed.statistics } };
  } catch { return createDefaultProgress(); }
}

export function saveProgress(progress: PlayerProgress, storage: ProgressStorage | undefined = globalThis.localStorage): void {
  storage?.setItem(PLAYER_PROGRESS_KEY, JSON.stringify(progress));
}
