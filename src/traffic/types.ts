export type TrafficDirection = 'same' | 'oncoming';
import type { TrafficAssetPackId } from './assets';

export interface TrafficVehicleSpec {
  id: string;
  displayName: string;
  lengthM: number;
  widthM: number;
  maxSpeedMps: number;
  accelerationMps2: number;
  brakingMps2: number;
  laneChangeRateMps: number;
  aggression: number;
}

export interface TrafficVehicle {
  id: string;
  specId: string;
  direction: TrafficDirection;
  lane: number;
  longitudinalM: number;
  lateralM: number;
  speedMps: number;
  targetSpeedMps: number;
  brake: number;
  laneChange?: LaneChange;
  active: boolean;
  /** Asset selection hook; absent local files must never trigger fake geometry. */
  asset?: {
    packId: TrafficAssetPackId;
    variantId: string;
    localUrl?: string;
  };
}

export interface LaneChange {
  fromLane: number;
  toLane: number;
  progress: number;
  durationS: number;
}

export interface TrafficPlayerSample {
  longitudinalM: number;
  lane: number;
  speedMps: number;
  widthM?: number;
  lengthM?: number;
}

export interface TrafficConfig {
  sameDirectionLanes: number;
  oncomingLanes: number;
  laneWidthM: number;
  spawnDistanceM: number;
  despawnDistanceM: number;
  safeSpawnGapM: number;
  defaultSpeedLimitMps: number;
  maxVehicles: number;
}

export interface TrafficCollisionMetadata {
  kind: 'traffic';
  vehicleId: string;
  otherId: string;
  relativeSpeedMps: number;
  impactSpeedMps: number;
  severity: 'minor' | 'moderate' | 'major';
  damageToVehicle: number;
  damageToOther: number;
  direction: TrafficDirection;
}

export interface TrafficUpdateResult {
  spawned: TrafficVehicle[];
  despawned: TrafficVehicle[];
  collisions: TrafficCollisionMetadata[];
}
