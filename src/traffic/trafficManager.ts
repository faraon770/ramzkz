import { DEFAULT_TRAFFIC_CONFIG, getTrafficSpec } from './data';
import { selectTrafficAsset } from './assets';
import { isSpawnSafe } from './spawnSafety';
import type { TrafficCollisionMetadata, TrafficConfig, TrafficDirection, TrafficPlayerSample, TrafficUpdateResult, TrafficVehicle } from './types';

export class TrafficManager {
  readonly vehicles: TrafficVehicle[] = [];
  private sequence = 0;
  private random: () => number;

  constructor(private readonly config: TrafficConfig = DEFAULT_TRAFFIC_CONFIG, seed = 42) {
    let state = seed >>> 0;
    this.random = () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  }

  spawn(direction: TrafficDirection, lane: number, positionM: number, player: TrafficPlayerSample, specId?: string, speedMps?: number): TrafficVehicle | null {
    const laneCount = direction === 'same' ? this.config.sameDirectionLanes : this.config.oncomingLanes;
    if (lane < 0 || lane >= laneCount || this.vehicles.length >= this.config.maxVehicles || !isSpawnSafe(positionM, lane, this.vehicles, player, this.config.safeSpawnGapM)) return null;
    const spec = getTrafficSpec(specId ?? this.randomSpecId());
    const baseSpeed = speedMps ?? Math.min(spec.maxSpeedMps, this.config.defaultSpeedLimitMps * (.78 + this.random() * .2));
    const vehicle: TrafficVehicle = { id: `traffic-${++this.sequence}`, specId: spec.id, direction, lane, longitudinalM: positionM, lateralM: this.laneCenter(lane), speedMps: Math.max(0, baseSpeed), targetSpeedMps: baseSpeed, brake: 0, active: true, asset: selectTrafficAsset(spec.id) };
    this.vehicles.push(vehicle);
    return vehicle;
  }

  update(dt: number, player: TrafficPlayerSample): TrafficUpdateResult {
    const spawned: TrafficVehicle[] = [];
    const despawned: TrafficVehicle[] = [];
    const collisions: TrafficCollisionMetadata[] = [];
    for (const vehicle of this.vehicles) {
      const spec = getTrafficSpec(vehicle.specId);
      const directionSign = vehicle.direction === 'same' ? 1 : -1;
      const ahead = this.findVehicleAhead(vehicle);
      const gap = ahead ? Math.abs(ahead.longitudinalM - vehicle.longitudinalM) - spec.lengthM / 2 - getTrafficSpec(ahead.specId).lengthM / 2 : Infinity;
      vehicle.targetSpeedMps = Math.min(spec.maxSpeedMps, this.config.defaultSpeedLimitMps * (vehicle.direction === 'oncoming' ? .9 : 1));
      vehicle.brake = 0;
      if (ahead && gap < Math.max(10, vehicle.speedMps * 1.15)) {
        vehicle.targetSpeedMps = Math.max(0, Math.min(vehicle.targetSpeedMps, ahead.speedMps - Math.max(0, 12 - gap) * .45));
        vehicle.brake = Math.min(1, Math.max(0, (vehicle.speedMps - vehicle.targetSpeedMps) / spec.brakingMps2));
        if (!vehicle.laneChange && gap < 18 && spec.aggression > .3) this.tryLaneChange(vehicle, player);
      }
      const acceleration = vehicle.targetSpeedMps > vehicle.speedMps ? spec.accelerationMps2 : -spec.brakingMps2 * Math.max(.15, vehicle.brake);
      vehicle.speedMps = Math.max(0, vehicle.speedMps + Math.sign(vehicle.targetSpeedMps - vehicle.speedMps) * Math.min(Math.abs(vehicle.targetSpeedMps - vehicle.speedMps), Math.abs(acceleration) * dt));
      vehicle.longitudinalM += vehicle.speedMps * dt * directionSign;
      if (vehicle.laneChange) this.advanceLaneChange(vehicle, dt, spec.laneChangeRateMps);
      if (Math.abs(vehicle.longitudinalM - player.longitudinalM) < (player.lengthM ?? 4.7) / 2 + spec.lengthM / 2 && vehicle.lane === player.lane) collisions.push(this.makeCollision(vehicle, 'player', Math.abs(vehicle.speedMps - player.speedMps)));
      if (vehicle.longitudinalM < player.longitudinalM - this.config.despawnDistanceM || vehicle.longitudinalM > player.longitudinalM + this.config.spawnDistanceM * 1.8) {
        vehicle.active = false;
        despawned.push(vehicle);
      }
    }
    for (const vehicle of despawned) this.vehicles.splice(this.vehicles.indexOf(vehicle), 1);
    return { spawned, despawned, collisions };
  }

