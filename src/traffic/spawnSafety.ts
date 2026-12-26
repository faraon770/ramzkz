import type { TrafficPlayerSample, TrafficVehicle } from './types';

export function isSpawnSafe(
  candidatePositionM: number,
  candidateLane: number,
  existing: readonly TrafficVehicle[],
  player: TrafficPlayerSample,
  safeGapM: number,
): boolean {
  if (Math.abs(candidatePositionM - player.longitudinalM) < safeGapM || candidateLane === player.lane && Math.abs(candidatePositionM - player.longitudinalM) < safeGapM * 1.8) return false;
  return existing.every((vehicle) => vehicle.lane !== candidateLane || Math.abs(vehicle.longitudinalM - candidatePositionM) >= safeGapM);
}
