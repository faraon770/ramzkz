import { describe, expect, it } from 'vitest';
import { createDefaultProgress, loadProgress, PLAYER_PROGRESS_KEY, saveProgress, type ProgressStorage } from './persistence';

class MemoryStorage implements ProgressStorage { data = new Map<string, string>(); getItem(key: string) { return this.data.get(key) ?? null; } setItem(key: string, value: string) { this.data.set(key, value); } }

describe('player progress persistence', () => {
  it('round-trips economy, records and developer flag', () => {
    const storage = new MemoryStorage(); const progress = createDefaultProgress(); progress.economy.balance = 4200; progress.statistics.totalDistanceKm = 12.5; progress.developerMode = true;
    saveProgress(progress, storage); const loaded = loadProgress(storage);
    expect(storage.data.has(PLAYER_PROGRESS_KEY)).toBe(true); expect(loaded.economy.balance).toBe(4200); expect(loaded.statistics.totalDistanceKm).toBe(12.5); expect(loaded.developerMode).toBe(true);
  });
  it('falls back to safe defaults for corrupt or incompatible data', () => {
    const storage = new MemoryStorage(); storage.setItem(PLAYER_PROGRESS_KEY, '{bad json'); expect(loadProgress(storage).version).toBe(1); storage.setItem(PLAYER_PROGRESS_KEY, JSON.stringify({ version: 99 })); expect(loadProgress(storage).economy.balance).toBe(0);
  });
});