  ensurePopulation(player: TrafficPlayerSample, density = .65): TrafficVehicle[] {
    const created: TrafficVehicle[] = [];
    const target = Math.round(this.config.maxVehicles * Math.max(0, Math.min(1, density)));
    let attempts = 0;
    while (this.vehicles.length < target && attempts++ < target * 5) {
      const direction: TrafficDirection = this.random() < .58 ? 'same' : 'oncoming';
      const lanes = direction === 'same' ? this.config.sameDirectionLanes : this.config.oncomingLanes;
      const position = player.longitudinalM + (this.random() * 2 - 1) * this.config.spawnDistanceM;
      const vehicle = this.spawn(direction, Math.floor(this.random() * lanes), position, player);
      if (vehicle) created.push(vehicle);
    }
    return created;
  }

  private findVehicleAhead(vehicle: TrafficVehicle): TrafficVehicle | undefined {
    const candidates = this.vehicles.filter((other) => other !== vehicle && other.active && other.direction === vehicle.direction && other.lane === vehicle.lane && (vehicle.direction === 'same' ? other.longitudinalM > vehicle.longitudinalM : other.longitudinalM < vehicle.longitudinalM));
    return candidates.sort((a, b) => Math.abs(a.longitudinalM - vehicle.longitudinalM) - Math.abs(b.longitudinalM - vehicle.longitudinalM))[0];
  }

  private tryLaneChange(vehicle: TrafficVehicle, player: TrafficPlayerSample): void {
    const laneCount = vehicle.direction === 'same' ? this.config.sameDirectionLanes : this.config.oncomingLanes;
    const options = [vehicle.lane - 1, vehicle.lane + 1].filter((lane) => lane >= 0 && lane < laneCount);
    const target = options.find((lane) => isSpawnSafe(vehicle.longitudinalM, lane, this.vehicles.filter((other) => other !== vehicle), player, this.config.safeSpawnGapM * .75));
    if (target !== undefined) vehicle.laneChange = { fromLane: vehicle.lane, toLane: target, progress: 0, durationS: 2.2 };
  }

  private advanceLaneChange(vehicle: TrafficVehicle, dt: number, rateMps: number): void {
    const change = vehicle.laneChange!;
    change.progress = Math.min(1, change.progress + dt / change.durationS);
    const eased = change.progress * change.progress * (3 - 2 * change.progress);
    vehicle.lateralM = this.laneCenter(change.fromLane) + (this.laneCenter(change.toLane) - this.laneCenter(change.fromLane)) * eased;
    if (change.progress >= 1) { vehicle.lane = change.toLane; vehicle.laneChange = undefined; vehicle.lateralM = this.laneCenter(vehicle.lane); }
    void rateMps;
  }

  private laneCenter(lane: number): number { return (lane + .5) * this.config.laneWidthM; }
  private randomSpecId(): string { return ['sedan', 'wagon', 'suv', 'minibus', 'sport'][Math.floor(this.random() * 5)]; }
  private makeCollision(vehicle: TrafficVehicle, otherId: string, relativeSpeedMps: number): TrafficCollisionMetadata {
    const impactSpeedMps = Math.max(0, relativeSpeedMps);
    const severity = impactSpeedMps < 4 ? 'minor' : impactSpeedMps < 12 ? 'moderate' : 'major';
    return { kind: 'traffic', vehicleId: vehicle.id, otherId, relativeSpeedMps, impactSpeedMps, severity, damageToVehicle: Math.min(1, impactSpeedMps / 35), damageToOther: Math.min(1, impactSpeedMps / 30), direction: vehicle.direction };
  }
}
