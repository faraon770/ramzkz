import type { EconomyService } from '../economy';
import type { StatisticsService } from '../statistics';

export interface Mission { id: string; title: string; target: number; reward: number; progress: number; completed: boolean; }
export const DEFAULT_MISSIONS: Mission[] = [
  { id: 'overtake-10', title: 'Чистый поток', target: 10, reward: 1200, progress: 0, completed: false },
  { id: 'distance-25', title: 'Дорога в Медеу', target: 25, reward: 1800, progress: 0, completed: false },
];

export class GameplayService {
  private developer = false;
  constructor(public missions: Mission[] = structuredClone(DEFAULT_MISSIONS), private readonly economy?: EconomyService, private readonly statistics?: StatisticsService) {}
  setDeveloperMode(enabled: boolean, confirmation = false): void { if (enabled && !confirmation) throw new Error('Developer mode requires confirmation'); this.developer = enabled; }
  get developerMode(): boolean { return this.developer; }
  grantDeveloperFunds(amount: number): void { if (!this.developer) throw new Error('Developer mode is disabled'); this.economy?.earn(amount); }
  recordDrive(vehicleId: string, distanceKm: number, overtakes: number, durationSec: number): void {
    const score = Math.round(distanceKm * 10 + overtakes * 100);
    this.statistics?.addDrive({ vehicleId, distanceKm, overtakes, score, durationSec });
    this.advanceMission('overtake-10', overtakes); this.advanceMission('distance-25', distanceKm);
  }
  private advanceMission(id: string, amount: number): void {
    const mission = this.missions.find((item) => item.id === id); if (!mission || mission.completed) return;
    mission.progress = Math.min(mission.target, mission.progress + amount);
    if (mission.progress >= mission.target) { mission.completed = true; this.economy?.earn(mission.reward); }
  }
}
