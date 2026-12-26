import { describe, expect, it } from 'vitest';
import { EconomyService } from '../economy';
import { StatisticsService } from '../statistics';
import { GameplayService } from './gameplay';

describe('gameplay missions and developer mode', () => {
  it('rewards completed missions and records a leaderboard entry', () => {
    const economy = new EconomyService({ balance: 0, fuelLitres: 0, totalFuelBought: 0 }); const stats = new StatisticsService(); const game = new GameplayService(undefined, economy, stats);
    game.recordDrive('e34', 25, 10, 120);
    expect(game.missions.every((mission) => mission.completed)).toBe(true); expect(economy.state.balance).toBe(3000); expect(stats.state.bestScore).toBe(1250);
  });
  it('protects developer mode behind explicit confirmation', () => {
    const game = new GameplayService(); expect(() => game.setDeveloperMode(true)).toThrow(); game.setDeveloperMode(true, true); expect(game.developerMode).toBe(true);
  });
});
