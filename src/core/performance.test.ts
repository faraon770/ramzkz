import { describe, expect, it } from 'vitest';
import { FIXED_STEP, VEHICLE_SPECS, VehicleRuntime } from './game';

describe('vehicle performance measurements', () => {
  it('measures 0-100 km/h, braking and top speed for every spec', () => {
    const results = VEHICLE_SPECS.map(spec => {
      const car = new VehicleRuntime(spec); let elapsed = 0; let peak = 0; let zeroTo100 = 0;
      for (let i = 0; i < 60 * 120; i++) { car.step({ throttle: 1, brake: 0, steer: 0 }); elapsed += FIXED_STEP; peak = Math.max(peak, car.state.speedMps * 3.6); if (!zeroTo100 && car.state.speedMps * 3.6 >= 100) zeroTo100 = elapsed; }
      const beforeBrake = car.state.speedMps; for (let i = 0; i < 60 * 5; i++) car.step({ throttle: 0, brake: 1, steer: 0 });
      return { name: spec.name, zeroTo100: Number(zeroTo100.toFixed(2)), maxKmh: Number(peak.toFixed(1)), brake5sFromKmh: Number((beforeBrake * 3.6).toFixed(1)), remainingKmh: Number((car.state.speedMps * 3.6).toFixed(1)) };
    });
    console.table(results); expect(results).toHaveLength(9); expect(results.every(r => r.zeroTo100 > 0 && r.maxKmh > 100)).toBe(true);
  });
});
