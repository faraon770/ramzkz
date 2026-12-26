import { describe, expect, it } from 'vitest';
import { createGarageCar } from '../garage';
import { getTunedSpec, upgrade, validatePlate } from './tuning';

describe('tuning', () => {
  it('applies sequential Stage 1-3 power upgrades', () => {
    const base = createGarageCar('e34'); const stage1 = upgrade(base, 1); const stage2 = upgrade(stage1, 2); const stage3 = upgrade(stage2, 3);
    expect(getTunedSpec(stage1).powerKw).toBeGreaterThan(getTunedSpec(base).powerKw);
    expect(getTunedSpec(stage3).powerKw).toBeGreaterThan(getTunedSpec(stage2).powerKw);
    expect(() => upgrade(base, 3)).toThrow();
  });
  it('validates plate format', () => { expect(validatePlate('RMZ 777')).toBe(true); expect(validatePlate('!')).toBe(false); });
});
