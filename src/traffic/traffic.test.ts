import { describe, expect, it } from 'vitest';
import { TrafficManager } from './trafficManager';

const player = { longitudinalM: 0, lane: 0, speedMps: 20, lengthM: 4.7 };

describe('TrafficManager', () => {
  it('keeps spawning traffic away from the player and assigns stable data-driven specs', () => {
    const manager = new TrafficManager(undefined, 7);
    expect(manager.spawn('same', 1, 5, player)).toBeNull();
    const vehicle = manager.spawn('same', 1, 60, player, 'sport');
    expect(vehicle?.specId).toBe('sport');
    expect(vehicle?.id).toBe('traffic-1');
  });

  it('brakes behind a slower vehicle and can complete a lane change', () => {
    const manager = new TrafficManager(undefined, 1);
    const lead = manager.spawn('same', 1, 70, player, 'minibus', 8)!;
    const follower = manager.spawn('same', 1, 40, player, 'sport', 30)!;
    manager.update(1 / 60, player);
    expect(follower.brake).toBeGreaterThan(0);
    for (let i = 0; i < 240; i += 1) manager.update(1 / 60, player);
    expect(follower.lane).not.toBe(1);
    expect(lead.active).toBe(true);
  });

  it('returns collision metadata with severity and damage values', () => {
    const manager = new TrafficManager(undefined, 3);
    const vehicle = manager.spawn('same', 1, 40, player, 'sport', 40)!;
    vehicle.lane = player.lane;
    vehicle.longitudinalM = 2;
    const result = manager.update(1 / 60, player);
    expect(result.collisions[0]).toMatchObject({ kind: 'traffic', otherId: 'player' });
    expect(result.collisions[0].damageToVehicle).toBeGreaterThan(0);
    expect(['minor', 'moderate', 'major']).toContain(result.collisions[0].severity);
  });

  it('fills both directions deterministically within the configured capacity', () => {
    const manager = new TrafficManager(undefined, 12);
    const created = manager.ensurePopulation({ ...player, longitudinalM: 100 }, 1);
    expect(created.length).toBeGreaterThan(4);
    expect(created.some((vehicle) => vehicle.direction === 'same')).toBe(true);
    expect(created.some((vehicle) => vehicle.direction === 'oncoming')).toBe(true);
    expect(manager.vehicles.length).toBeLessThanOrEqual(32);
  });
});
