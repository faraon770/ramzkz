import { describe, expect, it } from 'vitest';
import { FIXED_STEP, VEHICLE_SPECS, VehicleRuntime } from './game';

function measure(specIndex: number) {
  const car = new VehicleRuntime(VEHICLE_SPECS[specIndex]);
  let zeroTo100 = 0; let topSpeed = 0; let elapsed = 0;
  for (let i = 0; i < 600 * 60; i++) {
    car.step({ throttle: 1, brake: 0, steer: 0 }); elapsed += FIXED_STEP;
    const kmh = car.state.speedMps * 3.6; topSpeed = Math.max(topSpeed, kmh);
    if (!zeroTo100 && kmh >= 100) zeroTo100 = elapsed;
  }
  const beforeBrake = car.state.speedMps;
  for (let i = 0; i < 5 * 60; i++) car.step({ throttle: 0, brake: 1, steer: 0 });
  return { zeroTo100, topSpeed, brakeStart: beforeBrake * 3.6, brakeEnd: car.state.speedMps * 3.6 };
}

describe('data-driven vehicle measurements', () => {
  it('runs a 10-minute fixed-step top-speed simulation for all nine cars', () => {
    const results = VEHICLE_SPECS.map((_, index) => measure(index));
    expect(results).toHaveLength(9);
    expect(results.every((r) => r.zeroTo100 > 0 && r.topSpeed > 100 && r.topSpeed < 330)).toBe(true);
    expect(results.every((r) => r.brakeEnd < r.brakeStart * .6)).toBe(true);
  });
  it('keeps Stage 1-3 data-driven and monotonic', async () => {
    const { createGarageCar } = await import('../garage');
    const { getTunedSpec } = await import('../tuning/tuning');
    const car = createGarageCar('e60');
    const specs = [0, 1, 2, 3].map((stage) => getTunedSpec({ ...car, customization: { ...car.customization, stage: stage as 0|1|2|3 } }));
    expect(specs.map((s) => s.powerKw)).toEqual([373, 403, 436, 474]);
    expect(specs[0].peakTorqueNm).toBeLessThan(specs[3].peakTorqueNm);
  });
});
