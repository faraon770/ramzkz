import { describe, expect, it } from 'vitest';
import { createEnvironment } from './createEnvironment';

describe('Almaty environment', () => {
  it('creates mountains, signs, city buildings and a fuel station', () => {
    const environment = createEnvironment({ seed: 99 });
    const names: string[] = [];
    environment.group.traverse((object) => names.push(object.name));

    expect(environment.mountains).toHaveLength(7);
    expect(environment.signs).toHaveLength(4);
    expect(environment.fuelStations).toHaveLength(1);
    expect(environment.buildings).toHaveLength(12);
    expect(environment.trees).toHaveLength(22);
    expect(environment.streetLamps).toHaveLength(12);
    expect(names.filter((name) => name.startsWith('almaty-building:'))).toHaveLength(12);
    expect(names).toContain('fuel-canopy:0');
    expect(names).toContain('street-lamp:0');
    expect(names.some((name) => name.startsWith('road-sign:медеу:'))).toBe(true);
  });

  it('keeps generated layout stable for the same seed', () => {
    const first = createEnvironment({ seed: 11 });
    const second = createEnvironment({ seed: 11 });
    expect(first.mountains.map((mountain) => mountain.position.toArray())).toEqual(second.mountains.map((mountain) => mountain.position.toArray()));
  });
});
