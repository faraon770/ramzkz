import type { TrafficConfig, TrafficVehicleSpec } from './types';

export const DEFAULT_TRAFFIC_CONFIG: TrafficConfig = {
  sameDirectionLanes: 4,
  oncomingLanes: 4,
  laneWidthM: 3.5,
  spawnDistanceM: 180,
  despawnDistanceM: 80,
  safeSpawnGapM: 28,
  defaultSpeedLimitMps: 27.78,
  maxVehicles: 32,
};

export const TRAFFIC_VEHICLE_SPECS: readonly TrafficVehicleSpec[] = [
  { id: 'sedan', displayName: 'Городской седан', lengthM: 4.7, widthM: 1.85, maxSpeedMps: 42, accelerationMps2: 2.5, brakingMps2: 8.5, laneChangeRateMps: 2.2, aggression: .25 },
  { id: 'wagon', displayName: 'Универсал', lengthM: 4.9, widthM: 1.86, maxSpeedMps: 38, accelerationMps2: 2.1, brakingMps2: 8, laneChangeRateMps: 1.8, aggression: .2 },
  { id: 'suv', displayName: 'Кроссовер', lengthM: 4.8, widthM: 1.95, maxSpeedMps: 36, accelerationMps2: 2, brakingMps2: 7.5, laneChangeRateMps: 1.6, aggression: .18 },
  { id: 'minibus', displayName: 'Микроавтобус', lengthM: 5.4, widthM: 2.05, maxSpeedMps: 30, accelerationMps2: 1.4, brakingMps2: 6.5, laneChangeRateMps: 1.1, aggression: .08 },
  { id: 'sport', displayName: 'Спорткупе', lengthM: 4.4, widthM: 1.9, maxSpeedMps: 52, accelerationMps2: 4.2, brakingMps2: 10.5, laneChangeRateMps: 3.1, aggression: .7 },
];

export function getTrafficSpec(specId: string): TrafficVehicleSpec {
  return TRAFFIC_VEHICLE_SPECS.find((spec) => spec.id === specId) ?? TRAFFIC_VEHICLE_SPECS[0];
}
