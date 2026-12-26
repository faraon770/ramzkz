export interface DriveRecord { id: string; vehicleId: string; distanceKm: number; overtakes: number; score: number; durationSec: number; createdAt: string; }
export interface StatisticsState { records: DriveRecord[]; bestScore: number; totalDistanceKm: number; totalOvertakes: number; }

export class StatisticsService {
  constructor(public state: StatisticsState = { records: [], bestScore: 0, totalDistanceKm: 0, totalOvertakes: 0 }) {}
  addDrive(record: Omit<DriveRecord, 'id' | 'createdAt'>): DriveRecord {
    if (record.distanceKm < 0 || record.overtakes < 0 || record.score < 0 || record.durationSec <= 0) throw new Error('Invalid drive record');
    const full = { ...record, id: `drive-${this.state.records.length + 1}`, createdAt: new Date().toISOString() };
    this.state.records.push(full); this.state.bestScore = Math.max(this.state.bestScore, full.score); this.state.totalDistanceKm += full.distanceKm; this.state.totalOvertakes += full.overtakes; return full;
  }
  top(limit = 10): DriveRecord[] { return [...this.state.records].sort((a, b) => b.score - a.score).slice(0, limit); }
}
