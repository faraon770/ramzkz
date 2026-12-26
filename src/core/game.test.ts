import { describe, expect, it } from 'vitest';
import { FixedStepLoop, VEHICLE_SPECS, VehicleRuntime } from './game';
describe('vehicle runtime', () => {
  it('contains nine distinct specs and accelerates with throttle', () => { expect(VEHICLE_SPECS).toHaveLength(9); const v = new VehicleRuntime(VEHICLE_SPECS[0]); v.step({ throttle: 1, brake: 0, steer: 0 }, 1); expect(v.state.speedMps).toBeGreaterThan(0); });
  it('keeps physics independent of render frame size', () => { let n = 0; const loop = new FixedStepLoop(() => n++); loop.tick(1 / 30); expect(n).toBe(2); });
});
